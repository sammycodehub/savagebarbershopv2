\---

&#x20; name: ux-principles

&#x20; description: Use when building or reviewing any interface people click, drag, swipe, type into or wait on, or anything that moves - animation, transitions, hover and press states, menus, modals, toasts, loading states, forms, carousels, lists, scrolling, onboarding, settings. Applies 58 UX and animation principles (squash and stretch through aesthetic-usability) with concrete timings, easings, sizes and thresholds, and flags where a design breaks them.

&#x20; ---



&#x20; # UX principles: 58



&#x20; Use this whenever you build or review an interface. Every principle below has a number or a rule you can apply directly. Pick the ones that fit the screen. Most screens need four or five, not all fifty-eight.



&#x20; When you build, apply the rules quietly and mention the important choices in one line each. When you review, list each problem with the principle it breaks, where it happens, and the fix.



&#x20; ## Layout and grouping



&#x20; ### 1. Proximity



&#x20; Distance is how people tell what goes together. Space inside a group should be at most half the space between groups (for example 4 to 8px inside a result, 24 to 32px between results). Put each label nearer its own input than the input above. Google draws no lines between search results, so spacing alone shows where each one ends.



&#x20; ### 2. Common region



&#x20; Things inside the same box read as one group (Palmer, 1992). Give each plan, card or setting group its own background or border, and keep the padding inside the box bigger than the gap between boxes. Use one level of boxes, two at most. A box inside a box inside a box stops meaning anything.



&#x20; ### 3. Chunking



&#x20; Break long numbers into groups. Card numbers go 4 4 4 4 (Amex is 4 6 5), phone numbers follow the local format, and codes go in groups of 3 or 4. Insert the spaces automatically as people type so nothing typed earlier moves, keep the caret where it should be, accept pasted numbers with or without spaces, and strip the spaces before you validate. Use `font-variant-numeric: tabular-nums` so the digits line up.



&#x20; ### 4. Visual stability



&#x20; Don't let things jump while people aim. Save the space for anything that loads late (images, banners, ads, embeds) with a fixed width and height, `aspect-ratio` or `min-height`, and drop the content into that slot when it arrives. Never insert content above something the user is about to tap. Animate with `transform` and `opacity`, since changing `top`, `height` or `margin` pushes the layout around. Google counts a Cumulative Layout Shift of 0.1 or less as good and over 0.25 as poor.



&#x20; ### 5. Sticky headers



&#x20; Pin the section title to the top so people always know where they are in a long list. Use `position: sticky; top: 0` on each section header so the next header pushes the current one off, like iOS Contacts. Give stuck headers a solid background so rows don't show through, and keep them short so they don't eat the screen on mobile. Add the index strip on the right when the list is alphabetical and longer than a few screens.



&#x20; ### 6. Illusion of completeness



&#x20; If a row ends exactly at the screen edge, people think that's all there is. Size the items so the last one is cut off, with about half of it showing (3.5 cards across instead of 3). Don't add a fade over it, the cut edge is the cue. The same goes for vertical pages: if a section ends right at the fold, people stop scrolling. Snap rows to item starts with `scroll-snap-type: x mandatory` and `scroll-snap-align: start`.



&#x20; ### 7. Signifiers



&#x20; Give a small hint so people know what's possible (Don Norman). Drag handles on sheets, chevrons on rows that open, a cut-off last card on a row that scrolls. When a tap misses a gesture, answer it with a hint instead of nothing: from iOS 5.1 to iOS 7, tapping the lock screen camera made the screen jump up and bounce, showing that it slides up. Hints should be small and short (about 300 to 500ms) and never block the screen.



&#x20; ### 8. Jakob's law



&#x20; Users learn how apps work from every other app they use, and bring those habits to yours. Put things where everyone else does: logo top-left linking home, search at the top, cart and account top-right, settings in the app's own menu, back at the top-left on iOS. Windows 8 removed the Start button and Windows 8.1 put it back a year later. Only break a convention when the gain is big, and teach the new spot the first time.



&#x20; ### 9. Von Restorff



&#x20; The one that stands out gets remembered. Give the main action or the recommended plan a different color, size or treatment from everything around it. Only one thing per view gets this. Two highlighted items cancel each other out.



&#x20; ### 10. Aesthetic-usability



&#x20; People find good-looking interfaces easier to use, even when they work the same (Kurosu and Kashimura, 1995). Polish the actions people use most: Twitter's 2015 like heart swells and bursts where the old star just turned yellow. Beauty also hides problems, so in usability tests watch what people do, not just what they say.



&#x20; ## Choices and forms



&#x20; ### 11. Hick's law



&#x20; More choices mean slower decisions. Cut options, group the rest, and hide advanced settings behind a "More" or a second step. When one option is the right pick for most people, mark it as recommended.



&#x20; ### 12. Recognition



&#x20; Show the options instead of making people remember them (Nielsen's sixth heuristic). Put frequent and recent choices in reach, like Slack's row of frequently used reactions above the menu. Use visible menus, autocomplete and recent searches over typed commands and codes. Keep shortcuts and typed commands as a faster path for experts, never the only one.



&#x20; ### 13. Progressive disclosure



&#x20; Show what most people need and tuck the rest behind "Advanced". Pick the few settings most people change (3 basics up front works well) and put the rest behind one row that says what's in it and how many, like "Advanced · 11 more". Defaults should be right for most people. Keep it to two levels, since Nielsen Norman found designs that go deeper than two usually get people lost. Never hide something people use every time.



&#x20; ### 14. Tesler's law



&#x20; Every task has some complexity that can't be removed. The only question is whether the app carries it or the person does (Larry Tesler). Move it to the app: fill city and state from the ZIP code as soon as the fifth digit is typed, detect the card type from the first digits, default the country from the locale, and accept pasted addresses. Always let people change what was filled in.



&#x20; ### 15. Postel's law



&#x20; Be liberal in what you accept and strict in what you send. Accept phone numbers typed as "613.555 0199", "(613) 555-0199" or "+1 613 555 0199", strip everything but the digits, then show it back in one clean format. Accept dates like "tom 5pm" or "next fri". Reject input only when the meaning is wrong, never because of spaces, dashes, dots or case. Store one normalized format.



&#x20; ### 16. Inline validation



&#x20; Tick each rule off as people type instead of waiting for submit. Show the rules up front (8+ characters, a number, a symbol) and mark each one the moment it's met, with a small spring pop (0.6 to 1.15 to 1 over about 260ms). Never show red while someone is still typing in a field for the first time. Check for errors when they leave the field, then check live so the error clears as soon as it's fixed. Show messages in space you already saved so nothing shifts, never clear what they typed, and tie the message to the field with `aria-describedby`.



&#x20; ### 17. Feedforward



&#x20; Show the result before people commit. Word's Live Preview restyles the selected text as you hover over each font, and only applies it on click. Drop zones should highlight while something is dragged over them, sliders should show the value live, and buttons should say what will happen ("Delete 3 files", not "OK"). Undo the preview the moment the pointer leaves.



&#x20; ### 18. Poka-yoke



&#x20; Make big mistakes hard to make. For anything that can't be undone, like deleting a repo or an account, ask people to type its name and keep the delete button disabled until it matches exactly (GitHub does this). The button says exactly what happens ("Delete pixel-garden"). For everything else, prevent errors with constraints instead of warnings: disable options that can't work, use the right input type, and limit what a field accepts. If an action can be undone, skip the check and offer Undo.



&#x20; ### 19. User control and freedom



&#x20; If an action is reversible, skip the "are you sure?" dialog. Do the action right away and show an Undo in a snackbar, with one action and a 4 to 10 second timeout (Material). Keep the real delete pending until the snackbar is gone, so Undo actually works. Save confirm dialogs for things that can't be undone, like deleting an account or sending money, and label the button with what it does ("Remove 3 photos"), never "OK". People click through confirmations they see all the time.



&#x20; ## Touch and pointer



&#x20; ### 20. Fitts's law



&#x20; The bigger and nearer a target is, the quicker people reach it. Make touch targets at least 44 by 44pt (Apple) or 48 by 48dp (Material), even when the visible icon is smaller; pad the hit area instead. Put frequent actions close to wherever the cursor or thumb sits. On desktop, screen edges and corners are the easiest targets of all.



&#x20; ### 21. Direct manipulation



&#x20; Whatever you drag stays under your finger. While the pointer is down, move the element by exactly the pointer's change in position every frame, 1 to 1, with no easing, spring or lerp in between. Keep the point you grabbed under the pointer instead of snapping the element's center to it. Use pointer events with `setPointerCapture` and move it with `transform`. Springs and momentum only start after release, from the release velocity. Give every drag a single-tap or keyboard alternative (WCAG 2.2, 2.5.7).



&#x20; ### 22. Menu aim



&#x20; When the cursor cuts diagonally from a menu row to its submenu, it crosses other rows. Don't swap the submenu while the cursor is moving inside the triangle between its tip and the submenu's near top and bottom corners. If the cursor stops or leaves the triangle, switch after a short delay (Ben Kamens' menu-aim uses 300ms). Floating UI's `safePolygon` handles this for hover menus. On touch there is no hover, so submenus open on tap.



&#x20; ### 23. Hover delay



&#x20; The first tooltip should wait. After that, the rest should open instantly as people skim. Wait about 500 to 700ms before the first one (Radix defaults to 700ms, VS Code to 500ms), then open neighbouring tooltips with no delay as long as the cursor moves between them within about 300ms (Radix's `skipDelayDuration`). Close on leave right away. Never put anything people need only in a tooltip, since touch screens can't hover.



&#x20; ### 24. Rubber banding



&#x20; When someone drags past the edge, stretch instead of stopping dead. Move the content by a shrinking fraction of the drag, for example `offset = (1 - 1 / (drag \* 0.55 / size + 1)) \* size`, then spring back on release. A hard wall feels broken; resistance tells people they hit the end.



&#x20; ### 25. Inertial scrolling



&#x20; Flick something and it should keep gliding, then slow to a stop. On release, keep the release velocity (measured over the last 50 to 100ms of pointer movement) and decay it exponentially, fastest at the moment of release, with no ease-in. Apple's scroll views lose velocity at 0.998 per ms (normal) or 0.99 per ms (fast). To find where it will land, Apple's formula is `velocity / 1000 \* rate / (1 - rate)`, with velocity in points per second. Motion's inertia defaults are power 0.8 and timeConstant 700. Native scrolling already does this, so only build it for custom surfaces like maps, canvases and carousels, and add rubber banding at the edges.



&#x20; ### 26. Scroll snap



&#x20; A flicked carousel should always land on a whole card. Put `scroll-snap-type: x mandatory` on the track and `scroll-snap-align: start` (or `center`) on each card. Add `scroll-snap-stop: always` when each card is a step people shouldn't skip, like photos in a post. Move the counter and the page dots by exactly one per card. For vertical content taller than the screen, use `proximity` instead of `mandatory`, or parts of it can become impossible to reach.



&#x20; ### 27. Fling



&#x20; A quick flick should close a sheet even if it barely moved. Close on distance or speed, whichever comes first: past about 25% of the sheet's height, or released downward faster than about 0.4px per ms (Vaul's defaults). Otherwise spring it back up. Continue the close animation from the release velocity so it doesn't stall. Keep a visible close button too, since not everyone swipes.



&#x20; ## Waiting and feedback



&#x20; ### 28. Doherty threshold



&#x20; Respond within 400ms or it feels slow, and show some feedback within 100ms. If the real work takes longer, update the UI right away (optimistic updates), show a skeleton, or show progress. Never leave a click with no visible response.



&#x20; ### 29. Spinner delay



&#x20; Fast loads shouldn't flash a spinner. Wait about 300ms before showing one (GitHub's Primer `Spinner` with `delay="short"`), so anything faster just appears. Once a spinner is showing, keep it up for at least about 500ms so it doesn't blink on and off. Keep the old content in place while the new content loads instead of blanking the screen.



&#x20; ### 30. Skeleton screens



&#x20; When a whole page is loading, show its shape instead of a spinner. Draw the skeleton from the same sizes as the real layout so nothing moves when content arrives, then fade content into the exact slots over about 160ms with ease-out. Run one shimmer band across all the shapes at once, linear, left to right. Following Nielsen Norman: under about 1 second show nothing, a skeleton for a full page and a spinner for one small module up to about 10 seconds, and a progress bar beyond that. Under `prefers-reduced-motion`, drop the shimmer.



&#x20; ### 31. Labor illusion



&#x20; Show the work while people wait and the wait feels worth it. In Buell and Norton's study (Harvard, 2011), people rated a service higher when they could see it working, even when it took longer. Name each real step as it happens ("Checking United", "Checking Air Canada"), about one per second, and fill results in as they arrive. Only show work that is really happening, and never add a delay to something that is already fast.



&#x20; ### 32. Visibility of system status



&#x20; If something takes a while, show how far along it is. Nielsen's limits: 0.1 seconds feels instant, 1 second keeps people's flow, and 10 seconds is about as long as they'll stay focused. A spinner is fine for a few seconds. Past about 10 seconds, show a progress bar with the percent, the amount done and an estimate ("about 5s left"), and let people cancel. Round the estimate and update the text in steps, not every frame. Progress should never move backwards, and progress that speeds up near the end feels shorter (Harrison et al., 2007).



&#x20; ### 33. Shape morphing



&#x20; The button itself becomes the spinner, then the check. On press, fade the label out, shrink the width to the button's height and the radius to half the height so it becomes a circle (about 200ms ease-in-out), with the spinner inside. When it's done, spring it back to full width with a small overshoot, draw the check in with `stroke-dashoffset` over about 180ms ease-out, and bring the new label in. Keep the center fixed the whole time. While it's busy, block double submits and set `aria-busy`. If the work finishes in under about 1 second, skip the spinner and go straight to the check.



&#x20; ### 34. Odometer effect



&#x20; When a number changes while people are watching, roll the digits so they can see which way it went. Give each digit its own column with a fixed width and `overflow: hidden`, use tabular figures so nothing jitters, and roll only the digits that changed. Roll up when the value rises and down when it falls. Around 300ms per digit with a small spring overshoot, starting from the right-most digit about 30ms apart, reads well. NumberFlow and Motion's AnimateNumber do this. Skip it for tables that refresh constantly, and just swap the number under `prefers-reduced-motion`.



&#x20; ### 35. Toast stacking



&#x20; When toasts pile up, stack them behind the newest so they don't cover the page. Follow Sonner's defaults: at most 3 visible, the newest in front, each older one moved up 14px and scaled down 5% per step, with its text hidden. Expand the stack on hover with 14px gaps and pause the timers while it's open. Toasts last about 4 seconds, are 356px wide, and use an `aria-live="polite"` region. Never place them over the main action.



&#x20; ### 36. Change blindness



&#x20; People miss changes that happen away from where they're looking, like a cart count in the corner. Carry the eye there: fly a small copy of the item from the button to the cart (about 400ms, speeding up as it goes, shrinking to about 0.4), then give the target one pop (1 to 1.16 and back over about 200ms). One pop is enough. If you can't move the eye, put the feedback right where they tapped. Announce the change with an `aria-live` region for screen readers.



&#x20; ### 37. Exaggerated feedback



&#x20; Push it past real so the moment lands. A like can pop to 1.2x before settling, and a wrong password can shake 3 times over about 300ms. Keep it short and save it for moments that matter. If everything is exaggerated, nothing stands out.



&#x20; ## Moving between screens



&#x20; ### 38. Spatial model



&#x20; Screens should have places. Going forward slides the new screen in from the right, and going back slides it out to the right. Sheets and modals come up from the bottom and go back down. Use the platform's own push and pop (about 350ms on iOS) and support the left-edge swipe back. Switching tabs doesn't move through space, so don't slide it. Keep directions the same across the whole app, and mirror them for right-to-left languages.



&#x20; ### 39. Shared element transition



&#x20; Let the tapped card expand to become the next screen. Move the same element's bounds and corner radius from the card to its spot on the new page, so only one copy of the image exists the whole way. Re-crop the image every frame with `object-fit: cover` so it never stretches. A full-screen zoom like this can run 400 to 500ms with a hard ease-out like `cubic-bezier(0.2, 0.8, 0.1, 1)`. Closing reverses it back into the same card. Use the View Transitions API (`view-transition-name`), Motion's `layoutId`, or the iOS 18 zoom transition. With `prefers-reduced-motion`, crossfade instead.



&#x20; ### 40. Origin awareness



&#x20; Things should grow from what you clicked. Set `transform-origin` to the trigger: a dropdown scales from its button, a popover from its anchor, a modal from the card that opened it. Radix exposes `--radix-popover-content-transform-origin` for this. Scaling from the center of the screen breaks the link between cause and effect.



&#x20; ### 41. Object constancy



&#x20; When a list sorts, filters or reorders, slide each item from its old spot to its new one. Never let rows teleport. Use FLIP: measure the old positions, apply the new order, offset each item back with `transform`, then animate the offset to zero over 250 to 400ms with ease-out. Motion's `layout` prop does this for you. Keep item keys stable so the same element moves. Under `prefers-reduced-motion`, crossfade instead.



&#x20; ### 42. Common fate



&#x20; Things that move together look like they belong together. When someone drags a selection of three items, move all three on the same path at the same speed on the same frame, keeping their layout, with no stagger and no lag between them. Anything that isn't part of the group should stay still. Stagger is for lists coming in, never for things the user is moving as one.



&#x20; ### 43. Scrim



&#x20; Dim everything behind a modal so there's only one place to look. Material uses black at 32% opacity. Dark interfaces need more, around 60 to 75%, because a dark page barely changes at 32%. Fade the scrim in with the dialog (about 200ms) and out faster. Clicking the scrim can close a dialog that doesn't hold unsaved work. Lock page scroll behind it. Don't put a scrim behind menus, popovers or toasts, since they don't block the page.



&#x20; ### 44. Elevation



&#x20; Things you pick up should lift off the page. On grab, scale to about 1.03 to 1.06 (past 1.08 it reads as a zoom), tilt 2 to 4 degrees and grow the shadow to something deep like `0 24px 40px rgba(0,0,0,.6), 0 8px 14px rgba(0,0,0,.4)`, on a spring that lands in about 150ms. Show a gap or placeholder where it will drop. On release, reverse it and ease into the slot over about 160ms. On dark interfaces a shadow barely shows, so also lighten the lifted surface, the way Material's dark theme does.



&#x20; ### 45. Fast closing



&#x20; Close faster than you open. When someone opens something, the motion shows where it came from. When they close it, they're already done with it, so get out of the way. Make exits about half to a third of the entry: open in 250ms with ease-out, close in 100 to 150ms with ease-in.



&#x20; ## Motion craft



&#x20; ### 46. Snappy timing



&#x20; Duration sets the feel. Small feedback like hover and press: 100 to 150ms. Most UI transitions: 150 to 300ms. Large panels and full-screen moves: up to about 400ms. Anything over 500ms feels slow unless it's a one-time moment like onboarding.



&#x20; ### 47. Slow in, slow out



&#x20; Nothing in real life moves at a constant speed. Use ease-out for things entering (`cubic-bezier(0.16, 1, 0.3, 1)`), ease-in for things leaving (`cubic-bezier(0.7, 0, 0.84, 0)`), and ease-in-out for things moving from one spot on screen to another (`cubic-bezier(0.65, 0, 0.35, 1)`). Linear is only for spinners, progress bars and marquees.



&#x20; ### 48. Frequency of use



&#x20; The more something is used, the less it should animate. A command palette opened 50 times a day should appear almost instantly with no flourish. Onboarding, first-time success and rare celebrations can take more time and more motion. Always respect `prefers-reduced-motion`: swap movement for a quick fade or no animation.



&#x20; ### 49. Interruptible motion



&#x20; Let people change their mind mid-animation. Animate from the current value, not from the start, and never block input while something moves. CSS transitions and springs (Motion, React Spring) retarget smoothly. CSS keyframe animations restart from the beginning, so avoid them for anything the user can reverse, like menus, drawers and toggles.



&#x20; ### 50. Stagger



&#x20; Bring lists in one item after another instead of all at once. Use 30 to 60ms between items and keep the whole cascade under about 300ms. Past the first 6 to 8 items, show the rest together so long lists don't make people wait.



&#x20; ### 51. Anticipation



&#x20; A small move in the opposite direction right before the main action, like a crouch before a jump. A send button can swing back before it flies off; a card can dip before it gets flung away. The wind-up runs 60 to 200ms and travels roughly 5 to 25 percent of the main move. Save it for launches and big moves. A plain button doesn't need one.



&#x20; ### 52. Follow through



&#x20; Parts keep moving after the main body stops, then settle. Let children lag the parent by 20 to 60ms, or use a spring with a small overshoot (damping ratio around 0.7 to 0.85). Good on sheets, cards with avatars, and anything with loose parts.



&#x20; ### 53. Moving in arcs



&#x20; Things that travel diagonally should curve. Animate x and y with different easings (ease-out on one axis, ease-in on the other) and the path bends on its own. Straight diagonal lines look mechanical. Short moves under about 40px can stay straight.



&#x20; ### 54. Squash and stretch



&#x20; Things squish on impact, which gives them weight. On a bounce or a press, squash one axis and stretch the other so the area stays about the same (scaleX 1.1 with scaleY 0.9). Keep it between 80 and 150ms. Use it on physical, playful elements like toggles, like buttons and draggable cards. Never squash text, numbers or data.



&#x20; ### 55. Secondary action



&#x20; A small motion that backs up the main one: the heart fills while the count ticks up, the checkmark draws while the button turns green. It runs at the same time or right after, and it's always smaller and quieter than the main action. If it competes for attention, cut it.



&#x20; ### 56. Solid drawing in 3D



&#x20; Give flat things depth. Use layered shadows, a light highlight on top edges, and small perspective tilts (rotateX or rotateY up to about 10 to 15 degrees with `perspective` around 800 to 1200px). Cards that tilt toward the cursor and buttons that press down into the page both use this.



&#x20; ## Finishing



&#x20; ### 57. Goal gradient



&#x20; Effort picks up as the finish line gets near, so start people part of the way there. In Kivetz, Urminsky and Zheng's coffee-card study (2006), a 12-stamp card with 2 stamps already filled was finished faster than a 10-stamp card starting empty. In setup checklists, count the steps people have already done (account created, email verified) so the bar starts partly full. Show the percent and the steps left, and put the shortest remaining task next.



&#x20; ### 58. Peak-end rule



&#x20; What people remember about an experience is its best or worst moment and how it ends. Give the end of a flow a real moment, like a checkmark that draws in, a short success animation, or a clear summary. Also find the most frustrating step and fix it first, because people remember that one too.



&#x20; ## Quick checks before you ship



&#x20; - Does every animation have a reason (feedback, orientation or emphasis)?

&#x20; - Are durations inside the ranges above, and does closing run faster than opening?

&#x20; - Does every popover, menu and modal grow from its trigger?

&#x20; - Can a user interrupt or reverse anything that moves?

&#x20; - Does the UI respond within 100ms to every click and tap?

&#x20; - Does it still work with `prefers-reduced-motion` turned on?

&#x20; - Does anything move or jump after the page first loads?

&#x20; - Does every drag stay 1 to 1 under the pointer, and does every drag have a tap or keyboard alternative?

&#x20; - Can people undo instead of confirming, and does every dialog name its action?

&#x20; - Does every wait longer than about 10 seconds show real progress?

&#x20; - Are form errors shown when people leave a field, never while they're typing?

&#x20; - Does every change people need to notice happen where they're looking?

&#x20; - Does every swipe land on a whole card, and does every list reorder by sliding?

&#x20; - Are the main things where other apps put them?

&#x20; - Does anything that can't be undone need its name typed first?

&#x20; - Do fast loads skip the spinner, and do slow ones name the work?

&#x20; - Is the app filling in what it can, and accepting input however it's typed?

&#x20; - Can people see the result before they commit?

&#x20; 

