# Spreadsheet Engine with Formula Evaluation

A React + TypeScript spreadsheet engine for Task 2. The app provides a 10 x 10 editable grid,
formula evaluation, dependency recalculation, and circular-reference detection entirely on the
client side.

## Features

- 10 x 10 spreadsheet grid with columns A-J and rows 1-10
- Direct entry for numbers, text, and formulas that start with `=`
- Formula support for `+`, `-`, `*`, `/`, parentheses, and multiple cell references
- Automatic recalculation when referenced cells change
- Circular reference detection with `#CIRCULAR`
- Graceful formula/reference errors with `#ERROR`
- Responsive spreadsheet UI with horizontal scrolling on small screens

## Example Inputs

```text
A1: 5
B1: =A1 + 3
C1: =B1 * 2
```

Changing `A1` to `10` updates `B1` to `13` and `C1` to `26`.

```text
A2: =B2
B2: =A2
```

Both cells display `#CIRCULAR`.

## Project Structure

```text
frontend/   React + Vite + TypeScript app
backend/    Placeholder Express folder, not required for this task
```

The spreadsheet logic lives in `frontend/src/App.tsx`. The backend does not need to run because
all formula parsing and recalculation is client-side.

## Install And Run

Prerequisites: Node.js 18 or newer.

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173/
```

## Build

```sh
cd frontend
npm run build
```

The production files are generated in `frontend/dist`.

## Preview Production Build

```sh
cd frontend
npm run preview
```

## Deploy

Only the `frontend` folder needs to be deployed.

### Vercel

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Set the root directory to `frontend`.
4. Keep the build command as `npm run build`.
5. Keep the output directory as `dist`.
6. Deploy.

### Netlify

1. Push the repository to GitHub.
2. Import the repository in Netlify.
3. Set the base directory to `frontend`.
4. Set the build command to `npm run build`.
5. Set the publish directory to `frontend/dist` or `dist` when the base directory is already `frontend`.
6. Deploy.

## Notes

- Unknown or out-of-grid references such as `A11` produce `#ERROR`.
- Formula references to text values also produce `#ERROR`.
- Blank referenced cells are treated as `0`, matching common spreadsheet behavior for arithmetic.
