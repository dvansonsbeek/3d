# @essrt/fixtures — golden masters

What the tree does **today**, pinned bit-exact. A fixture here answers one question: did a change alter behaviour? It must stay green, always; a red fixture means the change moved a value, and the only honest responses are to attribute the move or to re-record it deliberately, saying so in the commit message. A re-record with no explanation is indistinguishable from silently accepting a regression.

## regression/

- `tools-lib.json` — the Node engine (`tools/lib`, referentially transparent): the anchors, the mean day of date at −5/−1/0/+1/+5 Ma, the ΔT stack's terms at J2000, the cardinal instants. 724 values. Recorder: `tools/fixtures/record-tools-lib.mjs`.
- `wander-window-baseline.json` — the quantities most sensitive to the Earth clock, on the grid where a re-expression can hurt: the ±26-kyr window in which the apsidal period wanders eightfold and the of-date precession period wobbles ±2 %, plus the deep-time anchors the falsification legs rest on, plus the planets' spin channel. 1,042 values, disjoint from `tools-lib.json`. Recorder: `tools/fixtures/record-wander-window-baseline.mjs` (a bare `createModel()` on purpose: it pins the package's own closed-form surfaces and the one-source movement it builds itself — a behaviour pin, not a published value; the registry, API, MCP and simulator pass the governed series).
- `script-js.json` — the browser monolith: `f(Y)` over a year grid, read through the `window.__test__` surface. The tier that guards `src/script.js`; without it "the extraction changed nothing" is unverifiable for a 38,900-line file.
- `surface-rows.json` — every Planet Info row of every body and the Predictions panel's live fields at seven epochs to the genesis edge (value, unit and class), read by the browser `surface-rows` test.
- `solar-window-1980-2020.csv` — the solar-measurements exporter's rows for 1983..2020 (the window after its warm-up; six events a year), as `npm run fit:6a2` writes them: the Step-6a instrument's own output, compared bit-exactly by `check:csv-smoke:short` in the chain — the gate that had never run on the runner while its reference was the gitignored 2 h 24 m file. Recorder: `node test/csv-window-smoke.test.mjs --windows 1980:2020 --write`; re-record only when the frame of date moves deliberately.

Both Node recorders check by default and re-record under `--write`; the browser goldens re-record through `npm run build && node test/browser/snapshot.test.mjs --write`. Every one is fail-proven by a planted 1-ULP change (`ESSRT_WANDER_PLANT=1` for the wander-window baseline; the plant variables per gate are listed in doc 111 §2).

```sh
node tools/fixtures/record-tools-lib.mjs --write
node tools/fixtures/record-wander-window-baseline.mjs --write
npm run build && node test/browser/snapshot.test.mjs --write
```

## The trap this package exists to avoid

`Verify at J2000: 0.0000″` is a **tautology**, not validation — it re-evaluates
at the anchor it was derived from. It read clean while a shipped formula was
0.2247″ off across 335,318 rows. Fixtures here record values **away** from the
anchor for that reason.
