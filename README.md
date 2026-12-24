# Engineering Playground

Interaction and motion studies by **Hafsoh Bashar**, a product designer who designs in Figma and builds in code.

Each piece is plain HTML, CSS and JavaScript (no build step, no dependencies). Open it in a browser, or use the live links below. Most include a **Play demo** button that runs a scripted walkthrough, and **H** hides the controls for clean screen recording.

**Live gallery:** https://dhunidesigns.github.io/Engineering-Playground/

---


## Typed

[Live](https://dhunidesigns.github.io/Engineering-Playground/typed/) · `typed/index.html`

![Typed](media/typed.png)

A typewriter that makes real notes. Type on round chrome-ringed keys (or your own keyboard) and the carriage slides under a fixed strike point, a typebar flicks up for every letter, the bell rings six characters from the margin, and a return lever on the platen starts the next line. Every letter lands slightly off, the same way each time. Switch the ribbon to red for a word or two. Pull the sheet out to save it as an image, copy the text, or send a link: whoever opens it watches your note type itself out again, then can type one back. Drafts stay in the browser; nothing is sent to a server, the note lives in the link itself.

## The Light Switch, 1884–2025

[Live](https://dhunidesigns.github.io/Engineering-Playground/light-switch/) · `light-switch/index.html`

![The Light Switch](media/light-switch.png)

141 years of the light switch, nine real wall switches modelled in Blender, each turning in place on a turntable in a real-time Three.js scene lit by a studio HDRI. Scrub the ruler (its ticks rise in a wave around your finger, with a year pill on top) and the old switch spins away as the next spins up: a slate knife switch that sparks as its copper blades seat, mother-of-pearl push buttons, a Bakelite rotary, a chrome bat-handle toggle, a rocker, a beige clap switch you tap to clap, a paddle dimmer with a slide, a black glass touch panel whose ring lights up, and an aluminium smart button you turn to dim. Anatomy turns the switch to three-quarters, pulls it apart and labels each part.

## Coffee Order Dial

[Live](https://dhunidesigns.github.io/Engineering-Playground/coffee-dial/) · `coffee-dial/index.html`

![Coffee Order Dial](media/coffee-dial.png)

A coffee order you build by hand in a clear iced cup. Turn the arc dial for the size (with momentum and detents), tap + to drop espresso shots in, toggle ice and watch the cubes fall and float, and hold the jug to pour milk. The drink's name updates live from the ratio, from doppio to cortado to flat white to latte. Ordering snaps a lid on, slides in a straw, sticks on a name label and tracks the order to the counter.

## Glass Boarding Pass

A boarding pass you can tear. Check-in, the pass, a live gate change and boarding, in the Glass Slider style. Harmattan Air and every detail are mock data.

![Glass boarding pass](media/boarding-pass.png)

- **Check-in:** the route card (LOS to LHR, 6h 15m), then four steps tick through one by one: passport, seat 14A, bag 23 kg, pass ready. Each one spins, pops a green check and plays a rising tone. Then "Show boarding pass".
- **The pass:** slides up and tilts into place, with an airline mark, big LOS and LHR codes over a dotted flight arc, times, passenger, seat, gate, boarding time and group. A QR stub sits below a perforated line with notches cut out of each side.
- **Live gate change:** a couple of seconds in, the gate rolls from B12 to B15 with an amber highlight, and a glass toast says "Gate changed to B15 · 3 min walk".
- **Flip it:** tap the pass and it turns over on a spring to the back: bag tag, walk to the gate, meal, Wi-Fi and when the gate closes.
- **Tear the stub:** pull the stub down and it tears from the right along the perforation, with one soft tick for every hole. Let go early and it springs back. Past the line it rips off and falls away, the pass bounces, "You're on board" pops in, and a flight progress strip starts moving to London.

Springs for flip, tear and slide-in · soft clicks, tones and haptics (shared sound toggle) · keyboard: Enter on the stub tears it · reduced-motion support · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/boarding-pass/) · [Source](boarding-pass/index.html)

---

## Glass Night Journal

A journal page for 2am thoughts. Inspired by a lamp that follows you as you type and an eraser you rub with instead of deleting, kept in the Glass Slider style. A full-page desk scene rather than a phone.

![Glass night journal](media/night-journal.png)

- **The lamp:** a green enamel pendant hangs over the page and follows your words on a spring. It swings as it moves, every keystroke nudges it like a shaky desk, and its warm pool of light sits where you're writing. The rest of the room falls into the dark.
- **Typewriter feel:** soft clicks on every key (lighter on space), a little ding on Return, and each new letter inks in from a slight blur. It starts mid-thought, with the first lines typing themselves until you take over.
- **The chain:** pull the brass bead down (it stretches and springs back) to switch the lamp off into cold moonlight, and again to switch it on. The lamp button in the toolbar does the same.
- **The eraser:** switch to Eraser and a pink-and-blue eraser follows your pointer, with the lamp following it. Rub over words and they fade over a few passes, with scratchy sounds and crumbs that fall to the desk. Each letter leaves a faint pencil ghost exactly where it was, and the gap stays (monospace, so nothing jumps). Nothing written is ever wholly gone.
- **New page:** the old sheet slides off the desk and a fresh one slides in.

Springs for the lamp, swing, light and chain · Web Audio typewriter sounds (shared sound toggle) · keyboard: Esc leaves the eraser, Enter or Space on the chain · reduced-motion support · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/night-journal/) · [Source](night-journal/index.html)

---

## Glass Gift Box

Money, but wrapped. A playful, colourful take on sending money as a gift, inspired by game-like fintech posts (leaderboards and badges, a gumball machine timer, an eraser you rub with) and kept in the Glass Slider style. All names and amounts are mock data.

![Glass gift box](media/gift-box.png)

- **Pick a box:** four wrappings (Festive, Birthday, Ocean, Jollof). The box squashes, the bow wiggles and the gift tag text changes. Swipe the box to flip through them.
- **Fill it:** the lid lifts and floats. Tap ₦1,000, ₦5,000 or ₦10,000 coins and each one spins up in an arc and lands on the pile with a clink, while the box squashes a little and the total rolls up. Undo takes the last coin out. Write a note for the tag.
- **Seal it:** the lid drops back with a thud. Drag your finger across and packing tape follows it, with crinkly sounds. Let go early and it peels back. Once sealed, a gift tag swings in. Send makes the box crouch, hop and fly off the screen.
- **Open it (on Tolu's phone):** a glass notification drops in and the box falls from the sky and bounces. Shake it side to side and the coins rattle inside, with clinks on every change of direction. Then drag the tape back to peel it. The lid pops off and flies away, coins and confetti burst out, the amount counts up and the note appears. "Add to balance", then "Send one back".

Springs for the box, squash and lid · canvas confetti and spinning coins · tones, clinks and haptics (shared sound toggle) · "do it for me" buttons for the drag gestures · reduced-motion support · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/gift-box/) · [Source](gift-box/index.html)

---

## Buying Light, Redesigned

A working redesign of buying prepaid electricity in Nigeria, set at the worst moment: you've paid, the token hasn't come, and you're in the dark. Third in the "Nigerian flows, redesigned" series. All data and prices are mock. Stills are in `media/buy-light-1…5.png`.

![Buying light, redesigned](media/buy-light.png)

- **A 3D town of days:** every building is one day, and it is taller on days you use more light, like Christmas. Drag along the street to choose how long your light should last, and the amount follows. Switch between 3D and a flat grid, like GitHub's contribution chart.
- **Steps that work like an agent:** one step appears at a time. The live one is large with a spinner and a running clock, finished ones shrink back, and the next waits in a soft blur. If the power company is slow, it adds a step and tries another way, tells you not to pay twice, and offers a refund.
- **Getting your money back:** ask for a refund and it stops the order, checks your meter and sends the money back, step by step. Then try again with the same amount and go straight on to typing the token.
- **Your purchases:** every top-up with what it cost, how long it lasted, its token and what was refunded. Bought light while you're out? The token waits until you're home.
- **Four digits at a time:** the 20-digit token reads like lyrics, one big group with a tick on the ones you've typed. It can also read them out loud while your hands are on the meter.
- **Copy you can see:** the digits get vacuumed into the copy button, nearest first, and the Dynamic Island opens to show the token it copied. Then it moves on to the next page by itself.
- **Pull the cord:** the room stays dark until the token works. Pull the cord and the whole page lights up. If the meter says no, there is a clear next step.
- **Days left at a glance:** a building goes dark each day, with a reminder two days before your light finishes. Tap a building to see that day.
- The bulb and buildings are modelled and rendered in Blender. It swings, warms up as you go, and works with reduced motion and the keyboard.

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/buy-light/) · [Source](buy-light/index.html)

---

## Transfer Pending, Redesigned

A working money transfer flow built around the most awkward minutes at a Nigerian counter: you've been debited, but the seller hasn't been credited. Second in the "Nigerian flows, redesigned" series. All data is mock. Stills are in `media/transfer-pending-1…5.png`.

![Transfer pending, redesigned](media/transfer-pending.png)

Visual inspiration: [Sina Pasha's travel expense tracker](https://x.com/sinvpasha/status/2134966899041792206) (ticket, big amount) and [Divan Raj's copy interaction](https://x.com/desdivj/status/2134954793047392655) (letters pulled into the button).

- **Send:** pick a person, type on the keypad, then slide to send. It warns you before you send if their bank is slow, and offers their other account. Fees, balance and "not enough money" all work.
- **A naira roll that shows who has the money:** three spots for you, their bank and them. The roll is carried to whoever is holding it. It is modelled and rendered in Blender, with invented note artwork (no portraits, serials or signatures).
- **Three plain steps:** you sent it, where it is now, how it ends. The same three rows update in place, only the current one shows detail, and the line fills as the bank's 4 minutes pass. The foot of the ticket says what happens next.
- **Show the seller:** a live status that flips upside down for the person across the counter, and says it isn't proof of payment.
- **No double payments:** sending to someone with a transfer still moving shows the total you could pay. Sending both takes a hold.
- **It chases for you:** at 4 minutes the complaint is filed and the 24-hour deadline starts. Meanwhile, pay their other account or say you paid cash, and it won't ask you to send again.
- **Copy the reference:** the letters get pulled into the button, then deal themselves back.

The 4-minute and 24-hour limits come from the CBN's 2018 regulation on instant transfers, where both penalties apply after a complaint.

Outside the phone: choose whether Cowry Bank pays out or gets stuck, skip ahead, or start over · springs with velocity hand-off · swipe back from the edge, drag sheets down · keyboard, screen reader and reduced-motion support · sounds with a mute button · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/transfer-pending/) · [Source](transfer-pending/index.html)

---

## BVN Verification, Redesigned

A working redesign of Nigerian BVN verification, built around the places people actually get stuck. All data is mock. The five still screens for posting are in [screens.html](bvn-verify/screens.html) and `media/bvn-verify-1…5.png`.

![BVN verification, redesigned](media/bvn-verify.png)

1. **Trust first:** before asking for anything, say why (the CBN requires it), how long it takes, and what the app can and can't see.
2. **Help them find it:** type into an 11-digit field grouped 3-4-4. Digits pop in, it checks the "22" prefix as you type (and shakes if it's wrong), and turns green when complete. "Don't know it?" runs `*565*0#` and shows the network's pop-up with your BVN and "Use this BVN". You can also paste from SMS.
3. **Plan for the old SIM:** the masked number the code went to (the one on the BVN, not the app), a live resend countdown, and backup routes (selfie match or NIN) if that number is gone. Any 6 digits submit in the demo.
4. **Errors that explain:** the first attempt shows which field didn't match (date of birth) instead of "Verification failed". "Fix a typo" opens day / month / year fields in place, and the row turns green when it matches. "My bank has it wrong" opens the steps to update your record. Progress is saved.
5. **Show the reward:** the check pops in with a halo, the daily limit counts up from ₦50,000 to ₦5,000,000, and what's unlocked staggers in.

Back button and Esc on every step · dark glass toasts · soft clicks, tones and haptics (shared sound toggle) · reduced-motion support · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/bvn-verify/) · [Still screens](https://dhunidesigns.github.io/Engineering-Playground/bvn-verify/screens.html) · [Source](bvn-verify/index.html)

---

## Glass Split the Bill

Splitting dinner at Bukka Republic in four beats, in the Glass Slider style. Inspiration came from an AI receipt animation, rotary dials that click as they turn, and swipe and drag interactions on inspora.design, 60fps.design and recent.design. All names and amounts are mock data.

![Glass split the bill](media/split-bill.png)

- **Read the receipt:** an invoice-style receipt with a folded corner, the restaurant's mark, table, server and time, then item / qty / amount columns. It straightens up as if just photographed, then a scan line sweeps down it. Each line sharpens as it's read, gets a brief green outline and ticks the counter ("Found 4 of 7 dishes"). When the totals are checked, it says "7 dishes · ₦52,675 with VAT" and "Split it" unlocks.
- **Who had what:** four faces sit above the dishes. Drag a dish onto a face: it lifts, follows your finger on a spring, leans in and shrinks as it nears a face, then drops in. The face bumps, its ring fills with that person's share of the bill and the amount rolls up. Drop the same dish on more faces to share it. Or tap a dish to open a picker in place. "Evenly" gives everything to everyone, and "By dish" brings your split back. "Add a tip" unlocks once every dish has an owner.
- **Tip dial:** a grooved knob turns with your finger, clicks once per percent, carries your momentum and snaps to a whole number, with soft resistance past 0% and 25%. Quick chips set 0, 5, 10 or 15%. The tip is shared by what each person ate, and everyone's total updates as you turn.
- **Send and collect:** a ring shows what's coming back to you, split into one arc per friend. Hold the button and black fills over grey, or springs back if you let go early. Paper planes fly to each friend, then the mock replies arrive: coins drop into the ring, each friend's arc draws in, and the Dynamic Island says who paid. One friend needs a nudge before paying. When everyone has paid, it reads "All settled" with Done and a copyable summary.

Back button on every step, plus an iOS-style swipe from the left edge (the page follows your finger and goes back past the threshold) and Esc · dark glass toasts rise above the main button with a status dot and a close button, and swipe down to dismiss · springs for drag, dial and rings · soft clicks, tones and haptics (shared sound toggle) · keyboard: arrow keys turn the dial, Enter sends · reduced-motion support · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/split-bill/) · [Source](split-bill/index.html)

---

## Glass Airtime Top-up

Airtime and data top-up reimagined as a pop-up, instead of a form with a "Successful" toast. Live: https://dhunidesigns.github.io/Engineering-Playground/airtime-topup/

![Glass airtime top-up](media/airtime-topup.png)

- **The home screen:** a wallet-style home: wallet ID you can tap to copy, scan and notification buttons, the balance sitting right on the background with a hide-balance eye, this month's change and Add money / Send / More, Quick actions tiles, a promo card with floating silver coins, and a calm Recent activity list right on the background: avatar or icon, name, type and date, and the amount (with Pending or Refunded under it only when it applies). It scrolls under a floating tab bar.
- **The pop-up:** tap Airtime, Data or the promo and a sheet rises to cover almost the whole screen, while the home screen pushes back behind it like an iOS stacked sheet. Drag it down by its header, tap outside or press Escape to close it; it uses your flick speed to decide.
- **Steps that open in place:** "For" and "Amount" are rows that open one at a time. Pick Me, Tolu, Mum or Ada and their number and network fill in, then the Amount row opens by itself.
- **A ruler that clicks:** scrub or flick the tick ruler (or use the arrow keys or scroll wheel). It clicks on every value it passes, ticks near the needle stand taller, and it lands on the value your flick was heading for.
- **A tank that fills:** the amount sits in a tank of liquid that rises with what you're buying, with bubbles when it changes. Switch between Airtime (green) and Data (teal) and the same position carries across.
- **Top up again:** one tap on a recent top-up (Tolu, Mum, Ada) fills in the person, the mode and the amount, and the ruler glides to it.
- **Slide to top up:** drag the knob across. Let go early and it springs back; past the end it commits, the tank drains with little clicks, and the pop-up resizes into a "Topped up" card with a ring that closes around the person, the network, reference and new balance. The home balance updates and the top-up drops into the activity list behind it.

Springs with velocity hand-off · rubber-banding at the ends of the ruler, the slider and the sheet · soft clicks and tones (shared sound toggle) · reduced-motion support · **H** hides the controls. Sample data and made-up networks: nothing is bought.

## Glass Bank Transfer

A transfer confirmation that shows what happened instead of a static "Successful" tick. Live: https://dhunidesigns.github.io/Engineering-Playground/bank-transfer/

![Glass bank transfer](media/bank-transfer.png)

- **Who it's going to:** illustrated avatars for you and Tolu on two raised, soft 3D account cards, with a notch cut between them where the arrow button sits. Tap Tolu's card to open the details: the name on the account (and that it matches), the account number with a copy button, and how often you've paid them. Tap "Pay from" to switch between Main and Savings (the tile, balance and "Balance after" all update). Tap the reference to edit it inline.
- **Hold to send:** the button fills green while you hold, with a soft tick at each quarter. Let go early and it drains back.
- **The money moves:** a roll of notes lifts out of your avatar, arcs over the arrow in 3D (turning, tilting and growing as it rises, with a soft shadow travelling under it) and drops into Tolu's while Tolu's dashed border flows toward it. Your balance counts down as it goes, the arrow between the tiles spins, then turns into a green tick. Tolu's avatar takes the hit with a spring, a ring closes around it, their tile turns green and "+₦85,000.00" rolls in. The line above says how long it took.
- **A live card with a vertical track:** while it moves, a white card shows Initiated, Debited, In transit and Received down a slim 2px line. Each step sits in its own ring on the line. A glowing green fill runs down the line as the money crosses, each ring fills green with its real time as it's reached, and the green title changes from "Debited from Main" to "Received by Tolu" with "Took 1.5s" on the right. Sparks trail the money as it crosses.
- **The receipt prints itself:** a slot opens and the receipt rises out of it one line at a time: "Money sent", the amount in green with smaller decimals and "to Tolu Adebayo" under it, then one line per detail like a bank receipt: the label on the left, the value on the right with a lighter prefix ("2026 Wednesday", "incl. fee ₦85,010.75"), and a matching tile at the end (Tolu's avatar, a bank, a document, a calendar, a copy button), with a printer tick per line. The session ID scrambles into place. Then it tears off and lifts clear.
- **Pull up to share:** drag the receipt up and it follows your finger, tilting slightly with your speed. Let go and it uses your momentum to decide: it either settles at the top with a share tray underneath (copy image, copy details, share, favourite Tolu) or drops back into place. Tap it, or press Enter, to do the same without dragging. Tap any line on the receipt to copy it: the line gets a padded green highlight and its icon turns into a tick. A shine sweeps across the receipt when it tears off and follows your finger as you pull it up. The Dynamic Island turns into the toast.

Springs with velocity hand-off · rubber-banding past both ends · soft clicks and tones (shared sound toggle) · reduced-motion support · **H** hides the controls. Sample data only: no money moves.

## Glass Agent Cards II

The second set in the agent series: three cards that tell one story, your move to a new flat on Saturday the 28th. In the Glass Slider style with a light take on data-viz dashboards, each card lives in one colour family (violet for Plan, coral for Stop, blue for Verify) over a hairline grid that fades out at the edges. You can tap the buttons or type to the agent.

![Glass agent cards II](media/agent-cards-2.gif)

- **Plan:** It starts from what you asked ("Sort out my move for the 28th"), then a dashed break with the summary (steps, total, ready by Fri 27), then the steps on a spine. Only two show at a time; the next one fades out under a soft blur, and "Show all" opens the full list. While it runs, the window scrolls to keep the current step and the next one in view, and the break reads "Step 3 of 6". Drag to reorder, tap to skip, or type: "add buy packing tape", "skip the post redirect", "move broadband to the top", "run it", "pause". When it runs, simple steps get done and ticked, but two are handed off instead of being faked: booking the movers takes a few minutes and runs live, and the deposit is put on hold because something needs your check. The receipt says so ("4 done, 2 need you") and Up next takes you to them.
- **Stop:** the movers booking from the plan, running live. A coral line climbs through quotes, slot, extras, pay and confirm. Type "make it 8am" and it changes the slot it holds. "Stop" freezes it and lays out what's done, what's on hold and for how long, and that nothing was paid; then "resume" or "release the slot". Up next is the deposit.
- **Verify:** "Before I pay the $1,240 deposit for your new flat: the bank account isn't the one on your lease." The agent compares the request with your lease: 3 of 4 checks match (82%). "What I checked" shows each check flowing into the verdict ring, thicker the more it counts. The mismatched account is a dashed amber line. Say "they told me it changed" and it joins the others and the button becomes "Pay $1,240"; or ask the letting agent first and the deposit stays on hold. Paying closes the story: everything for the 28th is sorted.
- **Closing up:** acting folds the agent's line away, leaves a one-line receipt with "Just now", and offers what's next in the next card's colour.

Spring-sized card · word-by-word agent replies · what you type is echoed for a moment · soft clicks and tones (shared sound toggle) · arrow keys reorder steps and switch tabs · reduced-motion support · `?rec` fills a 4:5 recording frame · **H** hides the controls

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/agent-cards-2/) · [Source](agent-cards-2/index.html) · [Video](media/agent-cards-2.mp4)

---

## Glass Fabric Sheet

A bottom sheet that arrives like a tablecloth being spread, in the Glass Slider style, on Sello's "Verify your email" screen. Type the code (a full code submits itself, the button shows a short loading state and a check, and 000000 shows the error state) and the sheet is flicked up from the bottom edge: it swings forward about its bottom hem, billows on a cushion of air (the middle falls slower than the edges), flips its top hem over and floats down flat. Once it lands, the real, crisp sheet takes over on the same frame and its contents animate in: the app icon springs in with a shine, the title words blur in, then the text and button.

![Glass fabric sheet](media/fabric-sheet.gif)

- **The cloth:** a small Verlet simulation (31 × 34 particles with structural, shear and bending links), drawn with WebGL. Each point is shaded by its surface normal so the folds read, the corners stay rounded, and a blurred shadow underneath lifts and softens with the cloth's height.
- **Grab it:** press anywhere on the sheet and it turns back into cloth under your finger, carrying the sheet's real content. Tug and it bunches and drapes. Pulling up meets resistance. Let go and it settles flat again, or pull down far or fast and it's whisked away.
- **Dismiss:** "Set up your shop", tapping outside or Esc yanks the cloth off from the bottom, like whipping a tablecloth off a table, and the screen underneath comes back into focus.

Real one-time-code input (numeric keypad and autofill on phones) with a caret and quiet dots for the digits left · resend countdown · the step line moves on when you're verified · a whoosh as it's thrown and a soft fwump when it lands (shared sound toggle) · haptics on throw and landing · reduced motion skips the cloth and shows the sheet directly · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/fabric-sheet/) · [Source](fabric-sheet/index.html) · [Video](media/fabric-sheet.mp4)

---

## Glass Agent Cards

A component study for non-conversational agent UI, in the Glass Slider style, inspired by Raksha T's agent card study. There's no chat log. The agent says one line, shows one card with just enough to decide, and offers two buttons. Acting condenses the card into a one-line receipt. Three cards, switched with the tabs:

![Glass agent cards](media/agent-cards.gif)

- **Top-up:** "Your meter is running low." A 20-day gauge shows the 2 days you have left in amber. Picking $20, $40 or $60 springs the extra days in from where they end, the day count rolls, and the button label follows. Paying fills the button, then the 20-digit token spins into place digit by digit, with Copy and Done.
- **Reschedule:** your design sync clashes with the dentist. Drag the meeting along the afternoon: it tracks your finger, clicks on every 15 minutes, carries your speed when you let go and snaps to the nearest slot, with soft resistance at the ends. The time label follows the block, each person's free or busy tick updates, and a status line explains why a time won't work. A dashed outline marks the slot the agent would pick, and the first press of Move takes it.
- **Reply:** Ada asks for a review. Switch the tone between Warm, Brief and Decline and the draft rewrites itself, the old words blurring out and the new ones streaming in. Edit lets you change it yourself. Sending lifts the draft away and leaves a receipt with a 5-second Undo ring.

Spring-sized card that grows and shrinks with its content · word-by-word agent line · receipts with a check that springs in · Phosphor icons (vendored) · soft clicks and tones (shared sound toggle) · arrow keys move the meeting and switch tabs · reduced-motion support · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/agent-cards/) · [Source](agent-cards/index.html) · [Video](media/agent-cards.mp4)

---

## Glass Jelly Keyboard

A phone keyboard made of jelly, in the Glass Slider style. The keycaps are translucent and you can see the stem through them. They sit in a white glass tray lit from below, and each key casts a coloured glow onto it. Press a key and it squashes, wobbles back and gives its neighbours a small nudge. Pick a flavour and the whole board melts into it while a wave runs through the keys.

![Glass jelly keyboard](media/jelly-keyboard.gif)

- **Flavours:** Honey (clear amber with the stems showing), Strawberry milk (milky and soft) and Blue soda. The colours are registered CSS properties, so they melt from one to the next instead of snapping.
- **Jelly physics:** every key runs on an underdamped spring. A press squashes it shorter and wider, and the rebound stretches it taller and thinner, keeping the volume. The shine slides down the cap as it squashes and the glow underneath tightens. Nearby keys dip a little, less the further away they are.
- **A real keyboard:** suggestions as you type, with a tap to finish the word. Shift auto-capitalises at the start of a sentence, a double tap turns on caps lock, and a double space adds a full stop. There's a 123 layer with a ripple when you switch, and holding delete speeds up. The emoji key adds the flavour (🍯 🍓 🫧). Each letter drops into the message with a little squish.

Soft noise clicks with a small "bloop" pitched by where the key sits · reacts on press, not release · click the message field to type with your own keyboard · reduced-motion support · scales to fit phones · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/jelly-keyboard/) · [Source](jelly-keyboard/index.html) · [Video](media/jelly-keyboard.mp4)

---

## Glass Brew Timer

A shot timer and a milestone card in the Glass Slider style, inspired by a tick-ruler espresso timer and a rolling odometer milestone. One white glass widget holds both. Press play and a ruler of ticks fills in orange second by second while it scrolls under you, its ends blurring away like a drum. The target is a small orange dot. Ticks past it turn rose so you can see the shot running long. Stop, and you get a verdict ("Nice shot", "Ran quick", "Ran long"). When that shot is a milestone, the widget reshapes into a square card and the odometer rolls from 099 to 100.

![Glass brew timer](media/brew-timer.gif)

- **Set the shot:** drag the ruler to pick a time from 12 to 42 seconds (it clicks on every second), or tap the brew name to switch between Ristretto, Espresso and Lungo. The big number rolls to match.
- **While it runs:** the ticks ripple when you press play, the live tick swells as it fills, the 10s labels light up as you pass them, and the stop button pulses once a second. A chime and a haptic mark the moment you reach the target.
- **Milestone:** the card springs to its new shape and the drums spin up with motion blur, landing from right to left. The ones spin the most and the hundreds turn last, with a click for each digit that passes.

Spring-driven card morph and ruler camera · digits that roll with blur · soft noise clicks every second and glassy tones (shared sound toggle) · Space to start and stop · ← → to adjust the target · reduced-motion support · scales to fit phones · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/brew-timer/) · [Source](brew-timer/index.html) · [Video](media/brew-timer.mp4)

---

## Kids Bedtime Add-on · Sheet

The next version of the kids paywall: instead of a full page, the add-on slides up as an iOS-style sheet over the parent’s existing plan screen, and everything fits on one screen with no scroll. A short night-sky band with the mascot breaking out of the sheet, three benefit rows with glossy 3D icon tiles, two plans side by side and one button.

- **Stays in context:** the plan screen shrinks back behind the sheet, and after Add the sheet closes, the row turns to Added and the Today total updates.
- **Try before you buy, in one tap:** a small “Hear a 20-second sample” button with a progress bar.
- **Feels native:** drag the sheet down from the night band (1:1 tracking, a quick flick also closes it, rubber-band upward), tap outside or press Esc, Apple’s drawer curve, focus returns to the button that opened it.
- **Small things:** billed price first with the weekly price under it, radio semantics with arrow keys, 44 pt close target, reduced-motion fallback, full screen on phones.

Made for TinyPal’s UI/UX design task, with TinyPal’s own brand assets (Tinu, Jiyu, experts).

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/kids-bedtime-addon-sheet/) · [Source](kids-bedtime-addon-sheet/index.html)

---

## Kids Bedtime Add-on · Paywall

A colourful paywall for a parenting app’s bedtime companion for kids. The parent pays, the child uses it, so the screen shows the child’s night instead of listing features: a night-sky hero, a debate the parent can try (tap a choice and the companion replies), bright cards for what happens each night, and a short “for you, the parent” block that answers the AI and screen-time worries up front.

- **Honest pricing:** the billed amount is the big number, the weekly price sits under it, and the plan that matches the parent’s main plan is picked by default.
- **Try tonight free:** a real switch that opens a three-step timeline (free tonight, a reminder tomorrow morning, charged tomorrow night unless turned off), the honest-paywall pattern.
- **Small things:** a 44 pt close button that is never hidden, press feedback on every button, a frosted bottom bar that content scrolls under, radio and switch semantics with arrow keys, a focus ring, reduced-motion and reduced-transparency fallbacks, full screen on phones.

Made for TinyPal’s UI/UX design task, with TinyPal’s own brand assets (Tinu, Jiyu, experts).

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/kids-bedtime-paywall/) · [Source](kids-bedtime-paywall/index.html)

---

## Glass Order Tracking

A reimagined delivery tracker in the Glass Slider style, living in the Dynamic Island. Instead of a vertical list of steps, the island shows a compact live tracker (an icon on one side, the stage or minutes left on the other) and springs open into a modal. Inside: a tilted 3D map of Lagos in an Apple Maps style, with natural coastlines, a street grid, parks with trees, buildings that cast soft shadows and the Link Bridge's tall pylon. The courier rides from Ikoyi over the bridge to Lekki while the camera eases into a navigation view, with the direction of travel pointing up. Under the map, a full-width status frame (squared off like the buttons) changes its label, height and glossy 3D icon at every stage, and the two buttons change with it: call the kitchen, message or call Tunde, "I'm coming". When the food lands, the modal turns into a delivered screen: a 3D check with confetti, the receipt in naira, a five-star rating for Tunde and a tip picker that updates the total.

![Glass order tracking](media/order-tracking.gif)

- **Island first:** tap the island to open it. Swipe up (it follows your finger and keeps your speed), tap outside or press Esc to tuck it back. While it's closed, each stage gives the island a small bump, and it opens by itself when the courier is outside and when the food arrives.
- **Delivered screen:** stars spring in one by one with rising notes and a reply that changes with the score, the tip thumb slides between amounts and the total rolls to the new figure. Done tucks the island away and ends the Live Activity.
- **A map you can handle:** drag to turn and tilt it with momentum and soft limits. Moving it yourself brings up Re-center, and the compass resets the direction. A live banner on the map says where he is, from "Heading for the Link Bridge" to "Almost at your door", and the camera pulls back to show the whole trip once it's delivered.

Island grows out of its centre and its contents scale with it, so opening and closing are one continuous motion · spring-driven status frame with numbers that roll instead of snapping · a cooking tile that fills as the food gets ready · step dots that pop when reached · a phone icon that rings when you tap Call · the courier bobs while riding and the home pin drops in on arrival · staggered entrance · blur crossfades for labels · base map drawn once into a single image so only transforms move per frame · live ETA, distance and route progress · rising notes per stage and a chime on delivery (shared sound toggle) · ← → to step through stages · reduced-motion support · full screen on phones · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/order-tracking/) · [Source](order-tracking/index.html) · [Video](media/order-tracking.mp4)

---

## Glass Password Strength

A reimagined password strength meter in the Glass Slider style. Instead of a bar that turns from red to green, the field itself gets stronger. As you type, a glow gathers behind the glass, the rim brightens and thickens, the field lifts off the page and the characters gain weight, all driven by a spring so it builds smoothly rather than in steps. The rules sit underneath as pill tags: grey before you start, red while a rule is missing, blue with a drawn checkmark once it's met (each with a soft note one step higher than the last), and all green when the password is strong. When every rule is met, the lock closes, light sweeps across the glass and Continue comes alive.

![Glass password strength](media/password-strength.gif)

- **Rules:** 8+ characters (with a live count), upper and lowercase, a number, a symbol, and not a common password, which says so plainly if you type one.
- **Not finished yet?** Pressing Continue early shakes the button and field, flashes the missing tags red, plays a low double click and tells screen readers what's still needed.
- **Feedback you can use:** a rough time-to-crack estimate, a Caps Lock warning, and a show/hide toggle that keeps your cursor where it was.

Spring-driven glow, lift and variable font weight · rising notes per rule, glassy chime when strong (sound toggle shared with the Glass Slider) · screen-reader announcements for each rule · autocomplete and paste friendly · reduced-motion and reduced-transparency support · **H** hides the controls for recording

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/password-strength/) · [Source](password-strength/index.html) · [Video](media/password-strength.mp4)

---

## Phoenix: My Journal

The journal home screen from the Phoenix app, built from the Figma file and brought to life. The date strip works like a picker wheel turned on its side: drag or flick it and it carries your momentum, lands on a day and clicks softly as each date passes the black pill. Swipe an entry right to reveal delete, left to reveal edit. Delete and the entry tips up, then drops off the bottom of the screen behind the glass nav while the entries below slide up to close the gap.

![Phoenix journal](media/phoenix-journal.gif)

- **Dates:** soft synthesised ticks (no audio files), a white number that shows only inside the pill, momentum projection on release, rubber-band ends, tap, trackpad and arrow-key support. Days without entries show an empty state.
- **Entries:** 1:1 swipe with springs that carry your release speed, a long swipe right deletes straight away, the word count rolls down as entries go, and Undo (or ⌘Z) brings the entry back up from the bottom into its slot.
- **Small things:** bookmark pop, a playable voice note, the nav pill slides between tabs, staggered entrance with counting stats, haptics on Android.

Apple-style springs (damping and response) · velocity hand-off · FLIP list reflow · gravity only on the falling entry · reduced-motion fallback · full screen on phones · Sound on/off and **H** to hide controls

Design from the Phoenix Figma file (node 72:6806).

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/phoenix-journal/) · [Source](phoenix-journal/index.html) · [Video](media/phoenix-journal.mp4)

---

## Delete with Undo

A reimagined undo toast. Instead of a "File deleted · Undo" line, the deleted row lifts off the list, its second line folds back like paper, and it flies on a curve into the undo bar docked under the panel, shrinking into a small chip. Press Undo and the chip unfolds back into the exact spot it left while the gap reopens to catch it.

![Delete with undo](media/delete-undo.gif)

- **Swipe to delete:** drag a row left; it tracks the finger 1:1, a red panel shows underneath and the icon pops once letting go will delete. Distance or a quick flick both count, and the fold starts from wherever the finger let go.
- **The undo bar:** a 5-second ring that pauses on hover or focus, swipe it down to dismiss, and it rides up with the panel's edge as the list shrinks.

Shared-element flight with an arced path and anticipation · rows collapse and reopen around the moving file · haptics on Android · ⌘Z / Ctrl+Z undo, Delete removes the focused file, Esc dismisses · live file count and size · light and dark · reduced-motion fallback

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/delete-undo/) · [Source](delete-undo/index.html) · [Video](media/delete-undo.mp4)

---

## Glass Slider

Three sliders with a liquid-glass thumb. At rest it is a small white knob; grab it and it swells into a lens that magnifies the track beneath, stretches with your drag speed, leans into fast moves and casts a shadow that spreads as it lifts. The number rolls digit by digit, ticks rise around the thumb, and every number makes a soft click (louder as the volume rises). Light and dark mode, with the new theme growing out of the switch.

![Glass slider](media/glass-slider.gif)

- **Volume:** rubber-band edges, tap anywhere to jump, tap a speaker to mute or max; the speakers turn blue as you near each end.
- **Text size:** snaps to five stops, a flick throws it to the next one, and a real paragraph reflows at each size.
- **Playback speed:** catches at 1×, and a small player's waveform plays at whatever speed you choose, with Reset to 1×.

Apple-style springs (damping and response), velocity hand-off and momentum projection · pointer capture with the grab offset kept · arrow keys, Shift for big steps, Home/End · screen-reader labels · reduced-motion and reduced-transparency support · click sounds with a mute switch · haptic ticks on Android

[All three](https://dhunidesigns.github.io/Engineering-Playground/glass-slider/) · [Volume](https://dhunidesigns.github.io/Engineering-Playground/glass-slider/volume/) · [Text size](https://dhunidesigns.github.io/Engineering-Playground/glass-slider/text-size/) · [Speed](https://dhunidesigns.github.io/Engineering-Playground/glass-slider/speed/) · [Source](glass-slider/) · [Video](media/glass-slider.mp4)

---

## Agent Composer

A prompt box for running a small team of AI agents, with everything they use visible around it. Repository, folders, skills and reference images plug in from the left, research notes from below, and agents from the right, joined by soft pipes. Type `/` to add a skill, set 1 to 4 agents, then send: the pipes start flowing, research ticks off, each agent fills its progress bar and the reply sums up what ran using the context you gave it. Close a panel and its pipe fades with it. The agents are simulated; nothing reads a real repo.

![Agent composer](media/agent-composer.gif)

Live SVG pipes that redraw on resize · slash-command skill menu with keyboard support · agent stepper with enter animation · staged research and agent progress · Stop mid-run · Plan first toggle · stacks to one column on phones

Layout inspired by [shawn.](https://x.com/zzzzshawn)'s agent composer concept.

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/agent-composer/) · [Source](agent-composer/index.html) · [Video](media/agent-composer.mp4)

---

## 4AM: Subscription & Billing

The current plan card lifts and expands into a swipeable plans carousel. Pick a plan, subscribe, and the card lands back in the billing screen as your new plan, with a new transaction row and a toast. Adding a payment card shows a live card preview that fills in as you type.

![4AM subscription flow](media/4am-subscription.gif)

Shared-element card expansion · spring-physics carousel with rubber-banding and flick velocity · blurred label crossfades · loading and success states · payment-methods sheet with an add-card form and live card preview

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/4am-subscription/) · [Source](4am-subscription/index.html) · [Video](media/4am-subscription.mp4)

---

## LVL UP: Onboarding

Splash to three-page onboarding for a short-form learning app. Lesson cards shuffle, an AI tutor thinks and writes a summary word by word, and the community orbits around the app icon.

![LVL UP onboarding](media/lvlup-onboarding.gif)

Animated splash and logo reveal · card shuffle · streaming text with skeleton loaders · orbiting avatars with pulse rings · swipeable pager with parallax

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/lvlup-onboarding/) · [Source](lvlup-onboarding/index.html) · [Video](media/lvlup-onboarding.mp4)

---

## Ride Dispatch Dashboard

A tablet dashboard for booking rides, couriers and freight. The car drives the route on a vector map, ride progress fills as it moves, and booking a new driver updates the whole screen.

![Ride dispatch dashboard](media/ride-dashboard.gif)

Animated route with a moving vehicle marker · live progress stepper and ETA · sliding tabs and mode switcher · skeleton loading · booking states and toasts

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/ride-dashboard/) · [Source](ride-dashboard/index.html) · [Video](media/ride-dashboard.mp4)

---



## Tutor Attach Menu (LVL UP)

The attach button in LVL UP's AI tutor chat. Tap + and it presses in, then bounces twice. On the second bounce the menu grows out of the button like dough, stretching up, squashing wide and settling, while the + turns into a ×. Camera, Images and Add files then rise in one by one from the bottom. Tap again and the dough folds back into the button.

![Tutor attach menu](media/tutor-attach-menu.gif)

Double-bounce press · dough-like shape morph from the trigger · bottom-up stagger with springs · + to × rotation · reverse close

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/tutor-attach/) · [Source](tutor-attach/index.html) · [Video](media/tutor-attach-menu.mp4)

## Guild Join

A community page for a mobile app. Tap Join and confetti bursts as the button stretches into a "You're now a member!" pill: the letters land one by one, "Enter chat" springs in, and a light beam runs around the border. The "500+ more members" card then inflates, wobbles and pops like a balloon, scattering its avatars and revealing the rest of the member list, and an "All members" button bounces up from the bottom.

![Guild join](media/guild-join.gif)

Spring physics via CSS linear() · button-to-pill morph · per-letter entrance · border beam · balloon pop with shards and shockwave · blur-to-sharp reveal

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/guild-join/) · [Source](guild-join/index.html) · [Video](media/guild-join.mp4)

## Travel Waitlist

A landing page for a travel launch, rebuilt from the Figma prototype. Hover a photo and it pops above the others. Hover the waitlist pill and it morphs straight into a frosted-glass form: the title slides up, Close drops in, and the description and fields rise one by one. Validation, a loading state and a personalised confirmation complete the flow.

![Travel waitlist](media/travel-waitlist.gif)

Shared-element pill-to-card morph · backdrop blur and frosted glass · pointer-driven 3D tilt with glare · inline validation · success state that updates the page

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/travel-waitlist/) · [Source](travel-waitlist/index.html) · [Video](media/travel-waitlist.mp4)

---

## Signature Pad

A signature modal for a referral partner agreement, shown on a tablet. Draw with smooth, pressure-like strokes, type it in a script typeface, or upload an image. Pick an ink colour, and Done flies the signature straight into the form.

![Signature pad](media/signature-pad.gif)

Canvas drawing with velocity-based stroke width · sliding tabs · typeface dropdown with blurred swaps · drag-and-drop upload · shared-element transition into the form · bottom sheet on phones

**Upload flow:** choose or drop a JPG, PNG, PDF or SVG, watch it upload with live progress, remove or replace it, then drop it into the form.

![Signature upload flow](media/signature-upload.gif)

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/signature-pad/) · [Source](signature-pad/index.html) · [Draw & type video](media/signature-pad.mp4) · [Upload video](media/signature-upload.mp4)

---


## Video Creation Agency: Hero Section

A dark, high-contrast hero for a creative video agency, with a strip of stylised client thumbnails scrolling into view beneath the headline.

![Video creation agency hero](media/video-agency-hero.gif)

Bold grid-texture background · card strip reveal · generate-style CTA

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/video-agency-hero/) · [Source](video-agency-hero/index.html)

---

## WEME: Give Your Ideas a Glow Up

A landing page for an AI creative collaborator. A fanned hand of fun, oversized cards sits in the hero — hover one and it lifts, tilts upright and nudges its neighbours apart.

![WEME landing page](media/weme.gif)

Hover-responsive fanned card stack with neighbour displacement · glowing pill CTA

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/weme/) · [Source](weme/index.html)

---

## Apex: Footer

A dark footer component for a fintech product, Apex. Colourful tag-shaped blobs fall into place on load, and the heading does a left-to-right character flip on hover.

![Apex footer](media/apex-footer.gif)

Staggered blob fall-in entrance · per-character 3D flip-text heading on hover (ported from Vengeance UI's Flip Text)

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/apex-footer/) · [Source](apex-footer/index.html)

---

## Apex: Pricing

A pricing section for Apex. Switching the Monthly/Yearly tab slides the toggle thumb and crossfades every plan's price to its annual rate, and starting a trial surfaces a confirmation toast instead of a dead link.

![Apex pricing](media/apex-pricing.gif)

Keyboard-accessible ARIA tablist billing switch · animated price crossfade · toast confirmation on trial start

[Live demo](https://dhunidesigns.github.io/Engineering-Playground/apex-pricing/) · [Source](apex-pricing/index.html)

---

## Run locally

```bash
git clone https://github.com/DhuniDesigns/Engineering-Playground.git
cd Engineering-Playground
open index.html   # or double-click any index.html
```

Built with plain HTML, CSS and JavaScript (Web Animations API and spring physics, no frameworks).

---

Designed and built by **Hafsoh Bashar** ([@DhuniDesigns](https://github.com/DhuniDesigns)).
