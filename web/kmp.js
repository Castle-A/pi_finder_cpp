/** The search of src/kmp.hpp once more, written down step by step for the animation. Times in seconds. */
const READ = 0.34, FALL = 0.55, HOLD = 3.2;

function borders(pattern) {
  const border = [0];
  for (let i = 1, length = 0; i < pattern.length; i++) {
    while (length > 0 && pattern[i] !== pattern[length]) length = border[length - 1];
    if (pattern[i] === pattern[length]) length++;
    border[i] = length;
  }
  return border;
}

/** Runs KMP over `text` and notes every single step, as KMP::feed does it. */
export function trace(pattern, text) {
  const border = borders(pattern);
  const steps = [];
  let matched = 0, time = 0.6;
  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== pattern[matched]) {
      const kept = border[matched - 1];
      steps.push({ kind: "fall", i, from: matched, matched: kept, time });
      matched = kept;
      time += FALL;
    }
    const right = text[i] === pattern[matched];
    if (right) matched++;
    steps.push({ kind: right ? "match" : "miss", i, from: matched - right, matched, time });
    time += READ;
    if (matched === pattern.length) return { border, steps, found: i, end: time + HOLD };
  }
  return { border, steps, found: -1, end: time + HOLD };
}

/** Which digit each comparison looks at: first for the search that tries every place anew, then for KMP. */
export function reads(pattern, text) {
  const simple = [], kmp = [];
  search: for (let start = 0; start + pattern.length <= text.length; start++) {
    for (let i = 0; i < pattern.length; i++) {
      simple.push(start + i);
      if (text[start + i] !== pattern[i]) continue search;
    }
    break;
  }
  const border = borders(pattern);
  for (let i = 0, matched = 0; i < text.length && matched < pattern.length; i++) {
    kmp.push(i);
    while (matched > 0 && text[i] !== pattern[matched]) {
      matched = border[matched - 1];
      kmp.push(i);
    }
    if (text[i] === pattern[matched]) matched++;
  }
  return [simple, kmp];
}
