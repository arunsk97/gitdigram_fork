# GitDiagram (GitHub Copilot Extension)

Turn any GitHub repository into an interactive diagram for visualization in seconds. GitDiagram is now a native **GitHub Copilot Extension**, allowing you to generate architecture diagrams directly from your GitHub Copilot Chat.

This is a fork of the original work by [ahmedkhaleel2004](https://github.com/ahmedkhaleel2004/gitdiagram).

## 🚀 Features

- 👀 **Instant Visualization**: Convert any GitHub repository structure into a system design / architecture diagram.
- 🎨 **Interactivity**: Click on components to navigate directly to source files and relevant directories.
- 🤖 **Copilot Native**: Strictly utilizes the **GitHub Copilot SDK** for AIA orchestration and protocol compliance (Ack/Text/Done events).
- ⚡ **Next.js Native**: No external backend required for the core generation pipeline.

## 🛠️ Local Development & Copilot Integration

### 1. Clone the repository

```bash
git clone https://github.com/arunsk97/gitdigram_fork.git
cd gitdigram
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Set the following variables:
- `GITHUB_TOKEN`: Your GitHub personal access token (required for request verification).
- `AI_PROVIDER`: Set to `copilot`.
- `NEXT_PUBLIC_GENERATION_BACKEND`: Set to `next`.

### 4. Run the application

```bash
npm run dev
```

The application is now running at `http://localhost:3000`.

### 5. GitHub Copilot Extension Setup

To test GitDiagram as an extension in your Copilot Chat:

1. **Expose Localhost**: Use a tool like **ngrok** to create a public URL for your local server:
   ```bash
   ngrok http 3000
   ```
2. **Register GitHub App**:
   - Go to your GitHub Settings > Developer Settings > GitHub Apps > New GitHub App.
   - Set **Homepage URL** to your ngrok URL.
   - Under **Copilot**, enable "Copilot Agent" and set the **Agent URL** to `https://<your-ngrok-url>/api/generate/stream`.
   - Set **Pre-verification URL** (if needed) to your ngrok URL.
3. **Permissions**:
   - Enable `Account permissions > Copilot Chat` to "Read-only".
4. **Install App**: Install the app on your account/organziation.
5. **Chat**: Open GitHub Copilot Chat and type `@your-app-name arunsk97/gitdigram_fork` to generate a diagram!

## 🧭 Project Architecture

- **Next.js Route Handlers**: Handles the generation pipeline via the Copilot SDK.
- **GitHub Copilot SDK**: Manages AI streams and protocol events.
- **Vercel AI SDK**: Provides the underlying streaming infrastructure.
- **Mermaid.js**: Renders the final interactive diagrams.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgements

- [ahmedkhaleel2004](https://github.com/ahmedkhaleel2004/gitdiagram) for the original GitDiagram project.
- [Gitingest](https://gitingest.com/) for inspiration and styling.
