---
sidebar_position: 1
---

# Terminology

Sarge has its own vocabulary for the people, records, and content involved in running a hiring pipeline — this page defines the core terms you'll see throughout the app.

### Organization

The account that owns everything in Sarge for your company or team. Positions, candidates, task templates, assessment templates, and the people who work in Sarge are all scoped to a single organization. If you're part of a hiring team using Sarge, you're working inside your organization's space.

### Position

A job or role that your organization is hiring for, such as "Software Engineer Intern." A position is what candidates apply to, and it collects all of the applications that come in for that role.

### Candidate

An external applicant — someone applying for a position. Candidates don't log in to Sarge or have accounts; they're the people on the other side of the hiring process, identified by things like name, email, and resume.

### Application

A candidate's application to one specific position. This is the central record in Sarge for tracking a candidate through the hiring process: it's where the assessment status and hiring decision both live, and everything else (the candidate's assessment, tasks, and reviews) hangs off of it.

### Task Template

A reusable coding question that can be reused across assessments. A task template holds the question's description, its test cases (public and private), the programming languages it supports along with solution and starter ("stub") code for each, and an estimated time to complete it.

### Assessment Template

A reusable, ordered set of task templates — essentially a question set that can be assigned to a position. When a position needs to send out an assessment, it does so based on one of these templates.

### Task

A candidate's actual attempt at a single task template. A task is created the moment a candidate opens that question, and it's updated as they write code and eventually submit a solution.

### Assessment

The actual assessment instance assigned to one candidate's application. It's generated from an assessment template and is made up of the individual tasks the candidate works through.

### Review

A reviewer's qualitative evaluation of a candidate's task — a rating plus any written comments, left by a member of your team after the candidate has submitted their work.

### Performance Rating

The qualitative scale reviewers use to grade a candidate's task. There are no numeric scores — instead, reviewers choose one of: **Exceeds Expectations**, **Meets Expectations**, **Below Expectations**, or **Needs Development**.

### Decision Status

The hiring decision on an application. Every application has one of three decision statuses:

- **Pending** — no decision has been made yet (the default)
- **Accepted** — the candidate passed and is moving forward
- **Rejected** — the candidate did not meet requirements

### Assessment Status

The lifecycle state of an assessment on an application, tracking where the candidate is in the process:

- **Not Assigned** — the application exists, but no assessment has been assigned yet
- **Not Sent** — an assessment has been created, but the link hasn't been sent to the candidate yet
- **Not Started** — the link was sent, but the candidate hasn't opened it yet
- **In Progress** — the candidate has started the assessment but hasn't submitted
- **Timed Out** — the candidate started but the time ran out before they submitted
- **Submitted** — the candidate completed and submitted the assessment
- **Expired** — the deadline passed without a submission
- **Graded** — a reviewer has graded the submitted assessment

### Snapshot

An activity and integrity log entry captured while a candidate is working on a task — for example, when they start or end the task, change their code, lose network connection, copy/paste, or switch windows. Snapshots are covered in detail on the [Activity & Integrity](/user-guide/activity-and-integrity) page.

### Live Assessment

Not a distinct record in Sarge, but a dashboard concept: a view of a position's in-flight candidate pipeline, showing who hasn't started, who's in progress, and who has completed their assessment. See the [Live Assessments Dashboard](/user-guide/live-assessments-dashboard) page for details.
