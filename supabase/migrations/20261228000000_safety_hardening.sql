-- =============================================================================
-- Safety hardening migration — REVIEW BEFORE APPLYING
-- =============================================================================
-- 1. Stops customers escalating their own profile role to 'admin'.
-- 2. Serializes slot holds so the overlap check inside hold_booking_slot()
--    cannot race (two simultaneous bookings for the same slot).
-- 3. Adds a database-level exclusion constraint so two CONFIRMED bookings can
--    never overlap, regardless of application bugs.
--
-- NOTE: 'held' rows can't be covered by the exclusion constraint because the
-- predicate would need now() (not immutable). The advisory lock in
-- hold_booking_slot() closes that race instead.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Role escalation guard
--    Column-level revoke: authenticated/anon users can still update their own
--    full_name and phone_number, but never `role`. The service-role key used
--    by API routes is unaffected, and admins change roles via SQL/dashboard.
-- ---------------------------------------------------------------------------
revoke update (role) on public.profiles from authenticated;
revoke update (role) on public.profiles from anon;

-- ---------------------------------------------------------------------------
-- 2. hold_booking_slot(): take a transaction-scoped advisory lock before the
--    overlap check so concurrent hold requests serialize instead of both
--    passing the check.
-- ---------------------------------------------------------------------------
create or replace function public.hold_booking_slot(
    p_customer_id uuid,
    p_service_id integer,
    p_appointment_time timestamp with time zone,
    p_payment_method payment_option,
    p_guest_name text default null,
    p_guest_phone text default null
)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
    v_duration integer;
    v_buffer_end timestamp with time zone;
    v_new_booking_id uuid;
begin
    -- Serialize all slot-hold attempts for the duration of this transaction.
    -- A single barbershop sees very low hold volume, so a global lock is fine.
    perform pg_advisory_xact_lock(hashtext('slb_hold_booking_slot'));

    select duration_mins into v_duration from public.services where id = p_service_id;

    if v_duration is null then
        raise exception 'Invalid service ID';
    end if;

    -- Service duration + mandatory 15-minute cleanup buffer
    v_buffer_end := p_appointment_time + make_interval(mins := v_duration + 15);

    -- Reject if it overlaps a confirmed booking or an unexpired hold
    if exists (
        select 1 from public.bookings
        where status in ('confirmed', 'held')
          and (held_until is null or held_until > now())
          and appointment_timestamp < v_buffer_end
          and buffer_end_timestamp > p_appointment_time
    ) then
        raise exception 'Time slot is currently locked or booked.';
    end if;

    insert into public.bookings (
        customer_id, guest_name, guest_phone, service_id,
        appointment_timestamp, buffer_end_timestamp,
        status, payment_method, held_until
    ) values (
        p_customer_id, p_guest_name, p_guest_phone, p_service_id,
        p_appointment_time, v_buffer_end,
        'held', p_payment_method, now() + interval '10 minutes'
    )
    returning id into v_new_booking_id;

    return v_new_booking_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Confirmed bookings can never overlap, enforced by Postgres itself.
--    (Range overlap uses the built-in GiST range operators — no extension.)
-- ---------------------------------------------------------------------------
alter table public.bookings
    add constraint bookings_confirmed_no_overlap
    exclude using gist (
        tstzrange(appointment_timestamp, buffer_end_timestamp, '[)') with &&
    ) where (status = 'confirmed');
