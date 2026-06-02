# Lead Qualification Quiz Modal — Design Spec
**Project:** Tanatara by Sinarmas Land (landing page)
**Date:** 2026-04-14
**Status:** Approved

---

## Problem

When visitors arrive on the Tanatara landing page (especially from ad campaigns), there is no mechanism to learn anything about them before they reach the lead form. Adding a lightweight qualification popup lets the sales team receive enriched leads (gender, age, preferred block) alongside the contact details, improving follow-up quality.

For this build the popup is a **showcase/demo** — the lead form submission is mocked (`console.log`) and not wired to a real backend.

---

## Scope

### In scope
- Multi-step quiz popup shown to all visitors on page load
- 3 qualification questions (gender → age → industry)
- Step 4: contact lead form (name, WhatsApp, email)
- Step 5: success/thank-you state
- Progress dot indicator
- Close on X button, backdrop click, or Esc key
- Responsive layout (desktop + mobile)
- Accessibility (focus trap, ARIA roles, keyboard nav)

### Out of scope
- UTM/ad-source detection (show to all visitors — revisit post-launch)
- Real backend submission (swap one `console.log` line when backend is ready)
- Persistent dismissal across sessions (no cookies/localStorage — reopens on each new page load as agreed for showcase)
- Back-navigation between steps
- Analytics events (UTM tagging, GA4, Meta Pixel)

---

## Behaviour

### Trigger
- Fires **600ms after DOMContentLoaded** so the hero section renders first and the popup feels intentional rather than blocking the initial paint.
- Shows to **every visitor, every page load** (no cookie gate).

### Dismissal
- X button (top-right of card) — closes popup, page is accessible normally.
- Click outside the card (on the dark backdrop) — same effect.
- `Esc` key — same effect.
- Once dismissed, `dismissed = true` in the QuizFlow closure. Popup will not reopen for the rest of that page view. Because there is no cookie/sessionStorage gate, it reappears on the next page refresh — this is intentional for the showcase build.

### Step flow
```
Step 1 (gender) → Step 2 (age) → Step 3 (industry) → Step 4 (lead form) → Step 5 (success)
```
- "Next →" button is **disabled** until a radio is selected (steps 1–3) or name + WhatsApp are non-empty on step 4 (email is optional; if filled it must be valid format).
- No back navigation (4-step flow is short enough, reduces complexity).
- On step 4, button label changes to **"Send me unit details →"**.
- On step 5, button label changes to **"Close"** — clicks close the modal.

### Progress indicator
- 4 dots (one per question step; success step hides the indicator).
- Dots fill left-to-right as the user advances: active dot = `#db5406` (orange), inactive = warm tan `#d8c9b8`.

### Body scroll lock
- `document.body.style.overflow = 'hidden'` when modal opens.
- Restored on close.

---

## Step content

| Step | Eyebrow | Question | Input type | Options |
|------|---------|----------|------------|---------|
| 1 | Tell us a little about yourself... | You are... | Radio (vertical list) | Female · Male · Prefer not to say |
| 2 | Tell us a little about yourself... | Your age range | Radio (2×2 pill chip grid) | 18–25 · 26–35 · 36–45 · 46+ |
| 3 | Tell us a little about yourself... | Your industry is... | Radio (vertical list) | Hospitality · Retail · Corporate · Manufacturing · Healthcare · Other |
| 4 | Almost done | Send us your details | Text inputs | Full name (required) · WhatsApp number (required) · Email address (optional) |
| 5 | — | Thank you! | — | Confirmation copy + green checkmark |

**Step 4 validation:** "Send me unit details →" is enabled once Full name and WhatsApp number are non-empty. Email is optional — if filled, it must pass basic format validation (`input.validity.valid`); if left blank, it is still accepted.

**Mock submission note:** Clicking "Send me unit details" on step 4 logs `answers` to `console.log` and advances to step 5. When a real backend exists, replace that single line with a `fetch('/api/leads', { method: 'POST', body: JSON.stringify(answers) })` call.

---

## State model

Single `answers` object owned by the `QuizFlow` IIFE closure:

```js
answers = {
  gender:   null,  // 'female' | 'male' | 'secret'
  age:      null,  // '18-25' | '26-35' | '36-45' | '46+'
  industry: null,  // 'hospitality' | 'retail' | 'corporate' | 'manufacturing' | 'healthcare' | 'other'
  name:     '',
  phone:    '',
  email:    ''
}
```

No global variables. No shared state with the existing hero/contact forms.

---

## Visual design

### Design tokens (reused from existing site)
| Token | Value | Usage |
|-------|-------|-------|
| Accent brown | `#953017` | Card border, question heading |
| Primary orange | `#db5406` | Next button, active radio fill, active progress dot |
| Cream | `#fff8e5` | Card background |
| Near-black | `#252525` | Eyebrow text, input text |
| Success green | `#00d757` | Step 5 checkmark |

### Typography
| Element | Font | Size (desktop) | Weight |
|---------|------|----------------|--------|
| Eyebrow | Cormorant Garamond | 24px | Regular |
| Question heading | Bricolage Grotesque | 36px | Bold |
| Option labels | DM Sans | 16px | Regular |
| Input labels | DM Sans | 12px | Bold, letter-spacing 0.5px |
| Button | DM Sans | 16px | Bold |

### Card dimensions
- **Desktop:** 580px wide × auto height, padding 45px 56px, border-radius 32px
- **Mobile (≤768px):** 88vw, max-width 360px, padding 32px 24px, border-radius 24px

### Backdrop
- `position: fixed; inset: 0`
- `background: rgba(0,0,0,0.65)`
- `backdrop-filter: blur(4px)`

### Card shadow
`box-shadow: 9px 14px 29.3px 0px rgba(0,0,0,0.43)` (matches Figma spec)

### Step-specific layouts

**Step 1 — Gender (vertical radio list)**
Custom `.quiz-radio` ring: 22px circle, `#953017` border, fills `#db5406` when checked.

**Step 2 — Age (2×2 chip grid)**
Each chip: pill shape, `border: 1.5px solid #d8c9b8`, 48px height. Selected: `border-color: #953017`, background tint `rgba(219,84,6,0.08)`.

**Step 3 — Industry (vertical radio list)**
Reuses the `.quiz-option` rows from step 1 (22px ring radios). Six options stacked vertically: Hospitality, Retail, Corporate, Manufacturing, Healthcare, Other.

**Step 4 — Lead form**
Reuses existing site input styling: 57px height, dark border, orange focus ring. Matching contact section aesthetic — visual continuity.

**Step 5 — Success**
Centred green checkmark SVG (64px), h2, body copy. "Close" button.

### Animations
- **Backdrop enter:** `opacity 0→1`, 200ms ease
- **Card enter:** `transform: scale(0.92)→scale(1)` + `opacity 0→1`, 320ms cubic-bezier(0.16,1,0.3,1)
- **Step transition:** outgoing step `opacity 1→0` + `translateX(0→-8px)` (160ms), incoming `.active` step `opacity 0→1` + `translateX(8px→0)` (240ms)
- **Progress dot fill:** `background-color` 240ms ease

---

## Component map (HTML)

```
#quizModal                          ← backdrop
└── .quiz-card
    ├── .quiz-header
    │   ├── .quiz-logo  (assets/logo.svg — colored version)
    │   └── .quiz-close (#quizClose)
    ├── .quiz-progress              ← 4 × .quiz-dot
    ├── .quiz-body
    │   ├── .quiz-step[data-step="1"]  gender
    │   ├── .quiz-step[data-step="2"]  age
    │   ├── .quiz-step[data-step="3"]  block
    │   ├── .quiz-step[data-step="4"]  lead form (#quizLeadForm)
    │   └── .quiz-step[data-step="5"]  success
    ├── .quiz-footer
    │   └── .quiz-next-btn (#quizNextBtn)
    └── .quiz-sinarmas
```

---

## File changes

| File | Lines added | Change |
|------|-------------|--------|
| `index.html` | ~110 | Quiz modal block appended before `</body>` (next to lightbox markup) |
| `styles.css` | ~280 | `/* === QUIZ MODAL === */` section appended (namespaced `.quiz-*`) |
| `script.js` | ~130 | `QuizFlow` IIFE inside existing `DOMContentLoaded` handler |

**No new files. No new dependencies. No build step.**
Entire feature is removable by deleting these three blocks.

---

## Accessibility

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` → active question heading
- `aria-hidden="true/false"` toggled on `#quizModal`
- Focus trap: Tab/Shift+Tab cycle within `.quiz-card` while open
- `Esc` closes modal
- Disabled Next button carries `aria-disabled="true"`
- Radio groups have `role="radiogroup"` + `aria-label`

---

## Responsive

Delegated to implementation. Key breakpoints:

**≤768px (mobile)**
- Card: 88vw, max-width 360px, padding 32px 24px, border-radius 24px
- Question heading: 28px
- Block cards: side-by-side, ~130px each
- Inputs: 52px height
- Sinarmas logo: 160px wide

**≤380px (small mobile)**
- Card padding: 24px 16px
- Question heading: 24px

---

## Open integration points (post-showcase)

1. **Real backend submission** — replace `console.log(answers)` on step 4 submit with a `fetch` POST.
2. **UTM-gated trigger** — change `setTimeout(openModal, 600)` to `if (hasAdUtm()) setTimeout(openModal, 600)` to show only to ad traffic.
3. **Session persistence** — add `sessionStorage.setItem('quizDismissed', '1')` on close and check on init to avoid showing to returning tabs.
4. **Analytics** — fire GA4/Meta Pixel events on `stepAdvanced`, `quizCompleted`, `quizDismissed`.
