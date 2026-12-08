# AI Support Bot

Multi-tenant support chat with FAQ matching, Groq replies, and a small admin UI for FAQs.

## Configuration

Copy the example environment file and fill in your own values. `.env` is gitignored and must not be committed.

```bash
cp .env.example .env
```

Required:

- `MONGODB_URI` — MongoDB connection string
- `GROQ_API_KEY` — Groq API key used for chat replies
- `ADMIN_API_KEY` — secret required in the `x-admin-key` header on admin FAQ routes

The server exits on startup if any required variable is missing or empty.

Optional:

- `OPENAI_API_KEY` — only needed when calling the OpenAI helper in `services/openaiService.js`
- `SLACK_WEBHOOK_URL` — Slack incoming webhook. Notifications are skipped when it is unset
- `PORT` — HTTP port (default `5000`)
- `FRONTEND_ORIGIN` — extra browser origin allowed by CORS
- `DEFAULT_TENANT_KEY` — tenant used when the `x-tenant-key` header is absent (default `default`)
- `PLAN_CHAT_LIMIT` — monthly chat limit per tenant (default `1000`)

## Run

```bash
npm install
npm start
```

The UI is served at `http://localhost:5000`. Admin FAQ management is at `/admin.html`.
