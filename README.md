# GitDiagram
this is just a fork of original work by https://github.com/ahmedkhaleel2004

please checkout - https://github.com/ahmedkhaleel2004/gitdiagram

Turn any GitHub repository into an interactive diagram for visualization in seconds.

You can also replace `hub` with `diagram` in any Github URL to access its diagram.

## 🚀 Features

- 👀 **Instant Visualization**: Convert any GitHub repository structure into a system design / architecture diagram
- 🎨 **Interactivity**: Click on components to navigate directly to source files and relevant directories
- 🤖 **Copilot Native**: Now integrated with the **GitHub Copilot SDK**, allowing for seamless integration with GitHub's AI ecosystem
- ⚡ **Fast Generation**: Powered by Vercel AI SDK and GPT-5-family models
- 🖼️ **Export Options**: Copy Mermaid code or download the generated diagram as PNG

## ⚙️ Tech Stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS, ShadCN
- **Backend**: FastAPI (Railway) or Next.js Route Handlers
- **AI Infrastructure**: GitHub Copilot SDK, Vercel AI SDK (`ai`), OpenAI
- **Storage**: Cloudflare R2 (diagram artifacts) + Upstash Redis (quota and failure summaries)
- **Deployment**: Vercel (frontend) + Railway (backend)

## 🧭 Production Architecture

- **Vercel** serves the Next.js frontend
- **Railway** runs the long-lived FastAPI generation backend in production
- **GitHub Copilot SDK** handles AI orchestration in the Next.js backend
- **Cloudflare R2** stores successful diagram artifacts
- **Upstash Redis** stores complimentary quota state and short-lived terminal failure summaries

## 🔄 Generation Backends

GitDiagram supports two generation backends:
- `fastapi`: external FastAPI service
- `next`: in-repo Next.js Route Handlers using the **GitHub Copilot SDK** and **Vercel AI SDK**

## 🛠️ Self-hosting / Local Development

For exact tool versions, machine setup, and verification, see `docs/dev-setup.md`.

1. Clone the repository

```bash
git clone https://github.com/arunsk97/gitdigram_fork.git
cd gitdigram
```

2. Install dependencies

```bash
bun install
```

This installs the core dependencies, including `@copilot-extensions/preview-sdk` and `ai`.

3. Install backend FastAPI-side dependencies (Optional)

```bash
bun run install:backend
```

4. Set up environment variables (create .env)

```bash
cp .env.example .env
```

Ensure `OPENAI_API_KEY` is set, or configure the Copilot SDK parameters.

5. Run the frontend

```bash
bun run dev
```

You can now access the website at `localhost:3000`. Set `NEXT_PUBLIC_GENERATION_BACKEND=next` in your `.env` to use the new Copilot SDK-powered backend handler.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgements

Shoutout to [Romain Courtois](https://github.com/cyclotruc)'s [Gitingest](https://gitingest.com/) for inspiration and styling
