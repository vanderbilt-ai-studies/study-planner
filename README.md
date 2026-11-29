# Study Planner That Actually Gets Used

> **Status:** Proposal (draft). Key decisions, the specification, and results will be linked here as the project develops.

## The ambition

**What it makes possible:** A student types in their assignments, or just dumps everything on their mind, and gets back a realistic weekly plan. Each assignment has an estimated time, and that time is placed into specific work blocks on their calendar before the due date. The planner then makes doing the work feel rewarding with check-offs, streaks, and visible progress.

**For whom:** College students who juggle several classes, clubs, and jobs and who know *what* is due but not *when* they will actually do it.

**Why it matters:** Most planners only list deadlines. They leave the hardest part to the student: estimating how long things take and finding time to do them. That is where procrastination starts. A due date three days away feels like plenty of time until you notice the essay takes five hours and you only have two free evenings.

**What makes it a stretch:**
- Turning a messy brain dump ("bio lab due thurs, email prof, study for chem quiz??") into clean tasks with due dates and time estimates.
- Making time estimates realistic, because people usually underestimate how long work takes (the *planning fallacy*).
- Scheduling blocks that fit around existing commitments, don't overlap, and finish before each deadline.
- Using motivation psychology (small wins, streaks, progress feedback) in a way that helps follow-through instead of just looking nice.

## The opportunity

**What AI enables:** A language model can read unstructured text such as a brain dump or a syllabus and pull out tasks, dates, and reasonable time estimates. Before that was possible, a planner needed a student to fill in a form for every task, and most people quit doing that after a week. AI coding agents also make it realistic for me to build a working app in the time available.

**What expertise I bring:** I study Human and Organizational Development (HOD), which focuses on how people make decisions and why they act or don't act. I have done research on motivation and decision making at UCLA, have a background in behavioral economics, and took psychology in high school. That background shapes the design choices:
- **Planning fallacy:** people underestimate how long tasks take, so the planner makes time estimates explicit and later compares them with actual time.
- **Present bias:** a deadline next week feels less urgent than something fun now, so the planner turns distant deadlines into small blocks scheduled for today.
- **Implementation intentions:** a specific plan ("Tuesday 3–4pm, bio lab intro") makes follow-through more likely than a vague intention ("do bio lab"), and scheduled blocks are exactly that.
- **Small wins and streaks:** frequent, visible progress keeps motivation up. Part of the project is checking that these features encourage real work and not just ticking boxes.

I am also the target user: a college student juggling several courses and deadlines.

## Planned core vs. stretch goals

**Useful core (must work):**
1. Add assignments with a due date and an estimated time.
2. Automatically create work blocks in free time before each due date.
3. Check off blocks/tasks, with a streak and progress display.

**Stretch goals (attempted, reported honestly whether they work or not):**
- Brain-dump box that the AI turns into tasks with estimates.
- AI time estimates that adjust based on how long past tasks actually took.
- Import from or export to Google Calendar.

## How it will be evaluated (preview)

- **Baseline:** a plain to-do list or paper planner, i.e. how students plan today.
- **Checks:** whether every task is scheduled before its deadline with no overlapping blocks (checked by code); whether AI-extracted tasks match what a person would pull from the same brain dump; how close time estimates are to actual time spent.
- Details will go in `SPEC.md`.

## Team

Solo project: all decisions, direction of AI agents, and evaluation are mine.

## AI use

This project uses AI (Claude / Claude Code) to help draft documents and write code. A full AI use note, a data notice, and source credits will be added as the work proceeds.
