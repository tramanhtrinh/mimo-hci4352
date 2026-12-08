# mimo: a gentle digital companion

mimo is a mobile app prototype (HCI 4352) that helps people use their phone less by caring for a virtual companion, Mimo the bear. Time spent away from the phone is how Mimo rests, grows and earns treats. Users also set their own screen-time goals and check in on them honestly each day.

The prototype is built with **React Native + Expo** and runs in a **web browser** (best viewed at phone size) or on a phone through the **Expo Go** app.

demo video: https://youtu.be/N48mhrgehQY

---

## Quick start

### Requirements

|                  |                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------- |
| Node.js          | **22 LTS** recommended (20.19 or newer also works). Download from https://nodejs.org      |
| npm              | Comes with Node.js                                                                        |
| Browser          | Google Chrome (recommended), Safari, Edge or Firefox, all current versions                |
| Phone (optional) | The free **Expo Go** app (iOS App Store / Google Play), on the same Wi-Fi as the computer |

No database, server or account with any outside service is needed. Everything runs locally.

### Run it in a browser

```bash
git clone https://github.com/tramanhtrinh/mimo-hci4352.git
cd mimo-hci4352/frontend
npm install
npm run web
```

The app opens at **http://localhost:8081**. If it doesn't open by itself, press `w` in the terminal or open that address yourself.

For the intended look, view it at phone size: open the browser's developer tools (F12, or Cmd+Option+I on a Mac), turn on the device toolbar (Ctrl+Shift+M, or Cmd+Shift+M on a Mac) and pick a phone such as *iPhone 14 Pro*.

### Run it on a phone

```bash
cd mimo-hci4352/frontend
npm start
```

Scan the QR code in the terminal with the iPhone Camera app, or from inside Expo Go on Android. The phone and the computer must be on the same Wi-Fi network.

### Useful commands (run inside `frontend/`)

| Command           | What it does                                         |
| ----------------- | ---------------------------------------------------- |
| `npm run web`     | Start the app in a browser                           |
| `npm start`       | Start the dev server and show a QR code for Expo Go  |
| `npm run ios`     | Open in the iOS Simulator (macOS with Xcode only)    |
| `npm run android` | Open in an Android emulator (needs Android Studio)   |
| `npm run lint`    | Check the code with ESLint                           |

Press `Ctrl+C` in the terminal to stop the server.

---

## Signing in

After a short loading screen, the app shows the **Log in** screen.

- **Fastest way in:** tap **Try the demo account**. This signs in as *Alex* (`demo@mimo.app` / `mimo123`). The demo account starts with a few goals, some phone-free history from earlier in the week, a Level 3 Mimo and a Ribbon Bow, so every screen has something to show.
- **Your own account:** tap **Create an account** and enter your name, an email, a password (6+ characters) and a name for your companion. New accounts start from scratch: a Level 1 Mimo, 20 sparks and no goals.

Accounts are **simulated**. They are saved only in this browser or on this device, no email is ever sent ("Forgot password?" just shows a message), and passwords are not securely stored, so never use a real password.

---

## How mimo works

**The idea in one line:** put your phone down and Mimo gets rested; keep your goals and you earn **sparks**; spend the sparks on caring for Mimo.

- **Sparks** are the currency. You earn them with phone-free time (2 per minute), by keeping goals (the reward you chose for each goal) and with a daily +5 gift.
- **Mimo's needs** are **Happiness, Energy and Fullness**, each from 0 to 100%. These names are the same on every screen. They drift down slowly while the app is open, about 1% every 20 seconds, but not during a phone-free session. When one drops below 50%, Mimo asks for help, and its face matches that need: sleepy when tired, sad when hungry or lonely.
- **Growth points** come only from phone-free minutes (2 per minute). Mimo grows through five stages: Seed (0), Bud (60), Sprout (120), Bloom (220) and Blossom (360).
- **Phone-free streak:** the number of days in a row with at least one phone-free session or kept goal. Today only breaks it once the day is over.
- **Interactive tour.** New accounts see a **New here?** card on Home: tap **Start the tour** to learn the three main tasks (**1. Care for Mimo**, **2. Set a goal**, **3. Build a routine**) by actually doing them, like the opening quests of a game. A quest card above the tab bar shows the current step, and the tab or button to tap glows yellow. A step finishes when you do it (for example, feeding Mimo or saving a goal); explanation steps have **Next**. Every step has **Skip step**, **✕ Exit** leaves the tour, and finishing a task shows **Task complete! 🎉** with **Next task →**.
- **Help** (the **?** button on Home and next to Mimo's needs, or **All the details** on Rewards) lists the three tour tasks, which you can start or replay (✓ once done), plus five short essentials about sparks, needs, goals and streaks.

The app has five tabs along the bottom: **Home, Pet, Goals, Progress and Rewards**. Every tab shows its icon and its name, and the current tab is filled in black. Confirmation messages, such as "New goal set" or "Goal deleted", pop up just above the tab bar.

### Home

- The header shows your name, your phone-free streak, your spark balance and the **?** help button. Tap the small bear at the top left to open **Account**.
- The pet card shows what Mimo needs right now in a speech bubble, with one button that takes you to the right place: **Put phone down & rest together** opens a phone-free session, while **Feed Mimo a snack** and **Play the yarn-toss game** open the Pet tab. Below that are Mimo's level, growth points to the next stage, and its Happiness, Energy and Fullness.
- **Phone-free today** tracks today's phone-free minutes against the 60-minute daily goal.
- **Today's Mindful Goals** lists the goals scheduled for today, with check-in buttons. **View All →** opens the Goals tab.

### Phone-free session (the core feature)

Open it from **Rest together** on Home or Pet, from **Start phone-free time** on Rewards, or from **Start a … min session** on a "Rest with Mimo" goal.

1. Choose a length with **− / +** (5-minute steps, 5 to 180 min) or tap a quick pick (5, 10, 15, 30, 45, 60, 90 or 120). When you start from a "Rest with Mimo" goal, the timer is already set to that goal's length and tells you whether the session will count for the goal.
2. The card shows what Mimo will get (sparks, energy, growth points) and **how it's tracked**: the timer runs while mimo stays open, leaving the app counts as a peek, and ending early halves the sparks.
3. Sessions run in **real time**. The **demo account** also has a **Demo speed** switch (off by default) that makes 1 minute pass in 1 second, for class presentations. Accounts you create don't show it.
4. Tap **Put phone down**. Mimo naps while a timer counts down. **← Cancel** (top left) leaves without starting.
5. Leaving the app or switching browser tabs mid-session counts as a **peek**, and each peek costs 5 sparks.
6. **Wake Mimo early** (tap twice to confirm) ends the session. Every minute still counts, but you get half the sparks.
7. The summary shows what you earned, whether Mimo grew a stage, and any "Rest with Mimo" goals the session completed.

### Pet

- See Mimo, its level, growth points to the next stage, and **Mimo's needs**: Happiness, Energy and Fullness, with an overall status (Thriving, Steady or Needs Care). Under each bar is a line saying what raises it.
- **Care for Mimo:**
  - **Rest Together** (free, earns sparks): starts a phone-free session.
  - **Feed Snack** (15 sparks): pick an apple, cookie or rice ball, then tap **Feed … · −15 sparks** to confirm (or **Cancel**). This gives +20 Fullness and +5 Happiness.
  - **Play Mini-Game** (10 sparks): opens the yarn-toss game.
- A care option you can't afford is greyed out with a 🔒, says how many more sparks you need, and can't be tapped.

### Yarn-toss mini-game

- The yarn slides along a line across the top of the board, and the catch ring sits on that same line, right above Mimo. Tap **Catch it!** when the yarn is inside the ring. Each round lasts 15 seconds.
- Before every round, **How to play** explains the steps and the cost (10 sparks, paid when the round ends), along with your balance. **Start** is disabled if you can't afford a round. Leaving mid-round with **← Quit (free)** costs nothing.
- When the round ends, a **Game over** card shows your catches, the 10 sparks spent and how Happiness, Energy and Fullness changed. From there you can **Play again** or go **Back to Mimo**.

### Goals

- **Today / This week so far** shows "*kept* of *scheduled*", plus how many of today's goals are still to check in. The Progress tab uses exactly the same count. A legend explains the week dots: ✓ kept, – not today, faded = not scheduled, bold ring = today.
- **Weekly Flow** is a calendar strip for this week. Tap a day to see the goals planned for it, in time order. Each row has a status label (**✓ Kept**, **– Not today**, **To do** or **No check-in**) and its own **✎ Edit** button. Tapping the row itself doesn't open the editor.
- **+ Create a goal** opens the goal editor.
- Each goal card shows its schedule, time, spark reward, personal treat, "*n* in a row", your reason ("why") and this week's check-ins. Grey and yellow labels are information only. Outlined buttons with a shadow (**✎ Edit**, **Not today**) and black buttons (**I did it ✓**) are the things you can tap.
- **Checking in** (only on days the goal is scheduled):
  - **I did it ✓** gives the goal's sparks plus a happiness boost, and adds 1 to "in a row". **Undo** takes it back.
  - **Not today** costs nothing; "in a row" just starts over. If you change your mind, tap **I did it after all**.
  - "Rest with Mimo" goals don't have an "I did it" button. **Start a … min session** opens the timer at the goal's length, and the goal is checked in automatically when a session at least that long finishes (sessions ended early don't count).
- To delete a goal, tap **✎ Edit** and then **Delete goal** (twice) at the bottom of the editor.

### Creating or editing a goal

The editor opens with a live preview and a reminder that goals are self-reported. Start from a template under **Start from an idea** (for example *No social before bed*, *Phone-free meals*, *Focused study* or *Game-day focus*), or build your own. If you've already typed something, picking a template asks **Replace what you've entered?** first.

1. **Name your goal** (required). If you try to save without a name, the box turns red and the message appears right under it, and the screen scrolls back up to it. If another goal already has the same name, you'll see a warning.
2. **What kind of goal?** *Stay off* (avoid apps for a while), *Limit to* (a daily budget) or *Rest with Mimo* (a phone-free session).
3. **Which apps?** Social media, Video apps, Games or All apps. You can also pick specific apps, such as TikTok or YouTube.
4. **When?** Before bed, After waking, During meals, While studying, Before practice, Before a game, or Any time.
5. **Length**, from 10 minutes to 2 hours.
6. **How often?** Every day, Weekdays, Weekends, or tap individual days (Su Mo Tu We Th Fr Sa).
7. **Your reward:** 10 to 50 sparks per kept day.
8. **▸ More options** (folded away unless the goal already uses them):
   - **What time?** Pick the hour with − / +, the minute (:00, :15, :30 or :45) and AM/PM. The time places the goal on the Weekly Flow.
   - **Treat yourself:** something you promise yourself for each kept day (for example "read a chapter").
   - **Why it matters to you:** Mimo shows this back to you on the goal card.

Mimo gives a tip if a goal looks hard to keep. Tap **Set this goal** (or **Save changes**). **← Cancel** leaves; if you've changed anything it first asks **Discard your changes?**. When editing, **Delete goal** needs a second tap to confirm.

### Progress

- A note on the demo account explains that it comes with a sample week of history, so some milestones are already reached.
- **This week:** a bar chart of phone-free minutes per day (Su to Sa) with the daily goal line, the dates it covers, and what's being measured: minutes from finished phone-free sessions, against the 60-minute daily goal.
- **Your phone use** is clearly labelled **Sample data**: a pretend week of screen time by category (each category in its own colour, with a percentage), top apps and your peak usage time. **Make a goal for this** opens the goal editor already filled in for your biggest habit.
- Tiles for phone-free time all time, sessions, goals kept this week (with the same count as the Goals tab) and your phone-free streak.
- **Mimo's growth**: the five stages from Seed to Blossom, where Mimo is now, and growth points to the next stage.
- **Milestones** such as *First rest together* and *3-day streak*, worked out from your real activity.

### Rewards

- **How to earn sparks** is at the top, with **All the details** (opens Help) and a button to start phone-free time.
- **Daily hello:** claim +5 free sparks once per day.
- **Shop:** buy accessories for Mimo: Ribbon Bow (30), Cozy Scarf (50), Reading Glasses (60), Flower Crown (80) and Party Hat (120).
  - **Buy · 30 sparks** → **Confirm · −30** (shows your balance before and after) → Mimo puts it on right away. An unconfirmed buy resets after a few seconds.
  - An item you can't afford shows **🔒 Need *n* more** on its button and can't be tapped.
  - **Wear** switches to an item you own, and **Take off** removes the one Mimo is wearing.
- **Treats you promised yourself** lists the personal rewards from your goals.

### Account

Open it with the bear avatar at the top left of Home. Here you can see your stats, change your name, email or companion's name, change your password, **Log out**, or **Delete account**. The demo account can't be deleted. You stay signed in between visits until you log out.

---

## Saved data and resetting

- Everything (accounts, goals, sparks and Mimo's state) is saved locally: in the browser's local storage on web, or on the device in Expo Go. Data persists across reloads and is separate for each account.
- Goal check-ins and daily phone-free minutes reset at the start of each week (Sunday).
- **To reset the demo account**, clear the site data for `localhost:8081` (Chrome: DevTools → Application → Storage → **Clear site data**) and reload. On a phone, delete and re-open the project in Expo Go, or log in with a fresh account.

## Limitations

- **No real app blocking or tracking.** mimo can't see or limit your real phone use. Phone-free time is only counted inside the app's session timer, and goal check-ins are self-reported (the goal editor and Help say so).
- **Screen-time numbers are pretend.** The "Your phone use" card shows a hard-coded sample week and is labelled "Sample data".
- **Accounts are simulated.** They're saved only on this browser or device, no emails are sent, and passwords aren't securely stored.
- **No notifications or reminders.** Goals don't alert you at their set time.
- **Data resets weekly.** Check-ins and daily phone-free minutes start over each Sunday. There's no history of previous weeks or monthly view yet.
- **Best viewed at phone size.** On a wide desktop window the layout is centered but not designed for desktop.

## Troubleshooting

- **Port 8081 is already in use:** stop the other Expo server, or accept the prompt to use a different port.
- **The phone can't connect:** make sure both devices are on the same Wi-Fi, or run `npx expo start --tunnel`.
- **Strange errors after pulling new changes:** run `npm install` again, then `npx expo start -c` to clear the cache.

## Project structure

```
frontend/src/
  app/                 Screens (Expo Router, file-based routes)
    index.tsx          Opening / loading screen
    (auth)/            Log in and sign up
    (app)/(tabs)/      Home, Pet, Goals, Progress, Rewards
    (app)/focus.tsx    Phone-free session
    (app)/play.tsx     Yarn-toss mini-game
    (app)/help.tsx     Short "How mimo works": tour tasks and essentials
    (app)/goal-editor.tsx, account.tsx
  components/mimo/     Mimo's illustrations, cards, nav bar, toast, tour quest card, form parts
  state/               Accounts, pet/sparks logic, goals, shop, sample usage data, interactive tour
```

Screenshots of the app are in [`screenshots/`](screenshots/).

The changes made for DP6 in response to the peer heuristic evaluation are listed in [`CHANGELOG-DP6.md`](CHANGELOG-DP6.md).
