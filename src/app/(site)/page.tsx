import { Hero } from "@/components/landing/Hero";
import { ServicesList } from "@/components/landing/ServicesList";
import { Gallery } from "@/components/landing/Gallery";
import { HomeHeader } from "@/components/landing/HomeHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import type { OperatingHours, Service } from "@/types";

export const revalidate = 300;

async function getLandingData() {
  const supabase = await createClient();

  const [{ data: services }, { data: hours }] = await Promise.all([
    supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("price", { ascending: true }),
    supabase.from("operating_hours").select("*"),
  ]);

  return {
    services: (services ?? []) as Service[],
    hours: (hours ?? []) as OperatingHours[],
  };
}

export default async function LandingPage() {
  const { services, hours } = await getLandingData();

  return (
    <main>
      <HomeHeader hours={hours} />
      <Hero services={services} />
      <ServicesList services={services} />
      <Gallery />
      <SiteFooter hours={hours} />
    </main>
  );
}
