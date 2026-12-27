# React + Vite

## API configuration

During local development, `/api` requests are proxied by Vite to `VITE_API_URL`, or to `http://localhost:5000` when it is unset. Production builds use the same origin for `/api` requests unless `VITE_API_URL` is set.

If the frontend and backend are hosted separately, set `VITE_API_URL` to the deployed backend base URL in the frontend hosting environment before building. Set the backend's `CLIENT_URL` to the deployed frontend origin so its CORS policy allows requests.

## Deploying frontend and backend to Vercel

Deploy the folders as two separate Vercel projects:

1. Create the backend project with the repository root directory set to `backend`. Add `MONGODB_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and `CLIENT_URL` to its Vercel environment variables. Set `CLIENT_URL` to the frontend project's production URL.
2. Create the frontend project with the repository root directory set to `frontend`. Add `VITE_API_URL` with the backend project's production URL, then deploy or redeploy so Vite includes it in the production build.
3. Redeploy the backend after setting `CLIENT_URL`, and redeploy the frontend after setting `VITE_API_URL`. Vercel environment variable changes require a new deployment.

The Vercel configuration files in each folder provide the backend function routing and frontend SPA fallback. Use the `.env.example` files as local references only; add real keys and connection strings in Vercel's project settings, never in committed files.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
