---
sidebar_position: 10
---

# Activity & Integrity

While a candidate works through an assessment, Sarge quietly logs their activity in the background. This isn't meant to block or interrupt candidates — it exists to give reviewers useful context and signals they can use when evaluating a submission, the same way you might notice something odd during an in-person interview.

## What gets logged

Sarge records several kinds of events during a task attempt:

- **Task start/end** — marks when the candidate started and finished (or submitted) the task, giving you the overall timeline to work with.
- **Code content snapshots** — periodic captures of what the candidate's code editor looked like, so you can see how their solution evolved over time.
- **Disconnects** — the candidate's connection dropped during the task, which can explain gaps or pauses in their activity.
- **Copy/paste** — the candidate copied or pasted content within the window, which may be worth a closer look depending on what was pasted.
- **Highlight attempts** — the candidate tried to select or highlight the question description, which can be a signal of attempting to copy the prompt elsewhere.
- **Window unfocus** — the candidate's browser tab or window lost focus (for example, switching tabs or alt-tabbing), which may indicate they looked something up elsewhere.

## How reviewers see this

When reviewing a submission, you'll see an activity timeline (a "scrubber") running along the bottom of the code view. It shows the full duration of the candidate's attempt, with markers placed along the timeline for each logged event. Clicking a marker selects that event, shows what kind of event it was and when it happened, and lets you preview the candidate's code exactly as it looked at that point in time — so you can scrub through the attempt and see how the solution was built up, and spot where any flagged events occurred.

## A signal, not a verdict

None of this is used to automatically flag, score, or reject a candidate. It's simply information reviewers can see alongside the rest of a submission. What an event means — and whether it matters — is left to your judgment as a reviewer, using the full context of the candidate's work.
