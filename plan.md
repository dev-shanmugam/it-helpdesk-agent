# IT Helpdesk Agent — Feature Plan

Complete list of all features in the application, their current implementation status, and planned enhancements.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Language | JavaScript (JSX) |
| AI SDK | @anthropic-ai/sdk v0.90 |
| Icons | lucide-react |
| Styling | Single App.css (no Tailwind, no UI libraries) |
| Build | Vite (Oxc-based React plugin) |
| Linting | ESLint 9 flat config |

---

## Feature Status

### ✅ 1. App Shell & Layout

**What was built:**
- Full-height app shell (`app-shell`) split into top nav + sidebar + content area
- `#F4F6F8` background for outer areas, `#FFFFFF` for chat surface
- Deep teal `#0F6E56` sidebar (220px wide)
- Sidebar collapses to icon-only (64px) at ≤1024px breakpoint
- View routing between Chat and Dashboard via sidebar buttons — no page reload

**Files:** `App.jsx`, `App.css`

---

### ✅ 2. Top Navigation Bar

**What was built:**
- Fixed 56px header across full width
- Left: teal logo tile (`#0F6E56`) + "IT Helpdesk" brand name
- Center: "Agent Online" status badge — green pulsing dot (`pulse-green` keyframe) + label on green pill
- Right: History icon button (opens slide-in drawer) + Settings icon button
- Hover effect on all icon buttons (background tint + teal icon color)

**Files:** `App.jsx`, `App.css`

**Planned:**
- Settings panel with configurable agent name, escalation thresholds, API key input
- Notification bell with unread escalation count badge
- User profile dropdown (name, role, logout)

---

### ✅ 3. Sidebar Navigation

**What was built:**
- Chat and Dashboard nav items with active state (`rgba(255,255,255,0.18)` highlight)
- Hover state (`rgba(255,255,255,0.1)`)
- Footer section with user avatar initials, name, and role label
- Smooth 0.15s transitions on all hover/active states

**Files:** `App.jsx`, `App.css`

**Planned:**
- Knowledge Base nav item (link to internal docs)
- Ticket Queue nav item (list of open tickets)
- Collapsed tooltip labels on hover when sidebar is icon-only

---

### ✅ 4. Chat Interface

**What was built:**
- Stateful conversation with full history sent on each request
- `conversationHistory` array tracks `{role, content}` pairs for multi-turn context
- Auto-scroll to bottom on each new message or typing indicator
- Input textarea (auto-grow via `rows=1`, max 120px)
- Enter to send, Shift+Enter for newline
- Input disabled + cursor change while agent is responding
- "Enter to send · Shift+Enter for new line" hint text

**Files:** `Chat.jsx`

---

### ✅ 5. Chat Bubbles

**What was built:**
- User messages: right-aligned, `#0F6E56` teal background, white text, `border-radius: 18px 4px 18px 18px`, teal drop shadow
- Agent messages: left-aligned, white background, `border-radius: 4px 18px 18px 18px`, subtle `rgba(0,0,0,0.06)` shadow
- Both avatars: 34×34px rounded square (10px radius), user is teal, agent is white with teal text "AI"
- `fadeInUp` CSS animation (opacity 0→1 + translateY 8px→0) on every new message

**Files:** `Message.jsx`, `App.css`

---

### ✅ 6. Typing Indicator

**What was built:**
- Three animated dots in an agent-styled bubble (`border-radius: 4px 18px 18px 18px`)
- Each dot: 7px circle, `#9ca3af` grey, `typingBounce` keyframe (translateY 0 → -5px → 0)
- Staggered delays: 0s, 0.18s, 0.36s for wave effect
- Appears immediately when request is sent; disappears when response renders
- Replaces the previous single-spinner approach

**Files:** `Chat.jsx`, `App.css`

---

### ✅ 7. Phase Progress Bar (Stepper)

**What was built:**
- Horizontal 3-step stepper: **Diagnosing → Resolving → Escalated**
- Step states: `pending` (grey ring), `active` (teal + `pulse-teal` animation), `done` (solid teal + ✓ checkmark)
- Connecting line between steps turns teal when the left step is `done`
- Phase transitions:
  - User sends message → `diagnosing`
  - Response arrives, no escalation → `resolving`
  - Response arrives, escalation needed → `escalated`
  - User sends follow-up → back to `diagnosing`
  - "Issue Resolved" clicked → phase resets to `idle` (stepper hidden)
- Stepper is hidden on the welcome screen; appears only after first message

**Files:** `Chat.jsx`, `App.css`

---

### ✅ 8. Diagnosis Card

**What was built:**
- White card with bold 4px left border in `#0F6E56`
- "DIAGNOSIS" label in small-caps grey above the text
- Severity badge and category badge floated to the right of the label row
- Subtle `box-shadow: 0 2px 8px rgba(0,0,0,0.05)`

**Files:** `Message.jsx`, `App.css`

---

### ✅ 9. Severity Badge

**What was built:**
- Colored pill badge on every agent diagnosis card
- `LOW` → green (`#f0fdf4` bg, `#15803d` text, `#86efac` border)
- `MEDIUM` → amber (`#fffbeb` bg, `#b45309` text, `#fcd34d` border)
- `HIGH` → red (`#fff1f2` bg, `#be123c` text, `#fca5a5` border)
- `CRITICAL` → deep red (`#fef2f2` bg, `#dc2626` text, `#fecaca` border)
- All badges: 1.5px border, `border-radius: 20px`, uppercase 11px text, font-weight 700

**Files:** `Message.jsx`, `App.css`

---

### ✅ 10. Category Badge with Icon

**What was built:**
- Icon + label pill next to the severity badge on every diagnosis card
- Category → Icon mapping:
  - Network → `Wifi`
  - Software → `Monitor`
  - Hardware → `HardDrive`
  - Access → `Lock`
  - Security → `Shield`
  - Performance → `Zap`
  - Other → `HelpCircle`
- Teal color scheme: `#f0fdf9` bg, `#0F6E56` text, `#a7f3d0` border
- Icon renders at 11px inline before the label

**Files:** `Message.jsx`, `App.css`

---

### ✅ 11. Resolution Steps Card

**What was built:**
- Collapsible card (toggle via chevron button)
- Header bar: teal `CheckCircle` icon + "Resolution Steps (N)" label
- Each step: numbered teal circle badge + step text
- Steps open by default
- Smooth toggle on click

**Files:** `Message.jsx`, `App.css`

---

### ✅ 12. Follow-up Question Card

**What was built:**
- Blue card (`#eff6ff` bg, `#bfdbfe` border) with `AlertCircle` icon
- Appears only when the AI response includes a `follow_up_question`
- Prompts the user to provide more detail to refine the diagnosis

**Files:** `Message.jsx`, `App.css`

---

### ✅ 13. Action Buttons

**What was built:**
- Rendered below the last agent message when loading is complete and a response exists
- **Issue Resolved** — full-width, teal fill (`#0F6E56`), `CheckCircle` icon prefix, bold 700 weight
  - Resets chat, clears history, marks the session ticket status as `resolved`
- **Escalate to L2** — full-width, white bg, red text + border, `ArrowUp` icon prefix
  - Sends a follow-up message to trigger escalation flow
- Hover: `translateY(-1px)` lift + colored drop shadow on both buttons

**Files:** `Chat.jsx`, `App.css`

---

### ✅ 14. Quick Chips

**What was built:**
- 5 sample-prompt pill buttons on the welcome screen
- Styled as rounded pills (`border-radius: 24px`) with `#e5e7eb` border
- Hover: transitions to solid teal background, white text, teal glow shadow, `translateY(-1px)` lift
- Chips wrap responsively with `flex-wrap: wrap`

**Files:** `Chat.jsx`, `App.css`

---

### ✅ 15. Escalation Ticket Card

**What was built:**
- White card with **5px bold red left border** (`#dc2626`) and red drop shadow
- Header: red triangle alert icon + "Escalation Ticket Generated" label + priority badge
- Ticket ID in `Courier New` monospace, bold, teal color
- Priority badges P1–P4 color-coded:
  - P1 → red, P2 → orange, P3 → amber, P4 → blue
- Two-column grid for Affected System + Assigned Team
- Bullet lists for Symptoms and Troubleshooting Done
- Notes block with `#f9fafb` inset background
- Footer with **Export Ticket** button (red, `Download` icon)

**Files:** `EscalationTicket.jsx`, `App.css`

---

### ✅ 16. Export Ticket

**What was built:**
- Clicking "Export Ticket" generates a formatted plain-text `.txt` file
- File includes: ticket ID, priority, title, affected system, assigned team, business impact, symptoms, troubleshooting done, notes, and timestamp
- Uses `Blob` + `URL.createObjectURL` + programmatic anchor click — no server required
- File is named `{ticket_id}.txt` (e.g. `ESC-4821.txt`)

**Files:** `EscalationTicket.jsx`

**Planned:**
- Real PDF export using `window.print()` with a print-specific stylesheet
- Copy-to-clipboard button as an alternative to file download

---

### ✅ 17. Ticket History Sidebar (Drawer)

**What was built:**
- Slide-in panel from the right (`slideInRight` keyframe, 0.28s ease)
- Semi-transparent backdrop (`rgba(0,0,0,0.35)`) with `backdrop-filter: blur(2px)`
- Clicking backdrop closes the drawer
- Each ticket rendered as a compact card with:
  - Left color stripe: red (P1), orange (P2), amber (P3), blue (P4), teal (non-escalation)
  - Ticket ID (monospace, teal), status pill (open/resolved/escalated)
  - Title line
  - Meta line: category · severity · time
- Empty state with icon and message when no tickets exist
- Triggered by the History icon in the top nav

**Files:** `HistoryDrawer.jsx`, `App.jsx`, `App.css`

---

### ✅ 18. Admin Dashboard

**What was built:**
- Accessed via "Dashboard" in the sidebar; replaces the chat area without a page reload
- **4 metric tiles** (Total, Open, Escalated, Resolved) each with color-coded large number value
- **Category bar chart** — pure CSS horizontal bars, gradient fill (`#0F6E56` → `#34d399`), bar widths are proportional to the max category count, animated via `transition: width 0.6s ease`
- **Ticket log table** — sortable by clicking any column header (ID, Category, Severity, Status, Time), sort direction toggled with chevron icon
- Ticket table uses the same `severity-badge` and `status-pill` classes as the chat
- Empty state messages when no data exists yet

**Files:** `Dashboard.jsx`, `App.css`

**Planned:**
- Date range filter on the ticket table
- Trend line (tickets over time) using SVG or a lightweight chart
- CSV export of all tickets
- Average resolution time metric tile

---

### ✅ 19. Ticket State Management

**What was built:**
- `tickets` state lives in `App.jsx` (top level) — shared between Chat, Dashboard, and HistoryDrawer
- `addTicket(ticketData)` callback passed down to Chat via `onTicketCreated` prop
- `updateTicketStatus(id, status)` callback passed via `onTicketStatusUpdate` prop
- Each ticket object: `{ id, timestamp, userMessage, diagnosis, severity, category, status, priority, ticket_id, title }`
- Ticket is created on every agent response; status set to `escalated` if `needs_escalation=true`, else `open`
- Clicking "Issue Resolved" calls `updateTicketStatus(id, 'resolved')` before resetting the chat

**Files:** `App.jsx`, `Chat.jsx`

---

### ✅ 20. Micro-interactions & Animations

**What was built:**
- `fadeInUp` — every chat message fades in from 8px below
- `fadeIn` — backdrop overlay fades in when drawer opens
- `slideInRight` — history drawer slides in from the right edge
- `pulse-green` — "Agent Online" dot pulses with expanding green ring
- `pulse-teal` — active phase step pulses with expanding teal ring
- `typingBounce` — three typing dots bounce sequentially
- Hover lift (`translateY(-1px)`) on action buttons, quick chips, send button
- `transform: scale(1.06)` on send button hover
- `box-shadow` transitions on metric tiles (hover deepens shadow)
- `transition: background 0.6s ease` on phase connector line when it turns teal
- Smooth scroll behavior on messages area (`scroll-behavior: smooth`)

**Files:** `App.css`

---

### ✅ 21. Responsive Design

**What was built:**
- Desktop (1280px): full 220px sidebar, 4-column metric tiles, 2-column dashboard grid
- Laptop (≤1024px):
  - Sidebar collapses to 64px (icons only, labels hidden)
  - Metric tiles switch to 2-column grid
  - Dashboard grid goes to single column
  - Message padding reduced (24px → 16px)
  - Input padding reduced
  - History drawer narrows to 320px

**Files:** `App.css`

---

### ✅ 22. AI Integration (Mock Mode)

**What was built:**
- 5 hardcoded mock scenarios matched by keyword: VPN, SharePoint, slow/performance, Outlook/email, OneDrive/deleted
- Default fallback response for all other queries
- Simulated 1.2–2.0s random delay (`setTimeout`) to mimic real API latency
- All mock responses follow the exact JSON schema defined in `systemPrompt.js`
- Two mock responses include full escalation tickets (SharePoint, OneDrive)

**Files:** `api/claude.js`, `utils/systemPrompt.js`

**Planned — Real Claude Integration:**
- Replace mock `diagnoseIssue()` with actual `@anthropic-ai/sdk` call using `VITE_ANTHROPIC_API_KEY`
- Send `SYSTEM_PROMPT` from `systemPrompt.js` as the system message
- Parse streamed response or single JSON response
- Add prompt caching on the system prompt to reduce token costs on repeated calls
- Handle API rate limits and quota errors gracefully

---

## Planned Features (Not Yet Built)

### 🔲 Real Claude API Wiring
Wire `src/api/claude.js` to use `@anthropic-ai/sdk` with the existing `SYSTEM_PROMPT`. The SDK is already installed; only the mock logic needs to be replaced.

### 🔲 Settings Panel
Slide-in settings drawer or modal: configure agent name, API key, auto-escalation threshold (severity level), and notification preferences.

### 🔲 User Authentication
Login screen with corporate SSO or simple username/password. Attach user identity to tickets and history for multi-agent use.

### 🔲 Persistent Storage
Save ticket history to `localStorage` or a backend so history survives page refresh.

### 🔲 Real PDF Export
Use `window.print()` with a `@media print` stylesheet targeting only the ticket card, or integrate `jsPDF`/`pdf-lib` for a proper PDF file download.

### 🔲 Notification System
In-app toast notifications when a ticket is escalated or resolved. Browser push notifications for high/critical severity issues.

### 🔲 Ticket Queue View
Dedicated page listing all open tickets with filter (by category, severity, status) and bulk actions (resolve all, export all).

### 🔲 Dark Mode
CSS variable-based theming — toggle between light and dark palettes without changing component markup.

### 🔲 Keyboard Shortcuts
`Ctrl+K` — focus input, `Ctrl+N` — new session, `Ctrl+D` — open dashboard, `Escape` — close drawer.

---

## File Map

```
src/
├── App.jsx                    — Shell, routing, ticket state, nav, drawer trigger
├── App.css                    — All styles (single file, ~480 lines)
├── index.css                  — Minimal global reset
├── main.jsx                   — React 19 entry point (StrictMode)
├── api/
│   └── claude.js              — Mock AI responses; replace with real SDK calls here
├── utils/
│   └── systemPrompt.js        — Claude system prompt + JSON response schema
└── components/
    ├── Chat.jsx               — Conversation state, phase stepper, typing dots, action buttons
    ├── Message.jsx            — Message bubble, diagnosis card, severity/category badges
    ├── EscalationTicket.jsx   — Escalation ticket card, export function
    ├── Dashboard.jsx          — Metric tiles, bar chart, sortable ticket table
    └── HistoryDrawer.jsx      — Slide-in ticket history panel
```
