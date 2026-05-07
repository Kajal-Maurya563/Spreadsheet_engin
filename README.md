# Spreadsheet Engine with Formula Evaluation

A React + TypeScript spreadsheet engine for Task 2. The app provides a 10 x 10 editable grid,
formula evaluation, dependency recalculation, and circular-reference detection entirely on the
client side.

## Features

- 10 x 10 spreadsheet grid with columns A-J and rows 1-10
- Direct entry for numbers, text, and formulas that start with `=`
- Formula support for `+`, `-`, `*`, `/`, parentheses, and multiple cell references
- Automatic recalculation when referenced cells change
- Dependency graph with downstream-only recalculation for affected cells
- Circular reference detection with `#CIRCULAR`
- Graceful formula/reference errors with `#ERROR`
- Responsive spreadsheet UI with horizontal scrolling on small screens

## Requirement Coverage

- React client-side app with no backend requirement
- 10 x 10 editable grid using cell labels A1 through J10
- Numeric values, text values, and formulas starting with `=`
- Arithmetic formulas with cell references and parentheses
- Dependency tracking so chained references update automatically
- Circular reference protection that prevents infinite loops
- Isolated error display for invalid formulas and unknown references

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
src/        React + TypeScript spreadsheet app
public/     Static assets
dist/       Production build output, generated after `npm run build`
```

The spreadsheet logic lives in `src/App.tsx`. All formula parsing and recalculation is
client-side, so no backend service is required.

## Install And Run

Prerequisites: Node.js 18 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173/
```

## Build

```sh
npm run build
```

The production files are generated in `dist`.

## Preview Production Build

```sh
npm run preview
```

## Deploy

Deploy the repository root.

### Vercel

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Keep the root directory as the repository root.
4. Keep the build command as `npm run build`.
5. Keep the output directory as `dist`.
6. Deploy.

### Netlify

1. Push the repository to GitHub.
2. Import the repository in Netlify.
3. Keep the base directory as the repository root.
4. Set the build command to `npm run build`.
5. Set the publish directory to `dist`.
6. Deploy.

## Notes

- Unknown or out-of-grid references such as `A11` produce `#ERROR`.
- Formula references to text values also produce `#ERROR`.
- Blank referenced cells are treated as `0`, matching common spreadsheet behavior for arithmetic.
