# REPLY MONET AI LAB — Groq backend package

This package connects the existing REPLY MONET AI LAB frontend to Groq's OpenAI-compatible chat-completions endpoint. API keys stay server-side.


## Render setup
- Repository root: this project folder (contains `server.js`, `package.json`, `public/`)
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Instance: Free (if available for your account/region)

## Environment variables (Render → Environment)
- `GROQ_API_KEY` = your Groq secret API key (do not commit it)
- `GROQ_MODEL` = `openai/gpt-oss-120b`

Optional: `PORT` is supplied automatically by Render.

## Test endpoints
- `/api/health` gives backend configuration status. It does not test the upstream API key itself.
- AI generation uses `POST /api/generate`.

## Important limits
- The website's login, VIP, token display/payment flow and Library remain demo/browser-local features, not server-authenticated. Do not publicly market VIP as secured or payments as verified.
- Groq Free-tier limits can apply and models/availability can change. The chosen model may be unavailable for an account; change `GROQ_MODEL` to an eligible current Groq model in its dashboard if needed.
- Generated Lua has not been run in MonetLoader/game. Verify scripts in-game.
