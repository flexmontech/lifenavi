# LifeNavigator by FLEXMON — launch report (31 Dec 2026)

Status words: **Tested** = exercised in a browser or test this build. **Built** = in place, not exercised end to end. **Waiting** = needs a decision or outside setup.

## 1. Completed
- Gold header on the website and in the app; 3D LIFE NAVIGATOR wordmark; empty, flexible logo slot (`Brand` takes a `logo`).
- All prototype, demo and stage wording removed from customer screens.
- Real accounts: sign-up, sign-in, sign-out, forgot password and reset page.
- Saved data for all eight life areas: goals, tasks, habits (streaks), reminders and log entries; finance income, spending and monthly budget; fitness minutes and sleep hours.
- Dashboard from real saved data: priorities, progress, active goals, today's habits, next 7 days, suggestions awaiting approval.
- Notifications page: overdue, today, next 7 days, later.
- Live AI Life Assistant with saved history, memory, follow-up questions and review-first suggestions (approve, edit, reject).
- Floating "Ask LifeNavigator" button, bottom-right on every signed-in screen, above the mobile bar.
- Pricing page with exactly two plans; settings show current plan and today's allowance.

## 2. Tested successfully
- Homepage and pricing (desktop and mobile); no prototype wording on the homepage.
- Signed-out visitors are sent to sign-in; wrong password is refused; forgot-password and sign-up forms open.
- Signed-in: choosing life areas saves; adding a task and a transaction saves and survives a reload.
- Assistant: a real message got a real reply and a suggestion; allowance dropped from 10 to 9; approving saved the item; it appeared on the dashboard; history persisted.
- Chat panel opens, minimises and reopens on desktop and mobile.
- 11 automated tests: suggestion safety, allowance arithmetic, habit streaks, reminder timing, routing.
- Basic backend security scan: no issues.

Not exercised end to end: the confirmation email after sign-up and the password-reset email link (they need a real inbox); completing/deleting items and habit check-ins in the browser; the other seven life-area pages individually (they share the finance page's code); tablet width.

## 3. AI Assistant
Operational. Requests run on the server only.

## 4. Keys and services
- Lovable Cloud (database, accounts) — configured.
- Lovable AI Gateway, model `openai/gpt-6-astra` — configured; key held server-side by the platform. No OpenAI, Gemini, Tavily or search keys were added.
- Payments — none configured (see 7).

## 5. AI limits and cost control
- Daily allowance per person, enforced in the database before each request: Free 10 messages, Premium 60. Suggestions per reply: Free 3, Premium 6. **These numbers are provisional placeholders** in the `plan_settings` table, not based on measured cost; change them there without code.
- Per-person daily message and token counts are recorded in `ai_usage` to base final allowances on real cost.
- Context is kept small: a rolling memory note written in the same call (no extra summarising request), the last 8 messages (16 on Premium) and up to 40 saved items (80 on Premium).
- A failed request is not counted. When the allowance is used up, the chat says so and everything else keeps working.
- There is no separate burst throttle: the platform has no standard rate-limiting primitive, so the daily allowance is the limit.
- Ordinary actions (adding, completing, budgeting) use no AI.

## 6. Plans
- Free: live and tested.
- Premium at US$9.99/month: shown on the pricing page, marked as not yet open for purchase. Its entitlements (higher allowance, fuller plans, more context) are built and switch on from the `my_plan()` database function, which returns Free for everyone today. No account can be Premium yet.

## 7. Payments
**Waiting.** The owner chose to launch Free-only. Nothing is simulated and nothing is charged. Recommended provider when ready: Paddle through Lovable Payments (5% + 50¢ per payment, tax handled). Remaining work then: enable it, create the US$9.99 monthly product, checkout, cancellation, failed-payment handling, and point `my_plan()` at the subscription record.

## 8. Security and data protection
- Every table has row-level security; each person can read and change only their own profile, items, messages and suggestions.
- Usage counts are read-only to their owner; only the server changes them.
- The assistant function requires a signed-in caller and validates its input; suggestions are filtered before saving and become items only through the approval step.
- Removing an account removes its saved data.
- No private keys in browser code.

## 9. Outstanding setup
- Payments decision (7) and final allowance numbers (5).
- Official logo, when available.
- Optional: a custom email sender domain; sign-up and reset emails currently come from the default sender.
- Publish the site.

## 10. Running costs
- Lovable Cloud usage (database and accounts) and AI usage per assistant message, both billed to the workspace by use.
- At most 10 assistant messages per free user per day with the current setting.

## 11. Blocking issues
None for a Free-plan launch. Premium cannot be sold until payments are set up. Email confirmation and reset links should be tried once with a real inbox before announcing.
