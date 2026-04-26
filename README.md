# SkillForge

Standalone React + Supabase app for skill discovery, assessment, mentor marketplace work, and AI-guided career support.

## AI Provider Setup

This project no longer depends on Lovable services. The Supabase Edge Functions use an OpenAI-compatible Chat Completions API that you control.

Required Supabase function secret:

- `AI_API_KEY`

Optional Supabase function secrets:

- `AI_BASE_URL`
  Default: `https://api.openai.com/v1`
- `AI_CHAT_MODEL`
  Default: `gpt-4o-mini`
- `AI_ASSESS_MODEL`
  Default: `gpt-4o-mini`

Example with OpenAI:

```bash
supabase secrets set AI_API_KEY=your_openai_api_key
supabase secrets set AI_CHAT_MODEL=gpt-4o-mini
supabase secrets set AI_ASSESS_MODEL=gpt-4o-mini
```

If you use another OpenAI-compatible provider, also set:

```bash
supabase secrets set AI_BASE_URL=https://your-provider.example/v1
```

After updating secrets, redeploy the functions:

```bash
supabase functions deploy chat
supabase functions deploy assess
```
