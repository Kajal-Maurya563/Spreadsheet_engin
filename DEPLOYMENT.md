# Deployment Instructions

## Local Development

1. Install dependencies:

   ```sh
   npm install
   npm run dev
   ```

2. Open the local URL printed by Vite, usually:

   ```text
   http://localhost:5173/
   ```

## Build

```sh
npm run build
```

The production files are generated in `dist`.

## Deploy to Vercel

1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com/) and import your repository.
3. Keep the project root as the repository root.
4. Keep the build command as `npm run build`.
5. Keep the output directory as `dist`.
6. Deploy.

## Deploy to Netlify

1. Push your code to GitHub.
2. Go to [netlify.com](https://netlify.com/) and import your repository.
3. Keep the base directory as the repository root.
4. Set the build command to `npm run build`.
5. Set the publish directory to `dist`.
6. Deploy.

---

- All spreadsheet logic is client-side.
- For custom domains, follow Vercel/Netlify docs.
