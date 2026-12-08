# Service Complete & Verify (concept prototype)

A mobile-first prototype of a **2-Minute Walk-Through** after a home service: **check it, email it, remind it**.

> Concept prototype · Not affiliated with Urban Company. It never books a real service, never contacts any professional and never scrapes any website. All checklist content is hand-written in `src/data/checklists.ts`; prices, reviews and professionals are samples.

## Flows

**Main: demo booking journey** (every screen shows "Demo booking: no real service is booked")
Home → category → service list → details (numbered package timeline) → professional + date & time → address → summary → Confirm (booking ID `UCD-XXXXXX`) → booking detail → **Start service (demo)** → in progress → **Next** → verify intro (**Verify service** / **Skip & close**) → checklist (A. Tasks, B. Quality, C. Professional) → ratings → report (AI summary, email, PDF) → reminder → final summary → **Close service** → success.

**Secondary: "Just had a service? Verify it"** (card below the categories): pick category and service, enter your first name, date and (optionally) the pro's name, then go straight into the walk-through.

**Sign up / log in (demo, on-device only)**: on first open a welcome screen offers "Get started" or "Continue as guest". Sign-up takes a name and a 10-digit Indian mobile number (starts with 6–9); the OTP is always `1234` and no SMS is sent. The profile is saved only in this browser's localStorage. The phone number is never sent anywhere (not to EmailJS, not to the AI function) and never appears in reports or PDFs. Account shows the masked number and a Log out button; logging out keeps saved reports on the phone.

**Edit report**: after the report is generated, a review screen asks "Want to change anything before we send it?" with **Edit report** and **Looks good, skip**. Editing reopens the checklist and ratings with every answer kept; Save regenerates the report and AI summary, Cancel discards changes. Reports can also be edited later from the report screen or the Bookings tab, and show "Edited" with a time.

**Test scenarios**: on the verify intro screen, "Try a sample" loads (1) AC fully satisfied, (2) Chimney partial, (3) Plumbing skipped.

## Stack

Vite, React, TypeScript, Tailwind, lucide-react, Zustand (persisted to localStorage), react-router, EmailJS, jsPDF, and a Netlify Function calling Google Gemini.

## Environment variables

Set these in **Netlify → Site configuration → Environment variables**, then trigger a new deploy (the `VITE_` ones are baked in at build time).

| Variable | Where it's used | Without it |
| --- | --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | Browser (EmailJS) | Demo mode: "Demo mode: email not actually sent" |
| `VITE_EMAILJS_TEMPLATE_ID` | Browser (EmailJS) | Demo mode |
| `VITE_EMAILJS_PUBLIC_KEY` | Browser (EmailJS) | Demo mode |
| `VITE_DEMO_UC_INBOX` | Browser: the "UC Quality Team (demo inbox)" copy of the report | Copy is not sent, and the app says so |
| `GEMINI_API_KEY` | Server only (Netlify Function) | Template summary instead of AI |
| `GEMINI_MODEL` (optional) | Server only | Leave it unset to use the tested list: `gemini-3.1-flash-lite`, then `gemini-flash-lite-latest`, then `gemini-3.5-flash-lite`. If set, this model is tried first |

Notes:
- `VITE_DEMO_UC_INBOX` must be your own inbox. Any address on an `urbancompany`/`urbanclap` domain is refused in code. Because it is a `VITE_` variable it ends up in the public JS bundle.
- **EmailJS template**: set *To Email* to `{{to_email}}`, *Subject* to `{{subject}}`, and the body to `{{{message}}}` (triple braces, because it's HTML).
- `GEMINI_API_KEY` is never sent to the browser.

## Develop

```bash
npm install
npm run dev
```

`npm run dev` doesn't run Netlify Functions, so the report uses the template summary. Use `netlify dev` to run the function locally.

## Deploy (Netlify)

`netlify.toml` is included (build `npm run build`, publish `dist`, functions `netlify/functions`, SPA redirect). Either connect the GitHub repo in the Netlify UI, or from a machine with the CLI:

```bash
npm i -g netlify-cli
netlify login
netlify init
netlify env:set GEMINI_API_KEY "..."
netlify deploy --build --prod
```
