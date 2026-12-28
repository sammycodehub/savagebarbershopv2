/frontend-design

# Redesign the Savage Lifestyle Barber Shop web app (UI/UX only)

## Context
Next.js, Supabase, Paystack, Google sign-in (Google Identity Services with signInWithIdToken), WhatsApp booking message. It is a PWA, live on Vercel, and all functionality works. The UI is weak, especially on phones, where most customers will use it.

## Hard rules
- Work on a branch called `ui-redesign`. Do not merge or deploy to production.
- Do not change booking, payment, auth, database or WhatsApp logic. No schema changes. No major dependency upgrades.
- Use test keys. Never print or commit secrets. Do not create real bookings on the live database without asking me.
- Mobile first: design at 390px, check 360px, then tablet and desktop.
- Never invent content: no fake testimonials, ratings, offers, discounts, barber names or AI-generated faces. Use only real shop data and photos already in the project.

## Attachments
- `UI_reference01` (orange): take the booking screen structure, date and time chips, and the sticky price summary with one Book button.
- `UI_reference02` (yellow, dark): take the photo-led layout, category chips and bottom navigation.
- `ui_screenshots.pdf`: pages 1 to 3 are another app (TRIM) I like for its cream surfaces, editorial headings and service category cards. Pages 4 to 6 are MY current app, which I want fixed.

Use references for layout and hierarchy only. Do not copy their branding, photos, text or colors. Do not add their search, ratings, offers, notifications or multiple shops. DO include a loading screen and welcome screen (see First launch), inspired by PDF page 2 and the middle screen of UI_reference01. This should feel like a mobile app, not a website. On desktop, keep a centered, comfortable app layout.

## Step 1: Audit and design system (stop for my approval)
Audit every screen, including booking, payment, confirmation, sign-in, account and admin. Then propose one design system in shared tokens. Every color, space, radius, weight, shadow and animation must come from it.

Starting palette (black and gold stay, with a proper third color):
- Primary: warm black `#0E0D0C` (main background), raised surface `#1A1816`
- Secondary: cream `#F3EDE0` (alternate light sections and cards, so the app is not all black)
- Accent: gold `#D4AF37` (main actions and selected states only)
- Text: cream on dark, `#171512` on light. Never gold text on cream (poor contrast).
- Status colors only for open/closed, success and error.

Also define: spacing on a 4px scale; 3 radii (8px inputs, 14px cards, pill buttons and chips); at most 2 font families (keep the condensed display face for big headings and the clean sans for everything else; remove the monospace); one icon set sized to match the text; 2 easing curves (cubic-bezier) and 2 or 3 durations.

Show me the tokens, the welcome screen and a redesigned home screen. Wait for my OK.

## Step 2: Fix these problems

**First launch**
1. Loading screen: the existing Savage logo on warm black with a subtle fade or scale. Show it only while the app is loading, about 1.5 seconds at most. No fake progress.
2. Welcome screen: full-screen real shop photo, "Welcome to Savage Lifestyle", and a "Get started" button.
3. Sign-in screen after "Get started": Google's official button with the "Continue with Google" text as the main action, and "Continue as guest" below it. Google is the only provider. No Apple or email options.
- Signed-in users skip welcome and sign-in. Guests who already chose guest mode skip them too (remember the choice on the device).
- Guests can browse home, services and gallery. If the current logic requires an account to book or pay, ask them to sign in at that step and keep their selections. Do not change that logic.
- Do not restyle or fake Google's button beyond its supported options. Set `color-scheme: light` on its container if a white box appears around it.

**Header**
- Remove the sign-in button from the top completely, for guests and signed-in users. No "Sign up" or "Sign in" in the header anywhere.
- Guests sign in later from the Account tab. Signed-in users see their profile and sign out there.
- Page content currently shows through above the header, behind the phone status bar. Fix with safe-area insets and a solid header background.

**Hero**
- Shorter headline block so the photo and the Book button both breathe. Remove the wide-spaced all-caps eyebrow and the single gold word in the headline.
- One primary button (Book now) and one quiet link to services. The sticky Book button appears only after the hero button scrolls away.

**Ticker strip**
- Delete the scrolling gold banner completely. Do not replace it with another moving banner. Keep useful facts (hours, payment) elsewhere on the page.
- The strip says "Walk-ins welcome" but the footer says "Open by appointment". Ask me which is true.

**Services**
- Replace the long numbered list with category chips (for example Kids, Adults) and compact cards: name, duration, price, Book. Categories must come from existing data; if there are none, ask me.
- Prices use tabular numbers. Remove the decorative numbering.

**Gallery**
- No more plain equal squares. Use an editorial layout: one large photo with smaller ones around it, consistent crop on faces and hair, and a horizontal swipe row on phones.
- Tapping a photo opens a full-screen viewer with swipe, close button and "Book this cut" (only if the photo can be linked to a real service).

**Footer**
- Compact. Brand name and one line, then three clear buttons: Call, WhatsApp, Directions. Show opening hours, both phone numbers, the address, and a smaller map card that loads lazily.
- Remove repeated text and any social icons that do not link anywhere. Leave space so the sticky button never covers it.

**Booking flow**
- Service, then barber (if the app supports it), date chips, time chips, review, pay.
- Sticky bottom bar with service, price and one button. Unavailable times are clearly disabled. Keep the user's choices if they go back or have to sign in.

**Navigation**
- A floating pill-shaped bottom bar with Home, Book, My bookings and Account, with icons and labels and a clear selected state. Use existing pages; a simple Account screen (sign in, profile, sign out) may be added. Keep it above the home indicator.
- On booking steps, the price and action bar replaces the navigation so they never stack.

## Glass style
- Modern frosted glass (`backdrop-filter` blur, semi-transparent fill, thin 1px border) on floating surfaces only: bottom pill, top header, bottom sheets and the sticky booking bar.
- Content cards stay solid. No glass on glass, neon, glow or gradient blobs.
- Text on glass must stay readable over photos (AA contrast). Provide a solid fallback for unsupported browsers and reduced transparency.
- Anything missing that a booking app needs (empty, error and offline messages, sign out, booking confirmation): add it if it needs no new backend, otherwise list it for me.

## Step 3: Behavior
- Identical component placement across pages.
- Loading state for every async action, with progress on the button and no double taps. Pay button disabled while processing.
- Skeletons shaped like the real content, only if loading takes more than about 300ms.
- Every chip, toggle and carousel must actually work.
- Animations only where they explain a change. Stagger deliberately and sparingly. No fade-in on every section. Respect reduced motion.
- Hover lift of 2 to 4px at most, on hover devices only.
- Tap targets at least 44px. Visible keyboard focus. WCAG AA contrast.
- Bottom sheets swipe to dismiss and also have a close button.
- Undo toast only for truly reversible actions. Never optimistic updates or cached data for payments or slot availability.
- `text-wrap: balance` on headings, `pretty` on paragraphs.

## Copy
Plain, specific sentences in sentence case. No em dashes. No glow effects, decorative gradients, emojis or sparkle icons. No vague claims such as "premier", "zero wait", "launch faster" or "build your dreams". A dark overlay on photos for readability is fine.

## How to work
One screen at a time, in this order: loading, welcome and sign-in, home, booking, payment and confirmation, account, admin. After each, run lint, type check and build, test it in the browser at phone size, and show me before and after screenshots. At the end, list what changed, what you skipped and why.
