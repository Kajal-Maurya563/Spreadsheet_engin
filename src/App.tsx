import { useMemo, useRef, useState } from 'react';
import './App.css';

const COLS = 10;
const ROWS = 10;
const COL_LABELS = Array.from({ length: COLS }, (_, index) => String.fromCharCode(65 + index));
const ROW_LABELS = Array.from({ length: ROWS }, (_, index) => String(index + 1));
const ALL_CELL_IDS = COL_LABELS.flatMap((col) => ROW_LABELS.map((row) => `${col}${row}`));
const CELL_REF_PATTERN = /\b[A-Z]+[1-9][0-9]*\b/g;
const VALID_CELL_REF_PATTERN = /^[A-J](?:[1-9]|10)$/;

type CellId = string;

type CellState = {
  input: string;
  value: string;
  dependencies: CellId[];
};

type GridState = Record<CellId, CellState>;

type GraphState = {
  dependenciesByCell: Record<CellId, CellId[]>;
  dependentsByCell: Record<CellId, CellId[]>;
  unknownRefsByCell: Set<CellId>;
};

const getCellId = (colIndex: number, rowIndex: number) => `${COL_LABELS[colIndex]}${ROW_LABELS[rowIndex]}`;

const formatResult = (result: number) => {
  if (!Number.isFinite(result)) return '#ERROR';
  return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(8)));
};

const extractReferences = (formulaBody: string) => {
  const refs = new Set<CellId>();
  const unknownRefs = new Set<CellId>();

  for (const match of formulaBody.toUpperCase().matchAll(CELL_REF_PATTERN)) {
    const ref = match[0];
    if (VALID_CELL_REF_PATTERN.test(ref)) {
      refs.add(ref);
    } else {
      unknownRefs.add(ref);
    }
  }

  return { refs: [...refs], unknownRefs: [...unknownRefs] };
};

const evaluateExpression = (
  expression: string,
  dependencies: CellId[],
  values: Record<CellId, string>,
) => {
  let hasReferencedError = false;

  const replaced = expression.toUpperCase().replace(CELL_REF_PATTERN, (ref) => {
    if (!VALID_CELL_REF_PATTERN.test(ref)) {
      hasReferencedError = true;
      return 'NaN';
    }

    const value = values[ref] ?? '';
    if (value.startsWith('#')) {
      hasReferencedError = true;
      return 'NaN';
    }

    if (value.trim() === '') return '0';

    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      hasReferencedError = true;
      return 'NaN';
    }

    return String(numericValue);
  });

  if (hasReferencedError || dependencies.some((ref) => values[ref]?.startsWith('#CIRCULAR'))) {
    return '#ERROR';
  }

  if (!/^[\d+\-*/().\s]+$/.test(replaced)) return '#ERROR';

  try {
    const result = Function(`"use strict"; return (${replaced});`)();
    return typeof result === 'number' ? formatResult(result) : '#ERROR';
  } catch {
    return '#ERROR';
  }
};

const buildGraph = (inputs: Record<CellId, string>): GraphState => {
  const dependenciesByCell: Record<CellId, CellId[]> = {};
  const dependentsByCell: Record<CellId, CellId[]> = Object.fromEntries(
    ALL_CELL_IDS.map((id) => [id, []]),
  ) as Record<CellId, CellId[]>;
  const unknownRefsByCell = new Set<CellId>();

  for (const id of ALL_CELL_IDS) {
    const input = inputs[id] ?? '';
    if (!input.trim().startsWith('=')) {
      dependenciesByCell[id] = [];
      continue;
    }

    const { refs, unknownRefs } = extractReferences(input.trim().slice(1));
    dependenciesByCell[id] = refs;
    refs.forEach((ref) => dependentsByCell[ref].push(id));
    if (unknownRefs.length > 0) unknownRefsByCell.add(id);
  }

  return { dependenciesByCell, dependentsByCell, unknownRefsByCell };
};

const detectCircularCells = (dependenciesByCell: Record<CellId, CellId[]>) => {
  const circularCells = new Set<CellId>();
  const visiting = new Set<CellId>();
  const visited = new Set<CellId>();

  const markCycle = (path: CellId[], repeatedCell: CellId) => {
    const cycleStart = path.indexOf(repeatedCell);
    path.slice(cycleStart).forEach((id) => circularCells.add(id));
  };

  const visit = (id: CellId, path: CellId[]) => {
    if (visiting.has(id)) {
      markCycle(path, id);
      return;
    }
    if (visited.has(id)) return;

    visiting.add(id);
    for (const dep of dependenciesByCell[id] ?? []) visit(dep, [...path, dep]);
    visiting.delete(id);
    visited.add(id);
  };

  ALL_CELL_IDS.forEach((id) => visit(id, [id]));

  return circularCells;
};

const getAffectedCells = (editedCellId: CellId | undefined, dependentsByCell: Record<CellId, CellId[]>) => {
  if (!editedCellId) return new Set(ALL_CELL_IDS);

  const affectedCells = new Set<CellId>();
  const queue = [editedCellId];

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (affectedCells.has(id)) continue;

    affectedCells.add(id);
    queue.push(...dependentsByCell[id]);
  }

  return affectedCells;
};

const recalculateGrid = (
  inputs: Record<CellId, string>,
  previousGrid?: GridState,
  editedCellId?: CellId,
): GridState => {
  const { dependenciesByCell, dependentsByCell, unknownRefsByCell } = buildGraph(inputs);
  const circularCells = detectCircularCells(dependenciesByCell);
  const affectedCells = getAffectedCells(editedCellId, dependentsByCell);
  const values: Record<CellId, string> = Object.fromEntries(
    ALL_CELL_IDS.map((id) => [id, previousGrid?.[id]?.value ?? '']),
  ) as Record<CellId, string>;
  const resolved = new Set(ALL_CELL_IDS.filter((id) => !affectedCells.has(id)));
  const resolving = new Set<CellId>();

  const resolveValue = (id: CellId): string => {
    if (resolved.has(id)) return values[id];
    if (circularCells.has(id) || resolving.has(id)) {
      values[id] = '#CIRCULAR';
      resolved.add(id);
      return values[id];
    }

    const input = inputs[id] ?? '';
    if (!input.trim().startsWith('=')) {
      values[id] = input;
      resolved.add(id);
      return values[id];
    }

    if (unknownRefsByCell.has(id)) {
      values[id] = '#ERROR';
      resolved.add(id);
      return values[id];
    }

    resolving.add(id);
    for (const dep of dependenciesByCell[id]) resolveValue(dep);
    resolving.delete(id);

    values[id] = evaluateExpression(input.trim().slice(1), dependenciesByCell[id], values);
    resolved.add(id);
    return values[id];
  };

  ALL_CELL_IDS.forEach(resolveValue);

  return Object.fromEntries(
    ALL_CELL_IDS.map((id) => [
      id,
      {
        input: inputs[id] ?? '',
        value: values[id] ?? '',
        dependencies: dependenciesByCell[id] ?? [],
      },
    ]),
  ) as GridState;
};

function App() {
  const [grid, setGrid] = useState<GridState>(() => recalculateGrid({}));
  const inputRefs = useRef<Record<CellId, HTMLInputElement | null>>({});

  const stats = useMemo(() => {
    const filled = ALL_CELL_IDS.filter((id) => grid[id].input.trim() !== '').length;
    const formulas = ALL_CELL_IDS.filter((id) => grid[id].input.trim().startsWith('=')).length;
    const errors = ALL_CELL_IDS.filter((id) => grid[id].value.startsWith('#')).length;

    return { filled, formulas, errors };
  }, [grid]);

  const handleInput = (cellId: CellId, value: string) => {
    setGrid((currentGrid) => {
      const inputs = Object.fromEntries(ALL_CELL_IDS.map((id) => [id, currentGrid[id].input]));
      inputs[cellId] = value;
      return recalculateGrid(inputs, currentGrid, cellId);
    });
  };

  return (
    <main className="app-shell">
      <section className="sheet-header" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">Task 2</p>
          <h1 id="page-title">Spreadsheet Formula Engine</h1>
          <p className="summary">
            Enter values or formulas in a 10 x 10 grid. References update automatically, invalid
            formulas stay isolated, and circular references are reported clearly.
          </p>
        </div>
        <div className="stat-strip" aria-label="Spreadsheet status">
          <span>
            <strong>{stats.filled}</strong> filled
          </span>
          <span>
            <strong>{stats.formulas}</strong> formulas
          </span>
          <span className={stats.errors > 0 ? 'has-errors' : ''}>
            <strong>{stats.errors}</strong> errors
          </span>
        </div>
      </section>

      <section className="formula-bar" aria-label="Supported formula examples">
        <span>=A1+B2</span>
        <span>=A1*2</span>
        <span>=(C1+D1)/3</span>
      </section>

      <section className="grid-panel" aria-label="Editable spreadsheet">
        <div className="grid-scroll">
          <table className="spreadsheet">
            <thead>
              <tr>
                <th className="corner-cell" aria-label="Cell labels" />
                {COL_LABELS.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROW_LABELS.map((row, rowIndex) => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  {COL_LABELS.map((_, colIndex) => {
                    const cellId = getCellId(colIndex, rowIndex);
                    const cell = grid[cellId];
                    const isFormula = cell.input.trim().startsWith('=');
                    const isError = cell.value.startsWith('#');

                    return (
                      <td key={cellId} className={isError ? 'error-cell' : ''}>
                        <label className="sr-only" htmlFor={cellId}>
                          {cellId}
                        </label>
                        <input
                          id={cellId}
                          ref={(element) => {
                            inputRefs.current[cellId] = element;
                          }}
                          className="cell-input"
                          value={cell.input}
                          onChange={(event) => handleInput(cellId, event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              const nextId = getCellId(colIndex, Math.min(rowIndex + 1, ROWS - 1));
                              inputRefs.current[nextId]?.focus();
                            }
                          }}
                          spellCheck={false}
                          autoComplete="off"
                        />
                        <div className={isFormula || isError ? 'cell-result visible' : 'cell-result'}>
                          {isFormula || isError ? cell.value : ''}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="notes-bar" aria-label="Error legend">
        <span>
          <strong>#CIRCULAR</strong> circular dependency
        </span>
        <span>
          <strong>#ERROR</strong> malformed formula, bad reference, or non-numeric input
        </span>
      </section>
    </main>
  );
}

export default App;
