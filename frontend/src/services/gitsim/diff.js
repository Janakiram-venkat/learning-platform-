// Line diffs for the Git simulator: the unified diffs `git diff` prints, the
// insertion/deletion counts in commit summaries, and the three-way line merge
// behind `git merge`. Lesson files are a few lines long, so a plain LCS table
// is plenty; no need for Myers.

/** Split file content into lines, dropping the empty piece after a final \n. */
export function splitLines(content) {
  if (content == null || content === '') return [];
  const lines = content.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

export function joinLines(lines) {
  return lines.length ? lines.join('\n') + '\n' : '';
}

/**
 * Pairs [i, j] of lines that stay the same between a and b (a longest common
 * subsequence), in increasing order of both indexes.
 */
export function matchLines(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const pairs = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** The edit script from a to b: ops of ' ' (keep), '-' (remove), '+' (add). */
export function editScript(a, b) {
  const ops = [];
  let i = 0, j = 0;
  for (const [pi, pj] of [...matchLines(a, b), [a.length, b.length]]) {
    while (i < pi) ops.push({ op: '-', text: a[i++], ai: i - 1 });
    while (j < pj) ops.push({ op: '+', text: b[j++], bj: j - 1 });
    if (pi < a.length) ops.push({ op: ' ', text: a[pi], ai: pi, bj: pj });
    i = pi + 1; j = pj + 1;
  }
  return ops;
}

/** How many lines were added and removed going from content a to content b. */
export function countChanges(a, b) {
  let ins = 0, del = 0;
  for (const o of editScript(splitLines(a), splitLines(b))) {
    if (o.op === '+') ins++;
    else if (o.op === '-') del++;
  }
  return { ins, del };
}

/** Unified-diff hunks (with the usual 3 lines of context) as printable lines. */
export function hunks(a, b, context = 3) {
  const la = splitLines(a), lb = splitLines(b);
  const ops = editScript(la, lb);
  const out = [];
  let k = 0;
  let prevEnd = 0;
  while (k < ops.length) {
    if (ops[k].op === ' ') { k++; continue; }
    // Grow a hunk around this change, swallowing later changes that sit
    // within 2 * context unchanged lines of it.
    const start = Math.max(prevEnd, k - context);
    let end = k;
    let lastChange = k;
    while (end < ops.length) {
      if (ops[end].op !== ' ') lastChange = end;
      else if (end - lastChange > context * 2) break;
      end++;
    }
    end = Math.min(ops.length, lastChange + context + 1);

    const slice = ops.slice(start, end);
    // Position of the hunk in each file: count lines before `start`.
    let aStart = 0, bStart = 0;
    for (let x = 0; x < start; x++) {
      if (ops[x].op !== '+') aStart++;
      if (ops[x].op !== '-') bStart++;
    }
    const aLen = slice.filter((o) => o.op !== '+').length;
    const bLen = slice.filter((o) => o.op !== '-').length;
    const range = (s, len) => (len === 1 ? `${s + 1}` : `${len === 0 ? s : s + 1},${len}`);
    out.push(`@@ -${range(aStart, aLen)} +${range(bStart, bLen)} @@`);
    for (const o of slice) out.push(`${o.op}${o.text}`);
    k = end;
    prevEnd = end;
  }
  return out;
}

/**
 * Three-way merge of one file, the diff3 way: walk the base, and wherever
 * ours and theirs both kept a base line in place, that line is a fixed point.
 * Between fixed points, take whichever side changed; if both changed the same
 * stretch differently, write conflict markers.
 */
export function merge3(base, ours, theirs, oursLabel, theirsLabel) {
  const b = splitLines(base), o = splitLines(ours), t = splitLines(theirs);
  const mo = new Map(matchLines(b, o));
  const mt = new Map(matchLines(b, t));
  const out = [];
  let conflict = false;
  let ib = 0, io = 0, it = 0;

  const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
  const resolve = (cb, co, ct) => {
    if (same(co, cb)) out.push(...ct);
    else if (same(ct, cb)) out.push(...co);
    else if (same(co, ct)) out.push(...co);
    else {
      conflict = true;
      out.push(`<<<<<<< ${oursLabel}`, ...co, '=======', ...ct, `>>>>>>> ${theirsLabel}`);
    }
  };

  for (;;) {
    let sync = -1;
    for (let i = ib; i < b.length; i++) {
      if (mo.has(i) && mt.has(i)) { sync = i; break; }
    }
    if (sync === -1) {
      resolve(b.slice(ib), o.slice(io), t.slice(it));
      break;
    }
    resolve(b.slice(ib, sync), o.slice(io, mo.get(sync)), t.slice(it, mt.get(sync)));
    out.push(b[sync]);
    ib = sync + 1; io = mo.get(sync) + 1; it = mt.get(sync) + 1;
  }
  return { content: joinLines(out), conflict };
}
