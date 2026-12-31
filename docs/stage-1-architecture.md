# LifeNavigator Stage 1 architecture review

> Historical Stage 1 review. The live architecture and launch status are in `docs/launch-report.md`.

## Delivered experience
Public homepage → prototype registration → optional life-area selection → assistant → proposal review/edit/approve/reject → personal dashboard and module foundations.

The assistant uses deterministic keyword-based examples and is explicitly labelled a prototype. Registration sends no email/password, creates no account and does not authenticate. React context holds only volatile display name, interests, conversation, proposals and assistant preference. Refreshing clears this state. No commercial integrations are active.

## Application architecture
- React, TypeScript, Tailwind v4 and TanStack Start file-based routing.
- Public homepage `/`; prototype registration `/register`; interests `/onboarding`.
- Dashboard `/dashboard`; assistant `/assistant`; module foundations `/module/$area`.
- Shared app shell and navigation, brand and metadata helpers in `src/components/life`.
- Client-safe module definitions and deterministic proposal contract in `src/lib/life.ts`.
- Stage 1 proposal contract: ID, module, editable title, pending/approved/rejected status, completion.
- Original generated photography, CDN asset pointer, semantic colour tokens, mobile bottom navigation.

## Proposed database structure (not deployed)
All personal entities include UUID id, owner_user_id and timestamps. The following describes future tables, not an active database.

| Table | Key fields / relationships |
|---|---|
| profiles | id references authenticated user, display_name, time_zone |
| households | id, owner_user_id, name |
| household_members | household_id, user_id, role; unique pair |
| user_preferences | user_id unique, selected_modules, ai_enabled |
| goals | owner_user_id, module, title, status, target_date optional |
| tasks | owner_user_id, goal_id optional, module, title, due_at optional, completed |
| calendar_events | owner_user_id, household_id optional, title, starts_at, ends_at |
| wellness_records | owner_user_id, recorded_at, user-provided record |
| exercise_records | owner_user_id, activity, duration, recorded_at |
| budgets | owner_user_id, period, user-defined categories and amounts |
| financial_transactions | owner_user_id, budget_id optional, amount, category, transaction_date |
| career_records | owner_user_id, title, user-provided progress |
| work_projects | owner_user_id, title, status |
| reminders | owner_user_id, task_id optional, scheduled_at, status |
| ai_conversations | owner_user_id, message history, created_at |
| ai_proposals | owner_user_id, conversation_id, typed payload, pending/approved/rejected, approved_at optional |

## Proposed security and future integration boundary
Use Lovable Cloud PostgreSQL and authentication in Stage 2, after approval. Require authenticated owner checks in every server operation and owner-only row-level policies for profiles, preferences, goals, tasks, conversations and sensitive records. Household sharing is opt-in and restricted to verified members; no automatic cross-household access. Do not collect sensitive records until the relevant module is implemented.

Real assistant calls will live in TanStack Start server functions and use the Lovable AI Gateway SDK with private credentials server-side. Validate typed provider outputs before displaying proposals. Never interpret generated text as authorisation. Approval must be explicitly verified by the signed-in owner before a transactional save; rejected or pending proposals do not create goals/tasks. No prototype state may be silently migrated into permanent records.

Keep repository/provider boundaries for profile, planning and assistant operations so UI proposal cards do not depend on the eventual model. Use UUIDs and approval transactions to prevent duplicate tasks. Account and access-control tests must precede sensitive record collection. On this supported stack, use server functions rather than Edge Functions.

## Functional reference review
Read the official sites for Fabulous, Finch, Notion, Todoist, YNAB, Monarch and Cozi. General workflow themes only: routines and small steps; supportive self-care; unified context; repeatable/shared task capture; intentional budgeting; household financial visibility; shared schedules. No competitor images, copy, layouts, branding or design assets were reused. Monarch’s page text was readable although its embedded media reported an error. Finch provided limited homepage content; no deeper onboarding was claimed.

## Awaiting Stage 2 approval
Real accounts, persistent database storage, production security policies, live AI, household invites and module-specific records. Bank/wearable connections, billing and paid services are explicitly out of Stage 1 scope.
