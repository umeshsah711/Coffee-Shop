# MongoDB Atlas + Render + Vercel deployment

## 1. Create MongoDB Atlas database
1. Create a free cluster in MongoDB Atlas.
2. Under **Database Access**, create a database user and save its password.
3. Under **Network Access**, add the outbound access rule required by your hosting provider. For a simple Render setup, `0.0.0.0/0` is commonly used; protect the database with a strong database-user password. Prefer a narrower allowlist if your plan/provider supports stable outbound IPs.
4. Choose **Connect → Drivers → Node.js** and copy the `mongodb+srv://...` URI. Replace the password placeholder and add `/umesh_coffee_house` before the query string. URL-encode special characters in the password.

## 2. Deploy backend to Render
1. Push this project to GitHub.
2. In Render, create a **Blueprint** from the repository (or create a Web Service manually). The included `render.yaml` configures the backend with root directory `server`.
3. Set `MONGO_URI` to your Atlas URI. Set `OWNER_PASSWORD` to a strong password. Set `CLIENT_ORIGIN` to your deployed Vercel frontend origin, e.g. `https://your-site.vercel.app` (no trailing slash). Set `PUBLIC_BASE_URL` to the same frontend URL.
4. Deploy. Confirm `https://YOUR-RENDER-SERVICE.onrender.com/api/health` returns `{"status":"ok"}`.

## 3. Deploy frontend to Vercel
1. Import the same GitHub repository into Vercel. Set the **Root Directory** to `client`.
2. Build command: `npm run build`; output directory: `dist`.
3. Add environment variable `VITE_API_URL` with value `https://YOUR-RENDER-SERVICE.onrender.com/api`. Redeploy after adding it.

## 4. Local development
1. Copy `server/.env.example` to `server/.env`.
2. Put your Atlas connection string in `MONGO_URI`.
3. Keep `CLIENT_ORIGIN=http://localhost:5173` and `PUBLIC_BASE_URL=http://localhost:5173` locally.
4. Install dependencies in `server` and `client`, then run both dev servers as described in README.

**Security:** Never commit `server/.env` or share your Atlas URI, database password, owner password, or JWT secret. If any real credentials were included in a previously shared ZIP or Git repository, rotate them.
