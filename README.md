# WorkPulse landing page

The marketing site for WorkPulse by ValGrow Labs. Its one job is to get companies to **book a demo**.

It is a separate site. It does not talk to any WorkPulse server or database, and every name, file and project shown
on it is made up.

## Stack

- Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3
- Motion: three.js (the 3D WorkPulse core), GSAP with ScrollTrigger, Framer Motion, Lenis (smooth scrolling)
- Icons: Phosphor (`@phosphor-icons/react`)
- Nodemailer, for the demo form's email
- Fonts: Archivo, a variable font with a width axis, and JetBrains Mono (only for the system's logs and data), both loaded through `next/font`
- Look: a run of coloured chapters, no black (navy, rust, violet, emerald, thermal purple, cobalt, teal, wine, cream, gold), with ValGrow
  gold for actions and highlights; colours are in `tailwind.config.ts` and `src/lib/scenes.ts`

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional: fill in SMTP to test the form's email
npm run dev                  # http://localhost:3100
```

Other scripts: `npm run build`, `npm start` (serves the build on `$PORT`, default 3000) and `npm run typecheck`.

## The page

The page follows one object from top to bottom: **the WorkPulse core**, a 3D chip built from five stacked layers,
one per part of the real system (desktop app, sessions, secure sync, matching rules, timesheet). It sits on a fixed
3D stage behind the page and changes pose as you scroll.

- **The object:** `src/lib/chip.ts` builds it (geometry, materials, the lid's engraving and week grid, the
  construction-drawing lines, the seven rule rings).
- **The stage:** `src/components/ChipStage.tsx` renders it and moves it between poses.
- **The poses:** `src/lib/chip-poses.ts` lists every pose (position, size, angle, pulled apart or not, drawing or
  solid, and so on), with a side-by-side version for wide screens and a stacked one for phones.
- **The markers:** each section drops `<PoseMark name="..." />` markers. When a marker reaches the middle of the
  screen, the core is in that pose; between two markers it blends from one to the next.

**The chapters.** Behind everything is one fixed stage (`src/components/SceneBackdrop.tsx`): a colour layer, a
blueprint grid, two glows, a turning edge light and a fine grain. Each section drops `<SceneMark look="..." />`
markers; when one reaches the middle of the screen the whole stage eases to that chapter's look, and the logo,
links and plain text switch between cream and near-black to stay readable. The looks are in `src/lib/scenes.ts`.
Most chapters hold the screen still while you scroll (`src/lib/scrub.ts` ties a timeline to the scroll).

`src/app/page.tsx` puts the sections in order. They live in `src/components/sections/`.

| Section | Component | What happens |
| --- | --- | --- |
| Opening | `Hero.tsx` | The core is drawn as a construction drawing, with dimension labels that are real product facts (5 s between checks, 10 min to idle, 7 rules), then turns solid and settles beside the headline |
| Powered by rules | `Rules.tsx` | A sorting machine: six pieces of work (a meeting, files, a folder, the inbox) arrive one at a time, the rules are tried from the top, the first that fits turns gold, and the work flies into its project tray, whose hours count up. Ends on the total. The 3D core sits this chapter out |
| So quiet, it's invisible | `Quiet.tsx` | The section holds still; the core flies through a frosted frame in front of the giant words |
| It reads one line | `Capture.tsx` | Six app windows (Excel, PowerPoint, Teams, a PDF, Outlook, Word) pass through a frame; only the title bar lights up, with the rule that matched and the project |
| Hours by the hour | `Heat.tsx` | A made-up week drawn five minutes at a time, first as heat (how long one window stayed in front), then recoloured by project with each day's total |
| Under the hood | `Inside.tsx` | The section holds still while the core comes apart into its five layers, one highlighted at a time, with its explanation and a one-line rule of thumb |
| The week fills itself in | `Week.tsx` | The lid becomes a week grid that fills day by day; the hours beside it count up |
| Wordmark | `Wordmark.tsx` | The core as a drawing behind the name in outline |
| Unplug it | `Offline.tsx` | A working model of the offline queue: press Unplug and sessions wait on the PC, plug back in and they go up in order |
| Try the rules | `RuleLab.tsx` | Pick a window; the rules are checked from the top until the first match, which names the project |
| One hour is 720 checks | `Samples.tsx` | An hour fills in five seconds at a time as you scroll, and each run of the same window closes into a session |
| Privacy | `Privacy.tsx` | The word starts as a password field (dots and a blinking cursor) and types itself in as you scroll; what it never records gets struck through |
| Roles | `Roles.tsx` | What each person gets, beside the floating core |
| In numbers | `Claims.tsx` | Huge-type panels slide sideways while the section holds still (stacked on phones) |
| Apps | `Apps.tsx` | The apps WorkPulse reads, each on its own pedestal |
| Industries | `Marquee.tsx` | Industries in large type; speeds up and leans with scrolling |
| Rollout | `Rollout.tsx` | Tabs for pilot, one office and every branch; the core multiplies to 1, 3 and 9 copies |
| FAQ | `Faq.tsx` | Accordion |
| Book a demo | `DemoSection.tsx`, `TimeOnPage.tsx`, `src/app/api/demo/route.ts` | A live count of the visitor's own time on the page, then the form |
| Footer | `Footer.tsx` | The wordmark rises and widens as the page ends |

Content to edit lives in `src/lib/`:

- `site.ts`: name, title, description, nav links, team sizes.
- `rules.ts`: the matching rules in plain words and the made-up example projects (Halden rebrand, Veron audit, Kestrel
  Tower). The page is written for people from any industry: no project codes, file paths or technical terms.
- `demo-request.ts`: the form's industries, checks and the email text.

Every animation respects the visitor's "reduce motion" setting. With it on, there is no smooth scrolling, the core
skips the opening drawing and jumps between poses instead of gliding, and the scrolling demos show their finished
state. Without WebGL, the core simply isn't there and every section still reads on its own.

## The demo form

The form posts to `/api/demo`, which emails the request to `DEMO_TO` over SMTP. The email's Reply-To is the visitor,
so replying in your mail app reaches them.

- **Field checks:** fields are checked in the browser and again on the server.
- **Bot trap:** a hidden field catches bots. Those get a normal-looking answer and nothing is sent.
- **Rate limit:** each visitor can send at most 5 requests per 10 minutes. The limit is kept in memory, per server.
- **When it can't send:** if SMTP isn't set up, or the mail server refuses, the form opens the visitor's own email app
  with the request already written, addressed to `NEXT_PUBLIC_DEMO_EMAIL`.
  - If that isn't set either, the visitor sees "The request didn't go through".
  - The server log says what is missing.

All settings are listed in `.env.example`.

## Deploy on Coolify

1. **New resource:** Public/Private Repository → this repo, branch `main`. Build pack: **Nixpacks**. The repo also runs
   with any Node 20+ host.
2. **Port:** 3000. **Start command:** `npm start`; Nixpacks finds it on its own.
3. **Domain:** give the site its own domain. Never reuse a domain a company's WorkPulse dashboard or API runs on.
4. **Environment variables:** from `.env.example`.
   - Tick **Build Variable** for `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_DEMO_EMAIL`. They are baked in at build time,
     so change them and redeploy.
   - `SMTP_*` and `DEMO_TO` are read when the site runs.
5. **Deploy**, then send yourself a test request from the form.
