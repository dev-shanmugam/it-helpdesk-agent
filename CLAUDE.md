# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server with HMR at localhost:5173
npm run build      # Production build to dist/
npm run preview    # Preview production build
npm run lint       # ESLint (flat config, eslint 9+)
```

No test runner is configured yet.

## Environment

Requires `VITE_ANTHROPIC_API_KEY` in `.env` (see `.env.example`). The key is exposed client-side via Vite's `import.meta.env.VITE_ANTHROPIC_API_KEY`.

## Architecture

React 19 + Vite SPA with no backend. Component tree:

```
App.jsx
└── Chat.jsx          — conversation state, message history array [{role, content}]
    ├── Message.jsx   — renders diagnosis cards, collapsible resolution steps, follow-up questions
    └── EscalationTicket.jsx — renders structured escalation ticket
```

**AI integration flow:**
1. User input → `Chat.jsx` appends to history → calls `src/api/claude.js:diagnoseIssue()`
2. `diagnoseIssue()` currently returns **mock responses** (5 hardcoded scenarios, not real API calls)
3. To enable real Claude integration: replace mock logic in `claude.js` with actual `@anthropic-ai/sdk` calls using the system prompt from `src/utils/systemPrompt.js`
4. Claude must respond with structured JSON: `{ diagnosis, severity, category, resolution_steps, follow_up_question, escalation? }`

**Severity/escalation mapping:**
- `severity`: `low | medium | high | critical`
- `category`: `Network | Software | Hardware | Access | Security | Performance | Other`
- Escalation tickets use `ESC-XXXX` IDs and `P1–P4` priority levels

**Key constraint:** The Anthropic SDK (`@anthropic-ai/sdk`) is installed but not wired up — `claude.js` uses `setTimeout` mocks. The system prompt in `systemPrompt.js` is already production-ready and defines the exact JSON schema Claude should return.
