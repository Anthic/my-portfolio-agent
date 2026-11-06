# AI agent deployment settings

The portfolio frontend and agent API are separate projects. Configure these variables in the deployment dashboards and locally.

## `new-portfolio` frontend

- `NEXT_PUBLIC_AI_AGENT_API_URL`: deployed agent API origin, such as `https://agent.example.com`. Do not include `/api` at the end.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: Cloudflare Turnstile site key. Set it only when Turnstile is enabled on the API.

Set these before building Next.js because `NEXT_PUBLIC_*` values are embedded in the browser bundle.

## `my-ai-agent-portfolio` API

- `FRONTEND_ORIGINS`: comma-separated exact frontend origins, including scheme, such as `https://portfolio.example.com`.
- `TURNSTILE_SECRET`: matching Cloudflare Turnstile secret. Configure it together with the frontend site key.
- Configure at least one of `GROQ_API_KEY` or `GEMINI_API_KEY`.

The API uses Groq first when configured and Gemini as fallback. Redis is needed for shared production rate limits and session memory; a process-local fallback is not shared across serverless instances.
