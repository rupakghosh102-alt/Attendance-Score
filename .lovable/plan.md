# Daily Attendance Tracker for University Students

## What the student gets
- Sign up / sign in with email and password, so their records are saved and follow them across devices.
- First-time setup: enter the semester name, start date and end date.
- Daily check-in: each day the app opens with a card asking "How was today?" with three choices: Present, Absent, Holiday. Choosing one saves it; it can be changed later that day.
- If past days were missed, the app lists them and asks for each one, so no day is skipped.
- Calendar view of the semester, each day coloured by its status (green present, red absent, grey holiday, empty not marked). Tapping a day lets them correct it.
- Attendance score page: percentage = Present ÷ (Present + Absent) × 100, with holidays left out. Also shows counts of each and a progress ring. Shown live during the semester and as a final summary after the end date.

## Look
Clean, calm academic style: off-white background, deep navy with a warm amber accent, serif headings, large tap-friendly buttons, works well on phones.

## Screens
```text
Sign in -> Semester setup -> Today (daily prompt + missed days)
                              |-> Calendar
                              |-> Score
```

## Technical details
- Lovable Cloud for sign-in and storage.
- Tables: `semesters` (user_id, name, start_date, end_date), `attendance` (user_id, semester_id, date, status enum present/absent/holiday, unique per user+date). RLS scoped to auth.uid(), with grants.
- Score calculation in a small shared function with unit tests (holidays excluded; 0 marked days shows "no data").
- "Pops up every day" means the prompt appears whenever the app is opened on an unmarked day.

## Optional ideas
- Browser push reminder at a chosen time each day.
- Per-subject attendance and a minimum-attendance warning (e.g. 75%).
