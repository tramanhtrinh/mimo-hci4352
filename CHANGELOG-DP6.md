# DP6 change log: mimo (Team 16)

This log lists every change made for DP6 in response to the DP5 peer heuristic evaluations (13 evaluators), plus other usability and polish fixes. Each item gives the problem, the heuristic it violates, who reported it, what we changed and where.

**Heuristics:** H1 Visibility of system status · H2 Match between system and the real world · H3 User control and freedom · H4 Consistency and standards · H5 Error prevention · H6 Recognition rather than recall · H7 Flexibility and efficiency of use · H8 Aesthetic and minimalist design · H9 Help users recognize, diagnose and recover from errors · H10 Help and documentation

**Evaluators** (first name and last initial): Jorge A., Aalvee A., Yujie D., Aryan K., Aproteem M., Muhamed M., Irene N., Mourede O., Bhavya R., Violet R., Ash T., Alexa V., Wesley W.

**Summary**

| | Count |
|---|---|
| Problems logged (reports of the same problem by several evaluators merged into one row) | 61 |
| Fixed (section A) | 49 |
| Partly fixed: part changed, the rest justified (section B) | 5 |
| Not fixed, with justification (section C) | 7 |

A few problems were reported under different heuristics. They have one row per heuristic, and each row points to the other (for example A15 and A30).

All file paths are under `frontend/src/`.

---

## A. Fixed heuristic violations

### H6: Recognition rather than recall

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A1 | **Bottom navigation showed a label only on the active tab**, so users had to remember what the other icons meant. This was the most-reported issue. (Yujie D. 2, Aryan K. Med, Irene N. 2, Mourede O. 2, Violet R. 3, Alexa V. 2, Wesley W. Med) | Every tab now shows its icon **and** its name; the current tab is filled in black. | `components/mimo/nav-bar.tsx` |
| A2 | **"T" labelled both Tuesday and Thursday** (and "S" both Saturday and Sunday) on the progress chart. (Aalvee A. Low) | Two-letter day labels **Su Mo Tu We Th Fr Sa** everywhere: progress chart, goal-card week dots and the goal editor's day picker. | `state/goals.ts` |
| A3 | **The links between sparks, growth, happiness, energy and level weren't explained.** (Alexa V. 2) | The interactive tour (A50) shows how caring, goals and progress connect by doing them, and Help sums up the loop in one line ("Put your phone down → Mimo rests, you earn 2 sparks a minute, and Mimo grows"). Growth now says "growth points" and "2 points per phone-free minute" wherever it appears, and each of Mimo's needs has a one-line "what raises it" note. | `state/tutorial.tsx`, `app/(app)/help.tsx`, `app/(app)/(tabs)/pet.tsx`, `home.tsx` |

### H1: Visibility of system status

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A4 | **The weekly goal count left today's pending goals out**: "1 / 1 kept" while another goal was still waiting. (Aalvee A. Med) | One shared function, `goalTally()`, counts check-ins. Goals now shows **Today: 1 of 2 kept · 1 still to check in** and **This week so far: X of Y kept**, with today's open goals counted as scheduled. | `state/goals.ts`, `app/(app)/(tabs)/goals.tsx` |
| A5 | **No clear mini-game result**: just "Cute try!" and a score, with no "game over" or rewards. (Irene N. 2, Mourede O. 2) | A **Game over** card shows the number of catches, a verdict, **−10 sparks** and the exact Happiness, Energy and Fullness changes, with **Play again** and **Back to Mimo**. | `app/(app)/play.tsx`, `state/pet.tsx` (`miniGameEffect`) |
| A6 | **The streak was a hard-coded "3-day streak"** that contradicted the chart and wasn't explained. (Mourede O. 3, Violet R. 3) | The streak is now **calculated** from real data: days in a row with phone-free time or a kept goal. It's labelled "phone-free streak" everywhere and defined in Help. The hard-coded value was removed from saved state, and old saves are migrated. | `state/pet.tsx` (`phoneFreeStreak`), `home.tsx`, `progress.tsx`, `account.tsx`, `help.tsx` |
| A7 | **"23 to Bloom" had no unit**, and it wasn't clear what a 0% need means. (Violet R. 3) | Now reads "**45 growth points** to Bloom · 2 points per phone-free minute". Each need's bar has a line saying what raises it. | `home.tsx`, `pet.tsx`, `focus.tsx`, `progress.tsx` |
| A8 | **Users couldn't see how happiness and energy affect Mimo.** (Jorge A. 2) | A "what raises it" line under each bar on the Pet tab, a **?** button that opens Help, and Mimo's face now follows the need it's talking about (see A21). | `pet.tsx`, `state/pet.tsx` (`STAT_HELP`) |
| A9 | **No confirmation after actions** such as creating a goal. (Muhamed M. Low, Aryan K. Low) | A **toast** above the tab bar confirms actions on every tab ("New goal set. Mimo believes in you!", "Goal deleted.", "Ribbon Bow unlocked!"). Before, these messages sat at the bottom of long pages, out of sight. | `components/mimo/toast.tsx`, `nav-bar.tsx` |
| A10 | **Hard to tell what is and isn't a button.** (Ash T. 2; also Wesley W. H8 Med) | One visual rule: **information = flat, borderless grey or yellow label; buttons = outlined with a hard shadow, or solid black.** This applies to goal-card tags, care-card badges, the Weekly Flow status and Game over chips. The "3-day streak" tag, which used to be black like the "I did it" button, is now a grey "3 in a row" label. | `goal-card.tsx`, `pet.tsx`, `weekly-flow.tsx`, `play.tsx` |
| A11 | **It wasn't explained how phone-free sessions are detected.** (Alexa V. 2) | The session setup card says: *"How it's tracked: the timer runs while mimo stays open. Leaving the app counts as a peek (−5 sparks), and ending early gives half sparks."* | `app/(app)/focus.tsx` |
| A12 | **The Weekly Flow checkmark wasn't explained.** (Alexa V. 2) | Status is now shown in words: **✓ Kept**, **– Not today**, **To do** or **No check-in**. A legend for the goal-card week dots sits in the summary card. | `weekly-flow.tsx`, `goals.tsx` |
| A13 | **Progress numbers lacked context**: phone-free time vs. screen time wasn't distinguished. (Alexa V. 2) | The chart shows its dates and says what it measures ("minutes from phone-free sessions finished in mimo, against your 60-minute daily goal. Resets each Sunday"). The screen-time card is labelled as sample data (A16). | `progress.tsx` |

### H2: Match between system and the real world

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A14 | **The "Hunger" bar went *up* after feeding.** (Aalvee A. Low) | Renamed to **Fullness** (Full / Peckish / Hungry), so more food means a fuller bar. | `state/pet.tsx` (`STAT_LABELS`) |
| A15 | **The mini-game ring was off the yarn's path and looked like part of Mimo.** (Jorge A. 1; see also A30 and A41) | Redesigned. The yarn slides on a visible rail, the ring sits **on that rail**, and Mimo waits below the ring with an ↑ arrow, so Mimo is the one catching. Positions are computed from the board's measured width, so they line up on any screen. | `app/(app)/play.tsx` |
| A16 | **Sample phone-use data looked like the user's real statistics.** (Aproteem M. 3) | A dashed **"Sample data · mimo can't read your real screen time yet, so this card shows an example week."** label on the card. | `progress.tsx` |
| A17 | **Goal setup implied that mimo tracks or blocks apps.** (Aproteem M. 2) | A "Goals are self-reported. mimo can't see or block other apps" note in the goal editor (where the misunderstanding happens) and in Help. | `goal-editor.tsx`, `help.tsx` |
| A18 | **Demo speed (1 min = 1 sec) confused regular users.** (Alexa V. 2; also Aproteem M. H5 2) | Sessions now run in **real time by default**, and the Demo speed switch only appears on the **demo account**, labelled "Demo account only". | `focus.tsx` |
| A19 | **The header "3-day phone…" was cut off.** (Wesley W. Med) | Shortened to "*n*-day phone-free streak" (or "Start a streak with Mimo today") and allowed to wrap, so it's never cut off. | `home.tsx` |
| A20 | **Some labels were abstract** ("Play together", "Care Rituals"). (Aryan K. Low) | The buttons now say what they do: **Put phone down & rest together**, **Feed Mimo a snack**, **Play the yarn-toss game**. "Care Rituals" became **Care for Mimo**, and the rest card says "Phone-free session: …". | `state/pet.tsx`, `pet.tsx` |
| A21 | **Mimo's face didn't match its need**: it asked for a snack while looking sleepy. (Yujie D. 1) | The face now follows the same lowest need as the speech bubble: sleepy only when energy is lowest, sad when hungry or lonely. | `state/pet.tsx` (`bearMood`) |

### H3: User control and freedom

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A22 | **Feeding spent sparks immediately**, with no confirm or undo. (Aryan K. Med, Mourede O. 2, Yujie D. H5 2 and H3 2) | Tapping a snack now only **selects** it. **Feed Cookie · −15 sparks** confirms, and **Cancel** closes the panel. Evaluators suggested a confirm *or* an Undo; we chose the confirm only, because it stops the mistake before any sparks are spent, and adding an Undo as well would be a redundant second step. | `pet.tsx` |
| A23 | **No way to choose a custom session length.** (Jorge A. 2) | A − / + stepper (5 to 180 min in 5-minute steps) plus quick picks. | `focus.tsx` |
| A24 | **Couldn't leave the goal setup page.** (Aproteem M. 5) | We checked that **Cancel** works (it asks "Discard your changes?" when something changed) and made it more visible: **← Cancel** is now an outlined button at the top left. | `goal-editor.tsx` |
| A25 | **Hard to go back or fix goals.** (Muhamed M. Low) | Clearly marked **✎ Edit** buttons on every goal card **and** every Weekly Flow row, and **← Back** / **← Cancel** buttons on every modal screen (Help, Play, Focus, Editor). | `goal-card.tsx`, `weekly-flow.tsx`, `play.tsx`, `help.tsx` |

### H4: Consistency and standards

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A26 | **"Happiness" on Home but "Mood" on the Pet tab.** (Aalvee A. Low) | One `STAT_LABELS` constant (**Happiness, Energy, Fullness**) is used on Home, Pet, the session summary, Game over and Help. Home now shows all three needs, not two. | `state/pet.tsx`, `home.tsx`, `pet.tsx`, `focus.tsx`, `play.tsx` |
| A27 | **The arrow button and the main button on the Home pet card went to the same place.** (Aryan K. Low, Wesley W. Low; Violet R. noted it was unlabelled) | The redundant arrow button was removed. | `home.tsx` |
| A28 | **"Rest with Mimo" goals could be 45 to 120 min, but the timer only offered 5, 15 or 30**, and it opened at 15 regardless. (Aproteem M. 3) | The timer offers every goal length (5 to 120 quick picks, up to 180 custom). Starting from a goal card **preselects that goal's length** and says whether the session will count for it. | `focus.tsx`, `goal-card.tsx` |
| A29 | **Goal statistics differed**: "1/2 kept" on Goals vs "1/1" on Progress. (Irene N. 3) | Both tabs use the same `goalTally()` and the same "X of Y kept" wording. Progress adds "(*n* still open today)". | `goals.tsx`, `progress.tsx`, `state/goals.ts` |
| A30 | **The mini-game ball and ring were misaligned.** (Violet R. 3) | See A15. | `play.tsx` |
| A32 | **Duplicate goals couldn't be told apart.** (Alexa V. 2) | The editor warns when another goal already has the same name and suggests editing that one instead. | `goal-editor.tsx` |

### H5: Error prevention

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A33 | **Picking a template overwrote a custom name and reward without asking.** (Aalvee A. Med) | If you've typed your own goal, picking a template asks **"Replace what you've entered with '…'?"** with **Keep mine** and **Replace**. | `goal-editor.tsx` |
| A34 | **Tapping a Weekly Flow item opened the editor**, which led to accidental edits. (Aalvee A. Med) | Rows are read-only now, with their own **✎ Edit** button. They're also flat paper rows rather than outlined cards, so they don't look like big buttons. | `weekly-flow.tsx` |
| A35 | **The mini-game opened with too few sparks, and the cost was only checked after playing.** Buy buttons also looked active when unaffordable. (Mourede O. 2, Irene N. 2) | Unaffordable care cards are greyed out with a 🔒 and "Needs *n* more sparks", and can't be tapped. The game checks your balance **before** the round, and **Start** is disabled if you're short. Unaffordable shop items show **🔒 Need *n* more** on a disabled button. | `pet.tsx`, `play.tsx`, `rewards.tsx` |
| A36 | **Accidental purchases** (same pattern as A22). | Buying takes two taps: **Buy · 30 sparks** → **Confirm · −30**, with the balance shown before and after. An unconfirmed buy resets after 4 seconds. | `rewards.tsx` |

### H7: Flexibility and efficiency of use

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A37 | **Setting a goal time meant many taps in 30-minute steps**, and times like 7:15 or 10:45 weren't possible. (Jorge A. 2, Aalvee A. Med, Aproteem M. 2, Irene N. 2) | A new picker: hour − / + (with quick stepping kept, as Aproteem suggested), minute chips **:00 :15 :30 :45** and **AM / PM**. Any quarter-hour takes three taps or fewer. | `goal-editor.tsx` (`TimePicker`) |
| A38 | **Mimo's needs rows looked like buttons but did nothing.** (Bhavya R. 3) | Of the two suggested fixes, we chose "don't look clickable". The rows lost their border and box and are now plain information with a help line. The **?** opens Help, and the care cards right below are the real actions. | `pet.tsx` |

### H8: Aesthetic and minimalist design

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A40 | **The goal form was too long and overwhelming.** (Jorge A. 2, Irene N. 2, Mourede O. 2) | Optional fields (time, treat, why) are folded under **▸ More options** for new goals, and open automatically when editing a goal that uses them. | `goal-editor.tsx` |
| A41 | **The yarn game overlapped Mimo.** (Bhavya R. 3) | The ring and yarn sit above Mimo's head with clear space between them (see A15). | `play.tsx` |
| A43 | **The highlight didn't cover a wrapped goal title.** (Wesley W. Low) | The highlight is drawn behind the text itself, so it follows every line. | `goal-card.tsx` |
| A44 | **The session's "not now" close button was at the top right, unlike other screens.** (Wesley W. Low) | It's now **← Cancel** at the top left, styled like the other screens' back buttons. | `focus.tsx` |
| A45 | **The screen-time bars for each category looked identical.** (Wesley W. Low) | Each category has its own colour and shows a percentage. | `progress.tsx` |
| A46 | **The "I did it" button looked like the black streak tag.** (Wesley W. Med) | See A10. Tags are flat grey or yellow, and buttons are outlined with a shadow or solid black. | `goal-card.tsx` |

### H9: Help users recognize, diagnose and recover from errors

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A48 | **The "not enough sparks" message appeared far from the Buy button.** (Jorge A. 1) | The reason is shown **on the button itself** ("🔒 Need 30 more"), as Jorge suggested. | `rewards.tsx` |
| A49 | **Name validation appeared at the bottom of the form**, while the name field is at the top. (Irene N. 2, Mourede O. 3) | Save is always tappable. With no name, the **name box turns red**, "⚠ Give your goal a name so you can save it." appears **right under it**, and the form **scrolls up** to it. A missing-days error appears under the day picker. | `goal-editor.tsx` |

### H10: Help and documentation

| # | Problem (reported by, severity) | Fix | Files |
|---|---|---|---|
| A50 | **There was no help or guide.** The app introduces sparks, needs, rituals, growth and streaks without explanation. (Aryan K. Low, Muhamed M. High, Bhavya R. 2; Jorge A.) | An **interactive tour**, like the opening quests of a game. Users complete the app's three tasks for real on the real screens: **1. Care for Mimo**, **2. Set a goal** and **3. Build a routine**. A quest card above the tab bar (or under the editor's top bar) shows the task, progress dots and the current instruction. The tab or button to tap glows yellow, and each step finishes when the user actually does it (opens the Pet tab, feeds Mimo, names a goal, saves it, taps a day, checks in…). Explanation steps have **Next**, every step has **Skip step**, the tour can be left with **✕ Exit**, and finishing a task shows **Task complete! 🎉** with **Next task →**. If the user leaves the screen a step needs, the tour steps back to the instruction that leads there. The **How mimo works** Help screen is now short: the three tasks (start, or replay with a ✓ once done) and five essential points, instead of the earlier 8-section page. We chose learning by doing over reading because users remember steps they've performed, and it never sends them away from the screen they're learning. | `state/tutorial.tsx`, `components/mimo/tutorial-coach.tsx`, `app/(app)/help.tsx`, `nav-bar.tsx`, `_layout.tsx`, plus tour hooks in `pet.tsx`, `goals.tsx`, `goal-editor.tsx`, `goal-card.tsx`, `weekly-flow.tsx` |
| A51 | **There was no guidance on first login.** (Muhamed M. High, Bhavya R.) | A **New here?** card on Home invites new accounts to **Start the tour** (A50). It stays until the user starts the tour or taps **Not now**, and is remembered per account. The tour can be replayed any time from **?** → Help. | `home.tsx` |
| A52 | **"How to earn sparks" was hidden at the bottom of Rewards.** (Jorge A. 2) | Moved to the **top** of Rewards, with an **All the details** link to Help. | `rewards.tsx` |
| A53 | **No instructions or example before the first game.** (Mourede O. 2) | A **How to play** card (3 steps, the cost and your balance) appears before every round, with the board already showing the yarn, ring and Mimo. | `play.tsx` |

---

## B. Partly fixed (part changed, the rest justified)

| # | Problem (reported by, severity) | What we changed | Why we didn't go further |
|---|---|---|---|
| B1 | **Screens feel crowded, with too much information.** (Aryan K. Med, Muhamed M. Med, Ash T. 3, Yujie D. 2, Aalvee A.) | We removed the duplicate arrow button (A27). The goal form's optional fields are folded away (A40), the week-dot legend is shown once instead of on every card, and messages moved from the page bottom into a toast (A9). | Each tab still groups a few related cards. Mimo's needs, today's goals and phone-free progress belong together, because seeing Mimo react to your phone use is the core of the concept. Splitting them into sub-menus (Ash T.) would hide that feedback loop. |
| B2 | **Many parts use similar colours / yellow is used inconsistently.** (Yujie D. 2, Muhamed M. Low) | Colour now has one meaning each. **Yellow** = sparks and things earned or kept. **Blush pink** = Mimo's needs. **Red** = errors and destructive actions. **Black or outlined with a shadow** = buttons. Category bars each have their own colour. | We kept the small palette on purpose (see C1). The goal was consistent use of colour, not more colours. |
| B3 | **No previous-week history.** (Aproteem M. 2) | The Progress chart now shows the dates it covers and that it resets each Sunday. | The weekly reset is a deliberate "fresh start" design choice for a habit app. Storing and browsing past weeks would need a new data model, so it's listed as future work in the README's Limitations section. |
| B4 | **Streak definition.** Mourede O. suggested counting only days that reach the daily goal. | The streak is now calculated from real data, explained in Help and labelled consistently (A6). | We count any day with phone-free time **or** a kept goal. An all-or-nothing 60-minute rule would reset most beginners' streaks to 0 and push them toward the guilt the app tries to avoid. The daily-goal target still has its own progress bar on Home and its own milestone ("Daily goal reached"). |
| B5 | **Dotted progress bars were hard to read, and some text was too small.** (Violet R. 2) | The **minimum text size went from 12–13 px to 14 px** across the app, and all-caps letter-spaced labels became sentence case. Each bar has an ink edge marking exactly where it stops, and the percentage is printed next to it. | We kept the hatched, pen-sketch bars (see C5). |

## C. Not fixed, with justification

| # | Problem (reported by, severity) | Justification |
|---|---|---|
| C1 | **The colour palette looks too sweet or childlike.** (Yujie D. 3) | The interface is already mostly neutral: ink on off-white paper, with only two soft accents used as backgrounds behind ink text. Another evaluator praised "the neutral colors" (Ash T.). The friendly bear and hand-drawn style are central to the concept, which is a gentle, non-judgemental companion for reducing phone use. We kept the style but made colour use more consistent (B2). |
| C2 | **Monthly or yearly calendar views.** (Bhavya R. 2) | The app is built around one week (weekly goals, weekly reset). A monthly or yearly view would mostly show empty or reset data and add clutter, which peers already flagged (B1). We consider it future work, along with B3. |
| C3 | **You have to log in each time.** (Muhamed M. Med) | Sessions already persist: the login is saved in local storage and restored on reload. You only see the login screen again after **Log out**, in a private or incognito window, or after site data is cleared. The README now says "You stay signed in between visits until you log out." |
| C4 | **Milestones were already completed in the demo.** (Bhavya R. 3) | Milestones are calculated from activity, not pre-filled. The **demo account** is seeded with a week of sample history so every screen has content during presentations, and new accounts start from zero. We added a note on Progress that says exactly this. |
| C5 | **Progress bars looked inconsistent or hard to read**: the hatched fill seemed to break off and differed between bars. (Violet R. 1, 1 and 2) | The bold diagonal hatching and soft pastel fills are a deliberate part of mimo's hand-drawn look and give the app much of its personality. We tried solid, stronger-coloured fills during DP6 but went back to the original style because it lost that character. Readability is covered without changing the style: every bar has an ink edge at its exact level, an exact percentage beside it, and a word description ("Energy: Sleepy"). |
| C6 | **Delete was only available inside the editor.** (Bhavya R. 1, H7) | We tried a "Delete goal" link on every goal card and decided against it. It added another control to every card on a screen peers already found crowded (B1), and it put a destructive action right next to the everyday check-in buttons. Deleting is rare compared with checking in, so it stays one tap away in **✎ Edit**, at the bottom of the editor, behind a second confirming tap. |
| C7 | **Mimo's growth section is repeated on Home, Pet and Progress.** (Bhavya R. 2, H8) | We kept the growth path on Progress. Home and Pet show only a compact bar for the *current* level, while Progress is the reflection screen and the only place that shows the whole Seed → Blossom journey and where you are on it. Removing it would take long-term progress off the progress screen. Its wording now matches the rest of the app ("growth points"). |

---

## D. Other usability and polish changes (not raised by evaluators)

| # | Change | Heuristic | Files |
|---|---|---|---|
| D1 | Leaving the mini-game mid-round is labelled **← Quit (free)** and costs nothing. The round is charged once, when it ends. | H3, H1 | `play.tsx` |
| D2 | The session setup screen scrolls, so it fits small phones now that it has more controls. | H8 | `focus.tsx` |
| D3 | Accessibility: button roles, disabled states, radio and expanded states, live regions for the toast, timer and errors, and `aria-invalid` on the name field. | — | multiple |
| D4 | The Pet tab's vitals card was renamed from "Vital Harmony" to **Mimo's needs** (plain language). | H2 | `pet.tsx` |
| D5 | The Delete button in the goal editor is outlined, turns red when armed, and says "Tap again to delete this goal for good". | H5 | `goal-editor.tsx` |
| D6 | The game board, ball and ring positions are responsive instead of hard-coded pixel offsets. | H4 | `play.tsx` |
| D7 | The Progress "goals kept" tile and the Account "day streak" stat use the same labels as the rest of the app. | H4 | `progress.tsx`, `account.tsx` |

## E. Verification

- `npx tsc --noEmit` (in `frontend/`) passes with no errors.
- `npx expo export --platform web` builds successfully.
- Every changed screen was checked in a 390 × 844 browser viewport using the demo account:
  - Home (help button and New-here card)
  - Pet (needs with help text, disabled care states, snack confirm)
  - Mini-game (How to play, aligned ring, Game over)
  - Focus (stepper, quick picks, How it's tracked, ← Cancel)
  - Goals (shared tally, read-only Weekly Flow with Edit)
  - Goal editor (inline red name error, More options, time picker)
  - Progress (Sample data label, coloured bars, date range)
  - Rewards (How to earn at the top, locked and confirm Buy)
  - Help (short version) and the interactive tour, played through all three tasks: Pet tab → feed → Goals → create and save a goal → Weekly Flow → check in → Progress
