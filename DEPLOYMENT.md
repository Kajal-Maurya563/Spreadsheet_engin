# Deployment Instructions

## Local Development
1. Install dependencies:
   ```sh
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:5173/ in your browser.

2. (Optional) Backend placeholder:
   ```sh
   cd backend
   npm install
   node index.js
   ```

## Deploy to Vercel
1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com/) and import your repository.
3. Set the root directory to `frontend` during setup.
4. Deploy. (No backend needed for spreadsheet logic.)

## Deploy to Netlify
1. Push your code to GitHub.
2. Go to [netlify.com](https://netlify.com/) and import your repository.
3. Set the build command to `npm run build` and publish directory to `dist` (in `frontend`).
4. Set the root directory to `frontend` if prompted.
5. Deploy.

---

- All spreadsheet logic is client-side. Backend is for future extensibility only.
- For custom domains, follow Vercel/Netlify docs.
