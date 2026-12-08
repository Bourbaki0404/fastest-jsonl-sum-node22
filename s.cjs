'use strict';
const fs = process.getBuiltinModule('fs');

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = fs.readdirSync(inputDir);
const inName = files.length === 1 ? files[0] : files.find((f) => f.endsWith('.in'));
const outPath = outputDir + '/' + inName.slice(0, -3) + '.out';
const buf = fs.readFileSync(inputDir + '/' + inName);
const len = buf.length;

const NEEDLE = Buffer.from('"amount"');
let sumBig = 0n;
let sumLo = 0;
let count = 0;

let scanPos = 0;
while (scanPos < len) {
  const hit = buf.indexOf(NEEDLE, scanPos);
  if (hit === -1) break;

  // In valid JSON, an unescaped '"' cannot appear inside a string, and a closing '"'
  // cannot be followed by 'a'. Thus if buf[hit - 1] !== 92 ('\\'), buf[hit..hit+8] is
  // guaranteed to be a complete JSON string token "amount". It is the key "amount" iff
  // the first non-space byte after it is ':' (58).
  if (hit > 0 && buf[hit - 1] === 92) {
    scanPos = hit + 8;
    continue;
  }

  let p = hit + 8;
  while (p < len && buf[p] === 32) p++;
  if (p >= len || buf[p] !== 58) {
    scanPos = p;
    continue;
  }

  // Advance past ':' and optional spaces to the value
  p++;
  while (p < len && buf[p] === 32) p++;
  if (p < len) {
    let neg = 0;
    let b = buf[p];
    if (b === 45) {
      neg = 1;
      p++;
      b = p < len ? buf[p] : 0;
    }
    if (b >= 48 && b <= 57) {
      let v = b - 48;
      while (++p < len) {
        b = buf[p];
        if (b < 48 || b > 57) break;
        v = v * 10 + (b - 48);
      }
      // Reject fractions ('.' = 46) or exponents ('e' = 101, 'E' = 69)
      if (p === len || (b !== 46 && b !== 101 && b !== 69)) {
        const signed = neg ? -v : v;
        if (signed > 2250000000000000 || signed < -2250000000000000) {
          sumBig += BigInt(signed);
        } else {
          sumLo += signed;
          if (sumLo > 4500000000000000 || sumLo < -4500000000000000) {
            sumBig += BigInt(sumLo);
            sumLo = 0;
          }
        }
        count++;
      }
    }
  }

  // Key "amount" cannot appear twice on one line: jump straight past '\n' via SIMD memchr
  const nl = buf.indexOf(10, p);
  if (nl === -1) break;
  scanPos = nl + 1;
}

if (sumLo !== 0) sumBig += BigInt(sumLo);
fs.writeFileSync(outPath, sumBig.toString() + ' ' + count + '\n');
