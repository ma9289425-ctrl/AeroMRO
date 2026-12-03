# AeroMRO

AeroMRO is an integrated web-based aircraft maintenance workflow
and AI-assisted training platform developed as part of
AVT 4902 – Graduation Project I.

## Main Modules

### Maintenance Workspace
- Simulated job cards
- Mechanic task execution
- Evidence submission
- QA inspection
- Audit trail

### Training Academy
- Interactive aircraft systems learning
- Troubleshooting scenarios
- Quizzes and assessments
- AI-assisted educational support

> This project is intended for education and simulation only.
> It does not replace approved aircraft maintenance manuals,
> procedures, regulatory requirements, or authorized maintenance data.

## CDP I local-record isolation update

- Sign in with a unique Training ID (2-64 letters, digits, hyphens or underscores; case-insensitive). Job cards JC-001 and JC-002 use separate records per ID. PropLab saved tests are also scoped by ID; guest analysis is available but saving requires login.
- Legacy shared records are retained in browser storage but are not automatically assigned to any trainee. Re-import the original file while signed in and save a new test. Use a separate inspector ID and select the trainee in Job Cards to review submitted work.
- Existing previously copied per-ID job records are not automatically erased. An admin can reset an affected trainee job after checking the evidence and confirming the reset.
- Browser-local storage and role selection are a classroom simulation, not secure authentication, an immutable audit trail, or a shared multi-device database. All physical testing must remain under approved lab supervision. No powered testing is authorized by this application.
- AI Tutor is unchanged; its conversations and quiz feedback are not stored as per-ID progress. Academy dashboard figures remain demo data.
