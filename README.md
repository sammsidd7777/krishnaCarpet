# Krishna Carpet & Flooring — Frontend Application

React + Vite editorial web application for **Krishna Enterprises** (carpets, modular carpet tiles, wooden, SPC, and vinyl flooring), integrated with the Node.js + Express + MongoDB backend API.

## Architecture & Environment Separation

### Public Frontend Configuration
- **Backend API Base URL**: Configured via `VITE_API_BASE_URL` and centralized in `src/config/apiConfig.ts`. Local development uses `/api` through the Vite proxy; Netlify sets the production URL in `netlify.toml`.
- **Local backend proxy**: `BACKEND_URL` in `.env.development` targets the local Express backend (default port `5000`) for API, upload, and Socket.IO requests.
- **Public Business Contact Details**: Centralized in `src/config/businessContact.ts`. Because phone numbers, WhatsApp links, and business email addresses are intentionally displayed on the public website, do **not** store them as secret environment variables in Netlify.

### Private Backend Credentials (Server-Only)
All confidential credentials must remain strictly on the backend server (`process.env` on Render) and must **never** be prefixed with `VITE_` or added to Netlify frontend environment settings:
- `MONGO_URI`
- `JWT_SECRET`
- `GEMINI_API_KEY`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ALLOWED_ORIGINS`

## Local Development

1. Start the API backend in `../krishnaBD` (`npm install`, then `npm run dev`).
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Run assistant server contract tests:
   ```bash
   npm run test:assistant
   ```

## Production Build (Netlify)

```bash
npm run build
```

Vite outputs the static bundle to `dist/`, with SPA routing and security headers configured in `netlify.toml`.
Netlify should use this frontend repository as the base directory, `npm run build` as the build command, and `dist` as the publish directory. `VITE_API_BASE_URL` is a public build-time setting; keep all credentials and private keys on the backend.
