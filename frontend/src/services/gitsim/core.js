// The Git simulator's model: a tiny computer (a filesystem and a current
// folder), the repositories on it, and a pretend GitHub they can push to.
//
// Everything is plain data, rebuilt from scratch on every Run. Commits get
// SHA-1 ids from their contents and a fake clock that ticks one minute per
// commit, so the same script always prints the same hashes. That is what lets
// lesson examples show real-looking output and let projects be graded on it.

import { sha1, blobId } from './sha1.js';

export const HOME = '/home/student';
export const START_DIR = `${HOME}/project`;
export const GITHUB_USER = 'student';
const START_TIME = Date.UTC(2026, 9, 12, 9, 0, 0) / 1000;

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------

export function createWorld() {
  const world = {
    fs: new Map(),
    cwd: START_DIR,
    commits: new Map(),
    time: START_TIME,
    repos: new Map(),
    // The practice computer is already set up the way a new Git user is told
    // to set theirs up, so scripts can commit without three lines of config.
    globalConfig: new Map([
      ['user.name', 'Student'],
      ['user.email', 'student@pocketlab.dev'],
      ['init.defaultbranch', 'main'],
      ['pull.rebase', 'false'],
    ]),
    github: new Map(),
  };
  for (const d of ['/', '/home', HOME, START_DIR]) world.fs.set(d, { type: 'dir' });
  return world;
}

// ---------------------------------------------------------------------------
// Filesystem
// ---------------------------------------------------------------------------

export function resolvePath(world, p) {
  let path = p;
  if (path === '~' || path.startsWith('~/')) path = HOME + path.slice(1);
  if (!path.startsWith('/')) path = `${world.cwd}/${path}`;
  const parts = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return `/${parts.join('/')}`;
}

export function parentOf(path) {
  const i = path.lastIndexOf('/');
  return i <= 0 ? '/' : path.slice(0, i);
}

export function baseName(path) {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** Show a path the way a prompt does: under home it starts with ~. */
export function displayPath(path) {
  if (path === HOME) return '~';
  if (path.startsWith(`${HOME}/`)) return `~${path.slice(HOME.length)}`;
  return path;
}

export const isDir = (world, path) => world.fs.get(path)?.type === 'dir';
export const isFile = (world, path) => world.fs.get(path)?.type === 'file';

export function readFile(world, path) {
  const e = world.fs.get(path);
  return e?.type === 'file' ? e.content : undefined;
}

export function mkdirs(world, path) {
  if (path === '/' || isDir(world, path)) return;
  mkdirs(world, parentOf(path));
  world.fs.set(path, { type: 'dir' });
}

export function writeFile(world, path, content) {
  mkdirs(world, parentOf(path));
  world.fs.set(path, { type: 'file', content });
}

export function children(world, dir) {
  const prefix = dir === '/' ? '/' : `${dir}/`;
  const names = new Set();
  for (const key of world.fs.keys()) {
    if (key !== dir && key.startsWith(prefix)) names.add(key.slice(prefix.length).split('/')[0]);
  }
  return [...names].sort();
}

export function removePath(world, path) {
  const prefix = `${path}/`;
  for (const key of [...world.fs.keys()]) {
    if (key === path || key.startsWith(prefix)) world.fs.delete(key);
  }
  for (const root of [...world.repos.keys()]) {
    if (root === path || root.startsWith(prefix)) world.repos.delete(root);
  }
}

/** Every file under `dir`, as absolute paths. */
export function filesUnder(world, dir) {
  const prefix = dir === '/' ? '/' : `${dir}/`;
  const out = [];
  for (const [key, e] of world.fs) {
    if (e.type === 'file' && key.startsWith(prefix)) out.push(key);
  }
  return out.sort();
}

// ---------------------------------------------------------------------------
// Commits
// ---------------------------------------------------------------------------

export function treeId(tree) {
  const entries = Object.keys(tree).sort().map((p) => `100644 ${p}\0${blobId(tree[p])}`);
  return sha1(`tree\n${entries.join('\n')}`);
}

export function makeCommit(world, { tree, parents, message, author }) {
  world.time += 60;
  const who = author || identity(world);
  const time = world.time;
  const body = [
    `tree ${treeId(tree)}`,
    ...parents.map((p) => `parent ${p}`),
    `author ${who.name} <${who.email}> ${time} +0000`,
    `committer ${who.name} <${who.email}> ${time} +0000`,
    '',
    message,
  ].join('\n');
  const hash = sha1(`commit\n${body}\n`);
  world.commits.set(hash, { hash, tree: { ...tree }, parents, author: who, time, message });
  return hash;
}

export function identity(world, repo) {
  const get = (k) => repo?.config.get(k) ?? world.globalConfig.get(k);
  return { name: get('user.name') || 'Student', email: get('user.email') || 'student@pocketlab.dev' };
}

export const short = (hash) => hash.slice(0, 7);
export const subject = (commit) => commit.message.split('\n')[0];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(time) {
  const d = new Date(time * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} `
    + `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} ${d.getUTCFullYear()} +0000`;
}

/** Every commit reachable from `hash`, including itself. */
export function ancestors(world, hash) {
  const seen = new Set();
  const stack = hash ? [hash] : [];
  while (stack.length) {
    const h = stack.pop();
    if (seen.has(h)) continue;
    seen.add(h);
    stack.push(...(world.commits.get(h)?.parents || []));
  }
  return seen;
}

export const isAncestor = (world, a, b) => ancestors(world, b).has(a);

/** The newest commit both histories share. */
export function mergeBase(world, a, b) {
  const ofB = ancestors(world, b);
  let best = null;
  for (const h of ancestors(world, a)) {
    if (ofB.has(h) && (!best || world.commits.get(h).time > world.commits.get(best).time)) best = h;
  }
  return best;
}

/** Commits reachable from `heads`, newest first. */
export function history(world, heads) {
  const all = new Set();
  for (const h of heads) for (const x of ancestors(world, h)) all.add(x);
  return [...all].map((h) => world.commits.get(h)).sort((a, b) => b.time - a.time);
}

// ---------------------------------------------------------------------------
// Repositories
// ---------------------------------------------------------------------------

export function createRepo(root, branch) {
  return {
    root,
    head: { ref: branch },
    branches: new Map(),
    tags: new Map(),
    remoteRefs: new Map(), // 'origin/main' -> hash
    remotes: new Map(), // 'origin' -> url
    remoteHead: new Map(), // 'origin' -> default branch name
    upstream: new Map(), // 'main' -> { remote: 'origin', branch: 'main' }
    index: new Map(),
    config: new Map(),
    merge: null,
    stash: [],
    reflog: [], // newest first: { hash, message }
    previousBranch: null,
  };
}

export function findRepo(world, dir = world.cwd) {
  let d = dir;
  for (;;) {
    if (world.repos.has(d)) return world.repos.get(d);
    if (d === '/') return null;
    d = parentOf(d);
  }
}

export const currentBranch = (repo) => repo.head.ref ?? null;

export function headCommit(repo) {
  if (repo.head.detached) return repo.head.detached;
  return repo.branches.get(repo.head.ref) ?? null;
}

export function treeOf(world, hash) {
  return hash ? world.commits.get(hash).tree : {};
}

export const headTree = (world, repo) => treeOf(world, headCommit(repo));

/** Move whatever HEAD points at (the branch, or HEAD itself when detached). */
export function setHead(repo, hash) {
  if (repo.head.detached) repo.head = { detached: hash };
  else repo.branches.set(repo.head.ref, hash);
}

/** Turn a revision like HEAD~2, main, origin/main, v1.0 or a1b2c3d into a hash. */
export function resolveRev(world, repo, spec) {
  if (!spec) return null;
  const m = spec.match(/^(.*?)((?:[~^]\d*)*)$/);
  const base = m[1];
  let hash = null;
  const reflogRef = base.match(/^(?:HEAD)?@\{(\d+)\}$/);
  if (reflogRef) hash = repo.reflog[Number(reflogRef[1])]?.hash ?? null;
  else if (base === 'HEAD' || base === '@') hash = headCommit(repo);
  else if (repo.branches.has(base)) hash = repo.branches.get(base);
  else if (repo.tags.has(base)) hash = repo.tags.get(base).target;
  else if (repo.remoteRefs.has(base)) hash = repo.remoteRefs.get(base);
  else if (base.startsWith('remotes/') && repo.remoteRefs.has(base.slice(8))) hash = repo.remoteRefs.get(base.slice(8));
  else if (repo.remotes.has(base)) hash = repo.remoteRefs.get(`${base}/${repo.remoteHead.get(base) || 'main'}`) ?? null;
  else if (/^[0-9a-f]{4,40}$/.test(base)) {
    const found = [...world.commits.keys()].filter((h) => h.startsWith(base));
    if (found.length === 1) hash = found[0];
  }
  if (!hash) return null;

  for (const [, op, num] of m[2].matchAll(/([~^])(\d*)/g)) {
    const n = num === '' ? 1 : Number(num);
    if (op === '~') {
      for (let i = 0; i < n && hash; i++) hash = world.commits.get(hash).parents[0] ?? null;
    } else if (n > 0) {
      hash = world.commits.get(hash).parents[n - 1] ?? null;
    }
    if (!hash) return null;
  }
  return hash;
}

// --- Working tree ----------------------------------------------------------

export function relPath(repo, abs) {
  return abs === repo.root ? '' : abs.slice(repo.root.length + 1);
}

export const absPath = (repo, rel) => `${repo.root}/${rel}`;

/** The working tree's files as repo-relative path -> content. */
export function readWorktree(world, repo) {
  const nested = [...world.repos.keys()].filter((r) => r !== repo.root && r.startsWith(`${repo.root}/`));
  const out = new Map();
  for (const abs of filesUnder(world, repo.root)) {
    if (nested.some((r) => abs.startsWith(`${r}/`))) continue;
    out.set(relPath(repo, abs), readFile(world, abs));
  }
  return out;
}

export function writeWork(world, repo, rel, content) {
  const abs = absPath(repo, rel);
  if (content === undefined) {
    world.fs.delete(abs);
    // Git tidies away folders it emptied.
    let d = parentOf(abs);
    while (d !== repo.root && d.startsWith(repo.root) && children(world, d).length === 0) {
      world.fs.delete(d);
      d = parentOf(d);
    }
  } else {
    writeFile(world, abs, content);
  }
}

// --- .gitignore ------------------------------------------------------------

function globToRegex(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') { re += '.*'; i++; if (glob[i + 1] === '/') i++; }
    else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return re;
}

export function ignoreMatcher(world, repo) {
  const text = readFile(world, absPath(repo, '.gitignore')) || '';
  const rules = [];
  for (const raw of text.split('\n')) {
    let line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const negate = line.startsWith('!');
    if (negate) line = line.slice(1);
    const dirOnly = line.endsWith('/');
    if (dirOnly) line = line.slice(0, -1);
    const anchored = line.includes('/');
    if (line.startsWith('/')) line = line.slice(1);
    const body = globToRegex(line);
    rules.push({ negate, dirOnly, re: new RegExp(anchored ? `^${body}$` : `(^|/)${body}$`) });
  }
  return (path) => {
    // A path is ignored if it, or any folder above it, matches. Later rules win.
    const parts = path.split('/');
    let ignored = false;
    for (let i = 1; i <= parts.length; i++) {
      const sub = parts.slice(0, i).join('/');
      const isFolder = i < parts.length;
      for (const r of rules) {
        if (r.dirOnly && !isFolder) continue;
        if (r.re.test(sub)) ignored = !r.negate;
      }
      if (ignored && isFolder) return true;
    }
    return ignored;
  };
}

// --- Status ----------------------------------------------------------------

/** Compare HEAD, the staging area and the working tree, the way git status does. */
export function computeStatus(world, repo) {
  const head = headTree(world, repo);
  const work = readWorktree(world, repo);
  const ignored = ignoreMatcher(world, repo);
  const unmerged = new Set(repo.merge?.conflicts || []);

  const staged = [];
  const paths = new Set([...Object.keys(head), ...repo.index.keys()]);
  for (const p of [...paths].sort()) {
    if (unmerged.has(p)) continue;
    const h = head[p], i = repo.index.get(p);
    if (h === undefined && i !== undefined) staged.push({ kind: 'new file', path: p });
    else if (h !== undefined && i === undefined) staged.push({ kind: 'deleted', path: p });
    else if (h !== i) staged.push({ kind: 'modified', path: p });
  }
  // A deleted file and a new file with identical contents is a rename.
  for (const del of staged.filter((s) => s.kind === 'deleted')) {
    const add = staged.find((s) => s.kind === 'new file' && repo.index.get(s.path) === head[del.path]);
    if (add) {
      add.kind = 'renamed';
      add.from = del.path;
      staged.splice(staged.indexOf(del), 1);
    }
  }

  const unstaged = [];
  for (const [p, content] of [...repo.index].sort()) {
    if (unmerged.has(p)) continue;
    if (!work.has(p)) unstaged.push({ kind: 'deleted', path: p });
    else if (work.get(p) !== content) unstaged.push({ kind: 'modified', path: p });
  }

  const untracked = new Set();
  const trackedDirs = new Set();
  for (const p of repo.index.keys()) {
    const parts = p.split('/');
    for (let i = 1; i < parts.length; i++) trackedDirs.add(parts.slice(0, i).join('/'));
  }
  for (const p of [...work.keys()].sort()) {
    if (repo.index.has(p) || unmerged.has(p) || ignored(p)) continue;
    const top = p.split('/')[0];
    untracked.add(p.includes('/') && !trackedDirs.has(top) ? `${top}/` : p);
  }

  return { staged, unstaged, untracked: [...untracked], unmerged: [...unmerged].sort() };
}

/** How far a branch is ahead of / behind its upstream. */
export function aheadBehind(world, local, remote) {
  const a = ancestors(world, local), b = ancestors(world, remote);
  let ahead = 0, behind = 0;
  for (const h of a) if (!b.has(h)) ahead++;
  for (const h of b) if (!a.has(h)) behind++;
  return { ahead, behind };
}

/**
 * Move the working tree and staging area from HEAD's snapshot to `target`,
 * carrying uncommitted changes along where they don't collide, like
 * `git switch` does. Returns the paths that block the move (and changes
 * nothing) or applies it.
 */
export function checkoutTree(world, repo, target, { force = false } = {}) {
  const head = headTree(world, repo);
  const work = readWorktree(world, repo);
  const dirty = [], untracked = [];
  const changes = [];
  const paths = new Set([...Object.keys(head), ...Object.keys(target), ...repo.index.keys()]);

  for (const p of [...paths].sort()) {
    const h = head[p], t = target[p], i = repo.index.get(p), w = work.get(p);
    if (force) { changes.push([p, t]); continue; }
    if (h === t) continue;
    const clean = i === h && w === i;
    if (clean) changes.push([p, t]);
    else if (i === t && w === t) continue;
    else if (h === undefined && i === undefined) {
      if (w !== undefined && w !== t) untracked.push(p);
      else changes.push([p, t]);
    } else dirty.push(p);
  }
  if (dirty.length || untracked.length) return { dirty, untracked };

  for (const [p, t] of changes) {
    if (t === undefined) repo.index.delete(p);
    else repo.index.set(p, t);
    writeWork(world, repo, p, t);
  }
  return { dirty, untracked };
}

// ---------------------------------------------------------------------------
// GitHub
// ---------------------------------------------------------------------------

/** 'https://github.com/a/b.git', 'git@github.com:a/b.git' or 'a/b' -> 'a/b'. */
export function githubSlug(url) {
  const m = String(url).match(/^(?:https?:\/\/github\.com\/|git@github\.com:)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/);
  return m ? `${m[1]}/${m[2]}` : null;
}

export const githubUrl = (slug) => `https://github.com/${slug}.git`;

export function createRemoteRepo(world, slug, { description = '', isPrivate = false, forkOf = null } = {}) {
  const repo = {
    slug,
    owner: slug.split('/')[0],
    description,
    isPrivate,
    forkOf,
    branches: new Map(),
    tags: new Map(),
    defaultBranch: 'main',
    pulls: [],
    issues: [],
  };
  world.github.set(slug, repo);
  return repo;
}
