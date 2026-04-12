# Local Development Setup

GitDiagram now favors the **Next.js-native pipeline** powered by the **GitHub Copilot SDK**. This simplifies local development as it removes the need for a separate FastAPI backend for core generation.

## 1) Install tool versions

Recommended versions:
- Node.js: `v20.x` or later
- npm: `v10.x` or later
- Docker: latest stable (optional, for FastAPI parity testing)

Install/check:

```bash
node --version
npm --version
```

## 2) Install dependencies

```bash
npm install
```

This installs all core dependencies, including `@copilot-extensions/preview-sdk` and `ai`.

## 3) Configure environment variables

```bash
cp .env.example .env
```

Set the following in `.env`:

- `GITHUB_TOKEN`: Your GitHub Personal Access Token (required for Copilot Extension request verification).
- `AI_PROVIDER`: `copilot`
- `NEXT_PUBLIC_GENERATION_BACKEND`: `next`

### Optional (for full production parity)
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

If these are missing, GitDiagram will operate in a "read-only/empty" state locally, which is sufficient for UI and generation testing.

## 4) Start local development

```bash
npm run dev
```

The application is now running at `http://localhost:3000`.

## 5) Testing as a Copilot Extension

To test the integration within GitHub Copilot Chat:

1. **Public Tunnel**: Use `ngrok` to expose your local port:
   ```bash
   ngrok http 3000
   ```
2. **GitHub App Registration**:
   - Register a new GitHub App in your developer settings.
   - Enable **Copilot Agent**.
   - Set the Agent URL to `https://<your-ngrok-url>/api/generate/stream`.
3. **Verification**: Once installed, you can trigger generation directly from Chat using `@your-app-name <repo-owner>/<repo-name>`.

## 6) Verification commands

Run baseline checks:

```bash
npm run check
npm run build
```

If these pass, your local environment is ready!
