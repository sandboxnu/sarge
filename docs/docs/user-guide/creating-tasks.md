---
sidebar_position: 3
---

# Creating Tasks

A Task is a reusable coding question. Once you create one, it can be added to multiple assessments, so you don't need to rewrite the same question for every role you're hiring for. (Internally, this reusable question is stored as a `TaskTemplate` — the term "Task" in your account refers to this authored question, while a candidate's individual attempt at it during a live assessment is a separate, internal concept.)

You can find and manage your organization's Tasks from the Tasks page, and edit an individual Task from its edit screen.

## Basic details

When authoring a Task, you'll fill in:

- **Title** — a short, descriptive name for the question (e.g. "Reverse a Linked List"). This is what you and your team see when browsing and searching your task library.
- **Description** — the full question prompt, written with a rich-text editor. Use this to describe the problem, give examples, specify constraints, and format code snippets, so candidates have everything they need to attempt the question.
- **Estimated time** — how long you expect a candidate to spend on this question. This helps candidates pace themselves when the task is part of a timed assessment.
- **Timeout** — the maximum time allowed for the candidate's code to run when it's executed against test cases. This protects against infinite loops or runaway programs.

## Public vs. private test cases

Every Task is backed by test cases that are used to check a candidate's solution. There are two kinds:

- **Public test cases** are visible to the candidate while they work. Use these to show the candidate example input/output pairs so they can understand and sanity-check their approach.
- **Private test cases** are hidden from the candidate. These are run behind the scenes to grade the submission and determine a pass/fail result, so candidates can't simply hard-code the visible examples.

Both public and private test cases are entered as structured data (input values and expected output), not free-form text, so they can be run automatically against candidate submissions.

## Supported languages

A Task can support one or more of the following programming languages:

- Python
- JavaScript
- TypeScript
- C
- C++
- Ruby

For each language you choose to support, you provide:

- A **reference solution** — a correct, working implementation used to verify that the test cases are set up correctly.
- **Starter/stub code** — the boilerplate a candidate sees when they open the question in that language, giving them a starting point (function signatures, imports, etc.) without solving the problem for them.

Candidates will only be able to choose from the languages you've configured a solution and starter code for.

## Tagging tasks

You can add tags to a Task to help organize and filter your task library — for example, by topic (arrays, SQL, system design) or difficulty. Tags are shared across your organization, so your whole team can use a consistent set when building out assessments.

## Using a Task in an Assessment

Creating a Task on its own doesn't send it to any candidates — it just adds it to your library. To actually use a Task, add it to an assessment. See [Creating Assessments](/user-guide/creating-assessments) for how to assemble Tasks into a full candidate assessment.
