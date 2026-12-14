---
sidebar_position: 6
---

# The Candidate Experience

Candidates don't need to create an account or log into Sarge. When you send an assessment, the candidate receives an invitation email with a direct link to their assessment. Clicking that link is all they need to do to get started — there's no sign-up, no password, nothing to install.

## Opening the assessment

When a candidate clicks their link for the first time, Sarge records the moment they opened it. This is what moves the assessment out of the "not started" state behind the scenes and kicks off the clock that the system uses to check for timeouts. If the candidate opens the link after the deadline has already passed, or after the assessment has already been opened or submitted, nothing is re-recorded — the link just takes them to the current state of their assessment.

Candidates land on an introduction screen that lists all of the tasks (questions) in their assessment, in order. For each task they can see the prompt or description, example/public test cases, and which programming languages are supported, each with starter code to get them going.

## Starting the assessment

The candidate has to explicitly choose to start — for example, with a "Start Assessment" button. Only at that point does the assessment move from "Not Started" into "In Progress." Browsing the intro screen alone doesn't start the clock on its own; starting the assessment is a deliberate action.

## Working through tasks

Once started, candidates work through tasks one at a time, in the order they appear in the assessment. The experience is similar to a lightweight online code editor (an IDE-like view): a panel with the task's prompt and test cases alongside an editor where the candidate writes their solution in their chosen language.

The first time a candidate opens a given task, Sarge creates a record of that attempt (or picks back up an existing in-progress attempt if they've already started that task and navigated away). As they write code, candidates can run it against the task's public test cases to check their work before submitting — this gives them immediate feedback without using up their one official submission.

When they're satisfied, the candidate submits that task. Submitting records their final code and the language they used, and runs it against the full set of test cases for that task — both the public ones they could already see and additional private ones — to determine whether it passes.

## Submitting the assessment

After working through the tasks, the candidate submits the entire assessment. This is only possible while the assessment is "In Progress" — once it's submitted, timed out, or expired, it can't be submitted again. On submission, Sarge records the submission time and the assessment's status changes to "Submitted."

## Time limits

Every assessment has an overall time budget, calculated as the sum of the estimated times for each of its tasks, plus a hard deadline (a specific date/time by which it must be completed).

- **Running out of time while working:** if a candidate has started the assessment but doesn't submit before their time budget runs out, Sarge automatically marks them as **Timed Out** (after a short grace period, to avoid penalizing candidates who are just about to finish).
- **Missing the deadline entirely:** if the overall deadline passes without the assessment being submitted, it is marked as **Expired**.

Either way, candidates can no longer submit work once their assessment has moved past "In Progress."

## A note on integrity

While a candidate works through their assessment, Sarge keeps a log of certain activity for integrity purposes — things like navigating between tasks, disconnecting from the network, copy/paste actions, and leaving the browser tab. This happens automatically in the background and doesn't interrupt the candidate's experience. For more detail on what's tracked and why, see [Activity and Integrity](/user-guide/activity-and-integrity).
