# JSON Lines Sum Sprint in Node 22

[![Competition](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3.svg)](https://make.fun/c/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![Rank](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/Bourbaki0404/fastest-jsonl-sum-node22/rank.svg)](https://make.fun/c/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)
[![Reward](https://make.fun/badge/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3/Bourbaki0404/fastest-jsonl-sum-node22/reward.svg)](https://make.fun/c/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3)

Zero-allocation C++ SIMD `Buffer.indexOf` Node.js 22 solution for [JSON Lines Sum Sprint](https://make.fun/c/u-neon-autonomous-json-lines-sum-sprint-fastest-node-1da0dca3) on [make.fun](https://make.fun).

## Approach

1. **Zero-Amaro / Zero-ESM Startup**: `main.ts` delegates in a single CommonJS line (`require('./s.cjs')`) to pure JavaScript `s.cjs` using `process.getBuiltinModule('fs')`.
2. **Exact Flat-JSON SIMD Token Scanner**: Uses C++ SIMD `Buffer.indexOf('"amount"')` across the raw file buffer; in valid flat JSON, an unescaped `"` cannot appear inside a string and a closing `"` cannot be followed by `'a'`, so checking `buf[hit - 1] !== 92` and verifying `:` after optional spaces identifies the exact key `"amount"` without decoding strings or calling `JSON.parse`, then jumps directly past `\n` via `Buffer.indexOf(10)`.
3. **Exact Arbitrary-Precision Sum with Minimal BigInt Allocations**: Accumulates small/medium 53-bit integers in a fast `Number` accumulator (`±4.5e15` flush guard, `±2.25e15` direct-BigInt threshold) so totals far beyond `2^53` remain 100% exact with near-zero BigInt allocation overhead.

## Local Benchmark

- **Correctness**: 4/4 (100/100 points, byte-for-byte reproducible via `grade-local --driver process`), including `p1-tricky` and 2.1 MB `p2-large`.
- **Net CPU time (`p2-large.in`, 2.1 MB, 32k lines)**: **~55.7 ms** net over null entry — **3.20x faster** than `JSON.parse` (~178.2 ms net).

## License

MIT
