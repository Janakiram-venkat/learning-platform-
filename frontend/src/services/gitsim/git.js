// The `git` command of the simulator. Output is modelled on Git 2.47 so what a
// learner sees here is what they will see on their own computer; where the
// practice terminal genuinely can't do something (open a text editor), the
// message says so plainly instead of pretending.

import {
  HOME, GITHUB_USER, resolvePath, isDir, mkdirs, children, displayPath,
  makeCommit, identity, short, subject, formatDate, ancestors, isAncestor, mergeBase, history,
  createRepo, findRepo, currentBranch, headCommit, treeOf, headTree, setHead, resolveRev,
  relPath, readWorktree, writeWork, ignoreMatcher, computeStatus, aheadBehind, checkoutTree,
  githubSlug, baseName,
} from './core.js';
import { countChanges, hunks, merge3, splitLines, matchLines } from './diff.js';
import { blobId } from './sha1.js';

const VERSION = 'git version 2.47.0';

const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/** Record a HEAD move for `git reflog`. */
function logHead(repo, hash, message) {
  if (hash) repo.reflog.unshift({ hash, message });
}

function treesDiffer(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if (a[k] !== b[k]) return true;
  return false;
}

/** Paths whose contents differ between two snapshots, sorted. */
function changedPaths(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter((k) => a[k] !== b[k]).sort();
}

/** " 2 files changed, 3 insertions(+), 1 deletion(-)" plus create/delete lines. */
function summaryLines(oldTree, newTree) {
  const paths = changedPaths(oldTree, newTree);
  const created = paths.filter((p) => oldTree[p] === undefined);
  const deleted = paths.filter((p) => newTree[p] === undefined);
  const renames = [];
  for (const d of deleted) {
    const c = created.find((p) => newTree[p] === oldTree[d] && !renames.some((r) => r.to === p));
    if (c) renames.push({ from: d, to: c });
  }
  let ins = 0, del = 0;
  for (const p of paths) {
    if (renames.some((r) => r.from === p || r.to === p)) continue;
    const c = countChanges(oldTree[p] ?? '', newTree[p] ?? '');
    ins += c.ins; del += c.del;
  }
  const files = paths.length - renames.length;
  const parts = [` ${plural(files, 'file')} changed`];
  if (ins || !del) parts.push(`${plural(ins, 'insertion')}(+)`);
  if (del || !ins) parts.push(`${plural(del, 'deletion')}(-)`);
  const lines = [parts.join(', ')];
  for (const p of created) if (!renames.some((r) => r.to === p)) lines.push(` create mode 100644 ${p}`);
  for (const p of deleted) if (!renames.some((r) => r.from === p)) lines.push(` delete mode 100644 ${p}`);
  for (const r of renames) lines.push(` rename ${r.from} => ${r.to} (100%)`);
  return lines;
}

/** The " file.txt | 3 ++-" lines git prints after a merge or pull. */
function diffstatLines(oldTree, newTree, { modes = true } = {}) {
  const paths = changedPaths(oldTree, newTree);
  if (!paths.length) return [];
  const width = Math.max(...paths.map((p) => p.length));
  const rows = paths.map((p) => {
    const { ins, del } = countChanges(oldTree[p] ?? '', newTree[p] ?? '');
    return { p, ins, del, n: ins + del };
  });
  const numWidth = Math.max(...rows.map((r) => String(r.n).length));
  return [
    ...rows.map((r) => ` ${r.p.padEnd(width)} | ${String(r.n).padStart(numWidth)} ${'+'.repeat(Math.min(r.ins, 40))}${'-'.repeat(Math.min(r.del, 40))}`.trimEnd()),
    ...summaryLines(oldTree, newTree).filter((l, i) => modes || i === 0),
  ];
}

/** `git diff`-style text for every path that differs between two snapshots. */
function diffText(oldTree, newTree, only) {
  const out = [];
  for (const p of changedPaths(oldTree, newTree)) {
    if (only && !only(p)) continue;
    const a = oldTree[p], b = newTree[p];
    out.push(`diff --git a/${p} b/${p}`);
    if (a === undefined) out.push('new file mode 100644', `index 0000000..${blobId(b).slice(0, 7)}`);
    else if (b === undefined) out.push('deleted file mode 100644', `index ${blobId(a).slice(0, 7)}..0000000`);
    else out.push(`index ${blobId(a).slice(0, 7)}..${blobId(b).slice(0, 7)} 100644`);
    const body = hunks(a ?? '', b ?? '');
    if (body.length) {
      out.push(a === undefined ? '--- /dev/null' : `--- a/${p}`);
      out.push(b === undefined ? '+++ /dev/null' : `+++ b/${p}`);
      out.push(...body);
    }
  }
  return out;
}

/** Labels shown in brackets after a commit in `git log`. */
function decorations(world, repo) {
  const map = new Map();
  const add = (hash, label) => {
    if (!hash) return;
    if (!map.has(hash)) map.set(hash, []);
    map.get(hash).push(label);
  };
  const cur = currentBranch(repo);
  if (repo.head.detached) add(repo.head.detached, 'HEAD');
  else add(repo.branches.get(cur), `HEAD -> ${cur}`);
  for (const [name, tag] of [...repo.tags].sort()) add(tag.target, `tag: ${name}`);
  for (const [name, hash] of [...repo.remoteRefs].sort()) add(hash, name);
  for (const [name, hash] of [...repo.branches].sort()) if (name !== cur) add(hash, name);
  return map;
}

const decorate = (map, hash) => (map.has(hash) ? ` (${map.get(hash).join(', ')})` : '');

/** Convert a pathspec typed in the current folder into a matcher on repo paths. */
function pathMatcher(world, repo, spec) {
  const abs = resolvePath(world, spec.replace(/\/$/, '') || '.');
  if (abs !== repo.root && !abs.startsWith(`${repo.root}/`)) return null;
  const rel = relPath(repo, abs);
  if (/[*?]/.test(rel)) {
    const re = new RegExp(`^${rel.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
    return { rel, test: (p) => re.test(p) };
  }
  return { rel, test: (p) => rel === '' || p === rel || p.startsWith(`${rel}/`) };
}

/** Three-way merge of whole snapshots, file by file. */
function mergeTrees(base, ours, theirs, oursLabel, theirsLabel) {
  const tree = {};
  const conflicts = [], messages = [];
  const paths = new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)]);
  for (const p of [...paths].sort()) {
    const b = base[p], o = ours[p], t = theirs[p];
    let result;
    if (o === t) result = o;
    else if (o === b) result = t;
    else if (t === b) result = o;
    else if (o === undefined || t === undefined) {
      result = o ?? t;
      const [gone, kept] = o === undefined ? [oursLabel, theirsLabel] : [theirsLabel, oursLabel];
      messages.push(`CONFLICT (modify/delete): ${p} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${p} left in tree.`);
      conflicts.push(p);
    } else {
      const m = merge3(b ?? '', o, t, oursLabel, theirsLabel);
      result = m.content;
      messages.push(`Auto-merging ${p}`);
      if (m.conflict) {
        messages.push(`CONFLICT (${b === undefined ? 'add/add' : 'content'}): Merge conflict in ${p}`);
        conflicts.push(p);
      }
    }
    if (result !== undefined) tree[p] = result;
  }
  return { tree, conflicts, messages };
}

/** Tracked paths with uncommitted changes (staged or not). */
function dirtyPaths(world, repo) {
  const head = headTree(world, repo);
  const work = readWorktree(world, repo);
  const paths = new Set([...Object.keys(head), ...repo.index.keys()]);
  return [...paths].filter((p) => repo.index.get(p) !== head[p] || (repo.index.has(p) && work.get(p) !== repo.index.get(p))).sort();
}

/** Write a merge result into the index and working tree. */
function applyTree(world, repo, from, to, conflicts = []) {
  for (const p of changedPaths(from, to)) {
    if (!conflicts.includes(p)) {
      if (to[p] === undefined) repo.index.delete(p);
      else repo.index.set(p, to[p]);
    }
    writeWork(world, repo, p, to[p]);
  }
  for (const p of conflicts) writeWork(world, repo, p, to[p]);
}

function forceTo(world, repo, tree) {
  checkoutTree(world, repo, tree, { force: true });
  repo.index = new Map(Object.entries(tree));
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function cmdInit(ctx, args) {
  const { world } = ctx;
  let branch = null, dir = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-b' || a === '--initial-branch') branch = args[++i];
    else if (a.startsWith('--initial-branch=')) branch = a.split('=')[1];
    else if (!a.startsWith('-')) dir = a;
  }
  const root = dir ? resolvePath(world, dir) : world.cwd;
  if (world.repos.has(root)) {
    ctx.out(`Reinitialized existing Git repository in ${root}/.git/`);
    return 0;
  }
  mkdirs(world, root);
  const repo = createRepo(root, branch || world.globalConfig.get('init.defaultbranch') || 'master');
  world.repos.set(root, repo);
  ctx.out(`Initialized empty Git repository in ${root}/.git/`);
  return 0;
}

function cmdConfig(ctx, args) {
  const { world } = ctx;
  const repo = findRepo(world);
  let scope = null;
  const rest = [];
  let mode = null;
  for (const a of args) {
    if (a === '--global' || a === '--local' || a === '--system') scope = a.slice(2);
    else if (a === '--list' || a === '-l') mode = 'list';
    else if (a === '--unset') mode = 'unset';
    else if (a === '--get') mode = 'get';
    else rest.push(a);
  }
  const local = scope === 'global' ? null : repo?.config;
  if (scope === 'local' && !repo) { ctx.err('fatal: --local can only be used inside a git repository'); return 128; }

  if (mode === 'list') {
    const rows = [];
    if (scope !== 'local') for (const [k, v] of world.globalConfig) rows.push(`${k}=${v}`);
    if (scope !== 'global' && repo) {
      rows.push('core.repositoryformatversion=0', 'core.bare=false');
      for (const [k, v] of repo.config) rows.push(`${k}=${v}`);
      for (const [name, url] of repo.remotes) rows.push(`remote.${name}.url=${url}`, `remote.${name}.fetch=+refs/heads/*:refs/remotes/${name}/*`);
      for (const [b, up] of repo.upstream) rows.push(`branch.${b}.remote=${up.remote}`, `branch.${b}.merge=refs/heads/${up.branch}`);
    }
    ctx.out(rows.join('\n'));
    return 0;
  }

  const [rawKey, ...valueParts] = rest;
  if (!rawKey) { ctx.err('usage: git config [<options>] <name> [<value>]'); return 129; }
  if (!rawKey.includes('.')) { ctx.err(`error: key does not contain a section: ${rawKey}`); return 2; }
  const key = rawKey.toLowerCase();

  if (mode === 'unset') {
    (scope === 'global' || !repo ? world.globalConfig : repo.config).delete(key);
    return 0;
  }
  if (valueParts.length === 0 || mode === 'get') {
    const v = scope === 'global' ? world.globalConfig.get(key)
      : scope === 'local' ? repo.config.get(key)
        : (local?.get(key) ?? world.globalConfig.get(key));
    if (v === undefined) return 1;
    ctx.out(v);
    return 0;
  }
  if (scope !== 'global' && !repo) {
    ctx.err('fatal: not in a git directory');
    return 128;
  }
  (scope === 'global' ? world.globalConfig : repo.config).set(key, valueParts.join(' '));
  return 0;
}

// --- status ----------------------------------------------------------------

function trackingLines(world, repo) {
  const b = currentBranch(repo);
  const up = b && repo.upstream.get(b);
  if (!up) return [];
  const name = `${up.remote}/${up.branch}`;
  const remote = repo.remoteRefs.get(name);
  const local = repo.branches.get(b);
  if (!remote) return [`Your branch is based on '${name}', but the upstream is gone.`, '  (use "git branch --unset-upstream" to fixup)'];
  if (!local) return [];
  const { ahead, behind } = aheadBehind(world, local, remote);
  if (!ahead && !behind) return [`Your branch is up to date with '${name}'.`];
  if (ahead && !behind) return [`Your branch is ahead of '${name}' by ${plural(ahead, 'commit')}.`, '  (use "git push" to publish your local commits)'];
  if (behind && !ahead) return [`Your branch is behind '${name}' by ${plural(behind, 'commit')}, and can be fast-forwarded.`, '  (use "git pull" to update your local branch)'];
  return [
    `Your branch and '${name}' have diverged,`,
    `and have ${ahead} and ${behind} different commits each, respectively.`,
    '  (use "git pull" if you want to integrate the remote branch with yours)',
  ];
}

function statusLong(world, repo) {
  const s = computeStatus(world, repo);
  const head = headCommit(repo);
  const lines = [];
  lines.push(repo.head.detached ? `HEAD detached at ${short(repo.head.detached)}` : `On branch ${currentBranch(repo)}`);
  lines.push(...trackingLines(world, repo));
  if (repo.merge) {
    const verb = repo.merge.kind === 'merge' ? 'merge' : repo.merge.kind;
    if (s.unmerged.length) {
      lines.push(repo.merge.kind === 'merge' ? 'You have unmerged paths.' : `You are currently ${verb === 'revert' ? 'reverting' : 'cherry-picking'} commit ${short(repo.merge.commit)}.`);
      lines.push('  (fix conflicts and run "git commit")', `  (use "git ${verb} --abort" to abort the ${verb === 'merge' ? 'merge' : `${verb} operation`})`);
    } else {
      lines.push(repo.merge.kind === 'merge' ? 'All conflicts fixed but you are still merging.' : `You are currently ${verb === 'revert' ? 'reverting' : 'cherry-picking'} commit ${short(repo.merge.commit)}.`);
      lines.push(repo.merge.kind === 'merge' ? '  (use "git commit" to conclude merge)' : `  (all conflicts fixed: run "git ${verb} --continue")`);
    }
  }
  if (!head) lines.push('', 'No commits yet');
  lines.push('');

  const label = (k) => `${k}:`.padEnd(12);
  if (s.staged.length) {
    lines.push('Changes to be committed:');
    lines.push(head ? '  (use "git restore --staged <file>..." to unstage)' : '  (use "git rm --cached <file>..." to unstage)');
    for (const e of s.staged) lines.push(`\t${label(e.kind)}${e.from ? `${e.from} -> ` : ''}${e.path}`);
    lines.push('');
  }
  if (s.unmerged.length) {
    lines.push('Unmerged paths:', '  (use "git add <file>..." to mark resolution)');
    for (const p of s.unmerged) lines.push(`\tboth modified:   ${p}`);
    lines.push('');
  }
  if (s.unstaged.length) {
    lines.push('Changes not staged for commit:');
    lines.push(s.unstaged.some((e) => e.kind === 'deleted')
      ? '  (use "git add/rm <file>..." to update what will be committed)'
      : '  (use "git add <file>..." to update what will be committed)');
    lines.push('  (use "git restore <file>..." to discard changes in working directory)');
    for (const e of s.unstaged) lines.push(`\t${label(e.kind)}${e.path}`);
    lines.push('');
  }
  if (s.untracked.length) {
    lines.push('Untracked files:', '  (use "git add <file>..." to include in what will be committed)');
    for (const p of s.untracked) lines.push(`\t${p}`);
    lines.push('');
  }
  if (!s.staged.length) {
    if (s.unstaged.length || s.unmerged.length) lines.push('no changes added to commit (use "git add" and/or "git commit -a")');
    else if (s.untracked.length) lines.push('nothing added to commit but untracked files present (use "git add" to track)');
    else if (!head) lines.push('nothing to commit (create/copy files and use "git add" to track)');
    else lines.push('nothing to commit, working tree clean');
  }
  while (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function cmdStatus(ctx, args, repo) {
  const { world } = ctx;
  const shortMode = args.some((a) => a === '-s' || a === '--short' || a === '-sb');
  if (!shortMode) {
    ctx.out(statusLong(world, repo).join('\n'));
    return 0;
  }
  const s = computeStatus(world, repo);
  const rows = [];
  if (args.some((a) => a === '-b' || a === '-sb' || a === '--branch')) {
    const b = currentBranch(repo);
    if (!headCommit(repo)) rows.push(`## No commits yet on ${b}`);
    else if (!b) rows.push('## HEAD (no branch)');
    else {
      const up = repo.upstream.get(b);
      let line = `## ${b}`;
      if (up && repo.remoteRefs.has(`${up.remote}/${up.branch}`)) {
        line += `...${up.remote}/${up.branch}`;
        const { ahead, behind } = aheadBehind(world, repo.branches.get(b), repo.remoteRefs.get(`${up.remote}/${up.branch}`));
        const bits = [ahead && `ahead ${ahead}`, behind && `behind ${behind}`].filter(Boolean);
        if (bits.length) line += ` [${bits.join(', ')}]`;
      }
      rows.push(line);
    }
  }
  const codes = new Map();
  const X = { 'new file': 'A', modified: 'M', deleted: 'D', renamed: 'R' };
  for (const e of s.staged) codes.set(e.path, { x: X[e.kind], y: ' ', from: e.from });
  for (const e of s.unstaged) {
    const c = codes.get(e.path) || { x: ' ', y: ' ' };
    c.y = e.kind === 'deleted' ? 'D' : 'M';
    codes.set(e.path, c);
  }
  for (const p of s.unmerged) codes.set(p, { x: 'U', y: 'U' });
  for (const [p, c] of [...codes].sort()) rows.push(`${c.x}${c.y} ${c.from ? `${c.from} -> ` : ''}${p}`);
  for (const p of s.untracked) rows.push(`?? ${p}`);
  if (rows.length) ctx.out(rows.join('\n'));
  return 0;
}

// --- add / rm / mv ---------------------------------------------------------

function cmdAdd(ctx, args, repo) {
  const { world } = ctx;
  const force = args.includes('-f') || args.includes('--force');
  const all = args.includes('-A') || args.includes('--all');
  const updateOnly = args.includes('-u') || args.includes('--update');
  let specs = args.filter((a) => !a.startsWith('-'));
  if (!specs.length && (all || updateOnly)) specs = [repo.root];
  if (!specs.length) {
    ctx.err("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?\nhint: Disable this message with \"git config set advice.addEmptyPathspec false\"");
    return 0;
  }
  const work = readWorktree(world, repo);
  const ignored = ignoreMatcher(world, repo);
  const candidates = [...new Set([...work.keys(), ...repo.index.keys(), ...(repo.merge?.conflicts || [])])].sort();
  const chosen = new Set();
  const ignoredHits = [];
  for (const spec of specs) {
    const m = pathMatcher(world, repo, spec);
    if (!m) { ctx.err(`fatal: ${spec}: '${spec}' is outside repository at '${repo.root}'`); return 128; }
    const hits = candidates.filter((p) => m.test(p));
    let any = false;
    for (const p of hits) {
      const tracked = repo.index.has(p) || repo.merge?.conflicts.includes(p);
      if (updateOnly && !tracked) continue;
      if (!tracked && ignored(p) && !force) {
        if (p === m.rel) ignoredHits.push(p);
        continue;
      }
      chosen.add(p);
      any = true;
    }
    if (!any && !ignoredHits.length && !hits.length) {
      ctx.err(`fatal: pathspec '${spec}' did not match any files`);
      return 128;
    }
  }
  if (ignoredHits.length) {
    ctx.err(`The following paths are ignored by one of your .gitignore files:\n${ignoredHits.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Disable this message with "git config set advice.addIgnoredFile false"`);
    return 1;
  }
  for (const p of chosen) {
    if (work.has(p)) repo.index.set(p, work.get(p));
    else repo.index.delete(p);
    if (repo.merge) repo.merge.conflicts = repo.merge.conflicts.filter((c) => c !== p);
  }
  return 0;
}

function cmdRm(ctx, args, repo) {
  const { world } = ctx;
  const cached = args.includes('--cached');
  const force = args.some((a) => a === '--force' || /^-[a-z]*f/.test(a));
  const recursive = args.some((a) => /^-[a-z]*r/.test(a) && !a.startsWith('--'));
  const specs = args.filter((a) => !a.startsWith('-'));
  if (!specs.length) { ctx.err('usage: git rm [<options>] [--] <file>...'); return 129; }
  const remove = [];
  for (const spec of specs) {
    const m = pathMatcher(world, repo, spec);
    const hits = m ? [...repo.index.keys()].filter((p) => m.test(p)) : [];
    if (!hits.length) { ctx.err(`fatal: pathspec '${spec}' did not match any files`); return 128; }
    if (!recursive && hits.some((p) => p !== m.rel) && !/[*?]/.test(m.rel)) {
      ctx.err(`fatal: not removing '${spec.replace(/\/$/, '')}' recursively without -r`);
      return 128;
    }
    remove.push(...hits);
  }
  const head = headTree(world, repo);
  const work = readWorktree(world, repo);
  const unique = [...new Set(remove)].sort();
  if (!force) {
    const staged = unique.filter((p) => repo.index.get(p) !== head[p] && work.has(p) && work.get(p) !== head[p]);
    const local = unique.filter((p) => !staged.includes(p) && work.has(p) && work.get(p) !== repo.index.get(p));
    if (!cached && local.length) {
      ctx.err(`error: the following ${local.length === 1 ? 'file has' : 'files have'} local modifications:\n${local.map((p) => `    ${p}`).join('\n')}\n(use --cached to keep the file, or -f to force removal)`);
      return 1;
    }
    if (!cached && staged.length) {
      ctx.err(`error: the following ${staged.length === 1 ? 'file has' : 'files have'} changes staged in the index:\n${staged.map((p) => `    ${p}`).join('\n')}\n(use --cached to keep the file, or -f to force removal)`);
      return 1;
    }
  }
  for (const p of unique) {
    ctx.out(`rm '${p}'`);
    repo.index.delete(p);
    if (!cached) writeWork(world, repo, p, undefined);
  }
  return 0;
}

function cmdMv(ctx, args, repo) {
  const { world } = ctx;
  const [src, dst] = args.filter((a) => !a.startsWith('-'));
  if (!src || !dst) { ctx.err('usage: git mv [<options>] <source>... <destination>'); return 129; }
  const from = relPath(repo, resolvePath(world, src));
  let toAbs = resolvePath(world, dst);
  if (isDir(world, toAbs)) toAbs = `${toAbs}/${baseName(from)}`;
  const to = relPath(repo, toAbs);
  const work = readWorktree(world, repo);
  if (!work.has(from)) { ctx.err(`fatal: bad source, source=${src}, destination=${dst}`); return 128; }
  if (!repo.index.has(from)) { ctx.err(`fatal: not under version control, source=${src}, destination=${dst}`); return 128; }
  if (work.has(to)) { ctx.err(`fatal: destination exists, source=${src}, destination=${dst}`); return 128; }
  writeWork(world, repo, to, work.get(from));
  writeWork(world, repo, from, undefined);
  repo.index.set(to, repo.index.get(from));
  repo.index.delete(from);
  return 0;
}

// --- commit ----------------------------------------------------------------

const NO_EDITOR = 'Aborting commit: this practice terminal has no text editor to write a message in.\nAdd the message on the command line instead:  git commit -m "Describe your change"';

function cmdCommit(ctx, args, repo) {
  const { world } = ctx;
  const messages = [];
  let all = false, amend = false, noEdit = false, allowEmpty = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-m' || a === '--message') {
      if (args[i + 1] === undefined) { ctx.err("error: switch `m' requires a value"); return 129; }
      messages.push(args[++i]);
    }
    else if (a.startsWith('--message=')) messages.push(a.slice(10));
    else if (a === '--amend') amend = true;
    else if (a === '--no-edit') noEdit = true;
    else if (a === '--allow-empty') allowEmpty = true;
    else if (a === '-a' || a === '--all') all = true;
    else if (/^-[a-z]+$/.test(a)) {
      // Bundled short flags such as -am "message".
      if (a.includes('a')) all = true;
      if (a.endsWith('m')) messages.push(args[++i] ?? '');
    }
  }

  if (repo.merge?.conflicts.length) {
    ctx.err("error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
    return 128;
  }
  if (all) {
    const work = readWorktree(world, repo);
    for (const p of [...repo.index.keys()]) {
      if (work.has(p)) repo.index.set(p, work.get(p));
      else repo.index.delete(p);
    }
  }

  const head = headCommit(repo);
  if (amend && !head) { ctx.err('fatal: You have nothing to amend.'); return 128; }
  let message = messages.length ? messages.join('\n\n') : null;
  if (message === null) {
    if (repo.merge) message = repo.merge.message;
    else if (amend && noEdit) message = world.commits.get(head).message;
    else { ctx.err(NO_EDITOR); return 1; }
  }
  if (!message.trim()) { ctx.err('Aborting commit due to empty commit message.'); return 1; }

  const tree = Object.fromEntries(repo.index);
  const parents = amend ? world.commits.get(head).parents
    : repo.merge?.kind === 'merge' ? [head, repo.merge.theirs]
      : head ? [head] : [];
  if (!amend && !repo.merge && !allowEmpty && !treesDiffer(tree, headTree(world, repo))) {
    ctx.out(statusLong(world, repo).join('\n'));
    return 1;
  }

  const kind = repo.merge?.kind;
  const hash = makeCommit(world, { tree, parents, message, author: identity(world, repo) });
  setHead(repo, hash);
  logHead(repo, hash, `commit${amend ? ' (amend)' : !parents.length ? ' (initial)' : kind === 'merge' ? ' (merge)' : ''}: ${subject({ message })}`);
  repo.merge = null;

  const where = repo.head.detached ? 'detached HEAD' : currentBranch(repo);
  ctx.out(`[${where}${parents.length ? '' : ' (root-commit)'} ${short(hash)}] ${subject({ message })}`);
  if (kind !== 'merge') ctx.out(summaryLines(treeOf(world, parents[0]), tree).join('\n'));
  return 0;
}

// --- log / show / diff -----------------------------------------------------

/** ASCII lanes for `git log --graph`, the way git draws simple histories. */
function graphRows(commits) {
  let cols = [];
  return commits.map((c) => {
    const before = [];
    let idx = cols.indexOf(c.hash);
    if (idx === -1) { cols.push(c.hash); idx = cols.length - 1; }
    for (let j = cols.length - 1; j > idx; j--) {
      if (cols[j] !== c.hash) continue;
      const chars = [];
      cols.forEach((_, k) => {
        if (k < j) chars[2 * k] = '|';
        else chars[2 * k - 1] = '/';
      });
      before.push(Array.from(chars, (ch) => ch || ' ').join('').trimEnd());
      cols.splice(j, 1);
    }

    const star = cols.map((_, k) => (k === idx ? '*' : '|')).join(' ');
    // Parents outside the shown commits keep their lane, as git draws it.
    const parents = c.parents;
    const next = cols.slice();
    let branched = false;
    if (!parents.length) next.splice(idx, 1);
    else {
      next[idx] = parents[0];
      for (const p of parents.slice(1)) {
        if (!next.includes(p)) { next.splice(idx + 1, 0, p); branched = true; }
      }
    }
    const width = Math.max(cols.length, next.length) * 2 - 1;
    const after = [];
    if (branched) {
      const chars = [];
      cols.forEach((_, k) => {
        if (k <= idx) chars[2 * k] = '|';
        if (k === idx) chars[2 * k + 1] = '\\';
        if (k > idx) chars[2 * k + 1] = '\\';
      });
      after.push(Array.from(chars, (ch) => ch || ' ').join('').trimEnd());
    }
    const body = next.map(() => '|').join(' ');
    cols = next;
    return { before, star: star.padEnd(width), after, body };
  });
}

function revOrPath(ctx, repo, args) {
  const { world } = ctx;
  const revs = [], paths = [];
  let afterDash = false;
  for (const a of args) {
    if (a === '--') { afterDash = true; continue; }
    if (afterDash) { paths.push(a); continue; }
    const range = a.match(/^(.*)\.\.(.*)$/);
    if (range) {
      const from = resolveRev(world, repo, range[1] || 'HEAD');
      const to = resolveRev(world, repo, range[2] || 'HEAD');
      if (!from || !to) return { error: a };
      revs.push({ exclude: from }, { include: to });
      continue;
    }
    const h = resolveRev(world, repo, a);
    if (h) revs.push({ include: h });
    else {
      const m = pathMatcher(world, repo, a);
      const known = m && ([...readWorktree(world, repo).keys(), ...repo.index.keys(), ...Object.keys(headTree(world, repo))]).some((p) => m.test(p));
      if (known) paths.push(a);
      else return { error: a };
    }
  }
  return { revs, paths };
}

function unknownRevision(ctx, arg) {
  ctx.err(`fatal: ambiguous argument '${arg}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
  return 128;
}

function logEntry(world, c, decor, { withDecor = true } = {}) {
  const lines = [`commit ${c.hash}${withDecor ? decorate(decor, c.hash) : ''}`];
  if (c.parents.length > 1) lines.push(`Merge: ${c.parents.map(short).join(' ')}`);
  lines.push(`Author: ${c.author.name} <${c.author.email}>`, `Date:   ${formatDate(c.time)}`, '');
  for (const l of c.message.split('\n')) lines.push(l ? `    ${l}` : '');
  return lines;
}

function cmdLog(ctx, args, repo) {
  const { world } = ctx;
  let oneline = false, graph = false, all = false, limit = Infinity, author = null, stat = false, reverse = false;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--oneline') oneline = true;
    else if (a === '--graph') graph = true;
    else if (a === '--all') all = true;
    else if (a === '--stat') stat = true;
    else if (a === '--reverse') reverse = true;
    else if (a === '-n') limit = Number(args[++i]);
    else if (/^-\d+$/.test(a)) limit = Number(a.slice(1));
    else if (a.startsWith('--max-count=')) limit = Number(a.split('=')[1]);
    else if (a.startsWith('--author=')) author = a.slice(9).toLowerCase();
    else if (a === '--pretty=oneline' || a === '--format=oneline') oneline = true;
    else if (a === '--decorate' || a.startsWith('--decorate=') || a === '--no-pager') continue;
    else rest.push(a);
  }
  const parsed = revOrPath(ctx, repo, rest);
  if (parsed.error) return unknownRevision(ctx, parsed.error);

  let include = parsed.revs.filter((r) => r.include).map((r) => r.include);
  const exclude = new Set();
  for (const r of parsed.revs.filter((x) => x.exclude)) for (const h of ancestors(world, r.exclude)) exclude.add(h);
  if (all) {
    include.push(...repo.branches.values(), ...repo.remoteRefs.values(), ...[...repo.tags.values()].map((t) => t.target));
    if (headCommit(repo)) include.push(headCommit(repo));
  }
  if (!include.length) {
    const head = headCommit(repo);
    if (!head) {
      ctx.err(`fatal: your current branch '${currentBranch(repo)}' does not have any commits yet`);
      return 128;
    }
    include = [head];
  }

  let commits = history(world, include).filter((c) => !exclude.has(c.hash));
  if (parsed.paths.length) {
    const matchers = parsed.paths.map((p) => pathMatcher(world, repo, p)).filter(Boolean);
    const touches = (c) => {
      const before = treeOf(world, c.parents[0]);
      return changedPaths(before, c.tree).some((p) => matchers.some((m) => m.test(p)));
    };
    commits = commits.filter(touches);
  }
  if (author) commits = commits.filter((c) => `${c.author.name} <${c.author.email}>`.toLowerCase().includes(author));
  commits = commits.slice(0, limit);
  if (reverse) commits.reverse();

  if (!commits.length) return 0;
  const decor = decorations(world, repo);
  const rows = graph ? graphRows(commits) : null;
  const out = [];
  commits.forEach((c, i) => {
    const entry = oneline ? [`${short(c.hash)}${decorate(decor, c.hash)} ${subject(c)}`] : logEntry(world, c, decor);
    if (stat) entry.push(...(oneline ? [] : ['']), ...diffstatLines(treeOf(world, c.parents[0]), c.tree, { modes: false }));
    if (!graph) {
      if (i > 0 && !oneline) out.push('');
      out.push(...entry);
      return;
    }
    const r = rows[i];
    out.push(...r.before);
    if (i > 0 && !oneline) out.push(r.body.length ? r.body : '');
    out.push(`${r.star} ${entry[0]}`);
    for (const l of r.after) out.push(l);
    const pad = r.body.padEnd(r.star.length);
    for (const l of entry.slice(1)) out.push(`${pad} ${l}`.trimEnd());
  });
  ctx.out(out.join('\n'));
  return 0;
}

function cmdShow(ctx, args, repo) {
  const { world } = ctx;
  const oneline = args.includes('--oneline');
  const stat = args.includes('--stat');
  const nameOnly = args.includes('--name-only');
  const spec = args.find((a) => !a.startsWith('-')) || 'HEAD';
  const colon = spec.indexOf(':');
  if (colon >= 0) {
    const h = resolveRev(world, repo, spec.slice(0, colon) || 'HEAD');
    if (!h) return unknownRevision(ctx, spec);
    const path = spec.slice(colon + 1);
    const content = world.commits.get(h).tree[path];
    if (content === undefined) {
      ctx.err(`fatal: path '${path}' does not exist in '${spec.slice(0, colon) || 'HEAD'}'`);
      return 128;
    }
    ctx.out(content.replace(/\n$/, ''));
    return 0;
  }
  const h = resolveRev(world, repo, spec);
  if (!h) return unknownRevision(ctx, spec);
  const c = world.commits.get(h);
  const out = [];
  const tag = repo.tags.get(spec);
  if (tag?.message) {
    out.push(`tag ${spec}`, `Tagger: ${tag.tagger.name} <${tag.tagger.email}>`, `Date:   ${formatDate(tag.time)}`, '', tag.message, '');
  }
  const decor = decorations(world, repo);
  out.push(...(oneline ? [`${short(c.hash)}${decorate(decor, c.hash)} ${subject(c)}`] : logEntry(world, c, decor)));
  if (c.parents.length <= 1) {
    const before = treeOf(world, c.parents[0]);
    if (stat) out.push('', ...diffstatLines(before, c.tree, { modes: false }));
    else if (nameOnly) out.push('', ...changedPaths(before, c.tree));
    else {
      const d = diffText(before, c.tree);
      if (d.length) out.push(...(oneline ? [] : ['']), ...d);
    }
  }
  ctx.out(out.join('\n'));
  return 0;
}

function cmdDiff(ctx, args, repo) {
  const { world } = ctx;
  const staged = args.includes('--staged') || args.includes('--cached');
  const stat = args.includes('--stat');
  const nameOnly = args.includes('--name-only');
  const parsed = revOrPath(ctx, repo, args.filter((a) => !a.startsWith('--') || a === '--'));
  if (parsed.error) return unknownRevision(ctx, parsed.error);
  const matchers = parsed.paths.map((p) => pathMatcher(world, repo, p)).filter(Boolean);
  const only = matchers.length ? (p) => matchers.some((m) => m.test(p)) : null;

  const indexTree = Object.fromEntries(repo.index);
  const work = readWorktree(world, repo);
  const workTree = (base) => {
    const t = {};
    for (const p of new Set([...repo.index.keys(), ...Object.keys(base)])) {
      if (work.has(p)) t[p] = work.get(p);
    }
    return t;
  };

  let a, b;
  const revs = parsed.revs;
  if (revs.length >= 2) {
    const from = revs.find((r) => r.exclude)?.exclude ?? revs[0].include;
    const to = revs.filter((r) => r.include).pop().include;
    a = treeOf(world, from); b = treeOf(world, to);
  } else if (revs.length === 1) {
    a = treeOf(world, revs[0].include);
    b = staged ? indexTree : workTree(a);
  } else if (staged) {
    a = headTree(world, repo); b = indexTree;
  } else {
    a = indexTree;
    b = workTree({});
    // Unmerged files show their conflict markers against our side.
  }
  let lines;
  if (stat) {
    const filter = (t) => Object.fromEntries(Object.entries(t).filter(([p]) => !only || only(p)));
    lines = diffstatLines(filter(a), filter(b), { modes: false });
  } else if (nameOnly) lines = changedPaths(a, b).filter((p) => !only || only(p));
  else lines = diffText(a, b, only);
  if (lines.length) ctx.out(lines.join('\n'));
  return 0;
}

function cmdBlame(ctx, args, repo) {
  const { world } = ctx;
  const file = args.find((a) => !a.startsWith('-'));
  const head = headCommit(repo);
  if (!file || !head) { ctx.err('usage: git blame <file>'); return 129; }
  const rel = relPath(repo, resolvePath(world, file));
  const content = world.commits.get(head).tree[rel];
  if (content === undefined) { ctx.err(`fatal: no such path '${rel}' in HEAD`); return 128; }

  const lines = splitLines(content);
  const owner = new Array(lines.length).fill(head);
  // Follow each line back through first parents while it stays unchanged.
  let cur = head;
  let pos = lines.map((_, i) => i); // index of each HEAD line in `cur`'s version
  while (cur) {
    const c = world.commits.get(cur);
    const parent = c.parents[0];
    if (!parent) break;
    const pText = world.commits.get(parent).tree[rel];
    if (pText === undefined) break;
    const map = new Map(matchLines(splitLines(c.tree[rel]), splitLines(pText)));
    const nextPos = pos.map((p) => (p !== null && map.has(p) ? map.get(p) : null));
    nextPos.forEach((p, i) => { if (p !== null) owner[i] = parent; });
    pos = nextPos;
    if (pos.every((p) => p === null)) break;
    cur = parent;
  }
  const nameW = Math.max(...owner.map((h) => world.commits.get(h).author.name.length));
  const iso = (t) => new Date(t * 1000).toISOString().replace('T', ' ').slice(0, 19);
  ctx.out(lines.map((l, i) => {
    const c = world.commits.get(owner[i]);
    return `${short(c.hash)} (${c.author.name.padEnd(nameW)} ${iso(c.time)} +0000 ${i + 1}) ${l}`;
  }).join('\n'));
  return 0;
}

function cmdReflog(ctx, args, repo) {
  const { world } = ctx;
  const decor = decorations(world, repo);
  let limit = Infinity;
  args.forEach((a, i) => {
    if (a === '-n') limit = Number(args[i + 1]);
    else if (/^-\d+$/.test(a)) limit = Number(a.slice(1));
  });
  const rows = repo.reflog.slice(0, limit).map((e, i) => `${short(e.hash)}${i === 0 ? decorate(decor, e.hash) : ''} HEAD@{${i}}: ${e.message}`);
  if (rows.length) ctx.out(rows.join('\n'));
  return 0;
}

// --- branches --------------------------------------------------------------

function cmdBranch(ctx, args, repo) {
  const { world } = ctx;
  const flags = new Set(args.filter((a) => a.startsWith('-')));
  const names = args.filter((a) => !a.startsWith('-'));
  const cur = currentBranch(repo);
  const head = headCommit(repo);

  const upstreamArg = args.find((a) => a.startsWith('--set-upstream-to='))?.split('=')[1]
    ?? (flags.has('-u') ? names.shift() : null);
  if (upstreamArg) {
    const target = names[0] || cur;
    const [remote, ...rest] = upstreamArg.split('/');
    if (!repo.remoteRefs.has(upstreamArg)) {
      ctx.err(`fatal: the requested upstream branch '${upstreamArg}' does not exist`);
      return 128;
    }
    repo.upstream.set(target, { remote, branch: rest.join('/') });
    ctx.out(`branch '${target}' set up to track '${upstreamArg}'.`);
    return 0;
  }

  if (flags.has('-d') || flags.has('-D') || flags.has('--delete')) {
    const force = flags.has('-D');
    if (flags.has('-r')) {
      for (const n of names) {
        if (!repo.remoteRefs.has(n)) { ctx.err(`error: remote-tracking branch '${n}' not found`); return 1; }
        ctx.out(`Deleted remote-tracking branch ${n} (was ${short(repo.remoteRefs.get(n))}).`);
        repo.remoteRefs.delete(n);
      }
      return 0;
    }
    let code = 0;
    for (const n of names) {
      if (!repo.branches.has(n)) { ctx.err(`error: branch '${n}' not found.`); code = 1; continue; }
      if (n === cur) { ctx.err(`error: cannot delete branch '${n}' used by worktree at '${repo.root}'`); code = 1; continue; }
      const tip = repo.branches.get(n);
      const up = repo.upstream.get(n);
      const against = (up && repo.remoteRefs.get(`${up.remote}/${up.branch}`)) || head;
      if (!force && !(against && isAncestor(world, tip, against)) && !(head && isAncestor(world, tip, head))) {
        ctx.err(`error: the branch '${n}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${n}'`);
        code = 1;
        continue;
      }
      repo.branches.delete(n);
      repo.upstream.delete(n);
      ctx.out(`Deleted branch ${n} (was ${short(tip)}).`);
    }
    return code;
  }

  if (flags.has('-m') || flags.has('-M')) {
    const [from, to] = names.length === 2 ? names : [cur, names[0]];
    if (!to) { ctx.err('fatal: branch name required'); return 128; }
    if (repo.branches.has(to) && !flags.has('-M')) { ctx.err(`fatal: a branch named '${to}' already exists`); return 128; }
    if (from === cur && !head) { repo.head = { ref: to }; return 0; }
    if (!repo.branches.has(from)) { ctx.err(`error: refname refs/heads/${from} not found\nfatal: branch rename failed`); return 128; }
    repo.branches.set(to, repo.branches.get(from));
    repo.branches.delete(from);
    if (repo.upstream.has(from)) { repo.upstream.set(to, repo.upstream.get(from)); repo.upstream.delete(from); }
    if (from === cur) repo.head = { ref: to };
    return 0;
  }

  if (names.length && !flags.has('--list')) {
    const [name, start] = names;
    if (!/^[\w./-]+$/.test(name) || name.startsWith('-') || name.endsWith('/') || name.includes('..')) {
      ctx.err(`fatal: '${name}' is not a valid branch name`);
      return 128;
    }
    if (repo.branches.has(name)) { ctx.err(`fatal: a branch named '${name}' already exists`); return 128; }
    const at = start ? resolveRev(world, repo, start) : head;
    if (!at) { ctx.err(`fatal: not a valid object name: '${start || cur}'`); return 128; }
    repo.branches.set(name, at);
    if (start && repo.remoteRefs.has(start)) {
      const [remote, ...rest] = start.split('/');
      repo.upstream.set(name, { remote, branch: rest.join('/') });
      ctx.out(`branch '${name}' set up to track '${start}'.`);
    }
    return 0;
  }

  // Listing.
  const verbose = flags.has('-v') || flags.has('-vv');
  const rows = [];
  const all = flags.has('-a') || flags.has('--all');
  const remoteOnly = flags.has('-r') || flags.has('--remotes');
  const names2 = [...repo.branches.keys()].sort();
  const width = Math.max(0, ...names2.map((n) => n.length), ...(repo.head.detached ? [`(HEAD detached at ${short(repo.head.detached)})`.length] : []));
  const describe = (name, hash) => {
    if (!verbose) return name;
    let extra = '';
    const up = repo.upstream.get(name);
    if (flags.has('-vv') && up) {
      const ref = `${up.remote}/${up.branch}`;
      const r = repo.remoteRefs.get(ref);
      if (!r) extra = `[${ref}: gone] `;
      else {
        const { ahead, behind } = aheadBehind(world, hash, r);
        const bits = [ahead && `ahead ${ahead}`, behind && `behind ${behind}`].filter(Boolean);
        extra = `[${ref}${bits.length ? `: ${bits.join(', ')}` : ''}] `;
      }
    }
    return `${name.padEnd(width)} ${short(hash)} ${extra}${subject(world.commits.get(hash))}`;
  };
  if (!remoteOnly) {
    if (repo.head.detached) rows.push(`* ${describe(`(HEAD detached at ${short(repo.head.detached)})`, repo.head.detached)}`);
    for (const n of names2) rows.push(`${n === cur ? '*' : ' '} ${describe(n, repo.branches.get(n))}`);
  }
  if (all || remoteOnly) {
    for (const [n] of [...repo.remoteRefs].sort()) rows.push(`  ${all ? 'remotes/' : ''}${n}`);
  }
  if (rows.length) ctx.out(rows.join('\n'));
  return 0;
}

/** Commits only reachable from `hash` (so lost when HEAD moves away from it). */
function orphanedBy(world, repo, hash) {
  const kept = new Set();
  for (const h of [...repo.branches.values(), ...repo.remoteRefs.values(), ...[...repo.tags.values()].map((t) => t.target)]) {
    for (const x of ancestors(world, h)) kept.add(x);
  }
  return history(world, [hash]).filter((c) => !kept.has(c.hash));
}

/** Point HEAD at a branch or commit and update the files. Shared by switch and checkout. */
function moveTo(ctx, repo, target, { detach = false, createName = null, verb = 'checkout', label = null }) {
  const { world } = ctx;
  if (repo.merge?.conflicts.length) {
    ctx.err(`error: you need to resolve your current index first\n${repo.merge.conflicts.map((p) => `${p}: needs merge`).join('\n')}`);
    return 1;
  }
  if (repo.merge) {
    const doing = { merge: 'merging', revert: 'reverting', 'cherry-pick': 'cherry-picking' }[repo.merge.kind];
    ctx.err(`fatal: cannot switch branch while ${doing}\nConsider "git ${repo.merge.kind} --quit" or "git worktree add".`);
    return 128;
  }
  const fromLabel = repo.head.detached ? short(repo.head.detached) : currentBranch(repo);
  const oldDetached = repo.head.detached;
  const targetHash = detach ? target : (createName ? target : repo.branches.get(target));

  if (targetHash) {
    const result = checkoutTree(world, repo, treeOf(world, targetHash));
    if (result.dirty.length) {
      ctx.err(`error: Your local changes to the following files would be overwritten by checkout:\n${result.dirty.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you switch branches.\nAborting`);
      return 1;
    }
    if (result.untracked.length) {
      ctx.err(`error: The following untracked working tree files would be overwritten by checkout:\n${result.untracked.map((p) => `\t${p}`).join('\n')}\nPlease move or remove them before you switch branches.\nAborting`);
      return 1;
    }
  }
  const prev = repo.head;
  if (detach) repo.head = { detached: targetHash };
  else {
    if (createName) repo.branches.set(createName, targetHash);
    repo.head = { ref: createName || target };
  }
  if (!prev.detached) repo.previousBranch = prev.ref;

  const out = [];
  const newHead = headCommit(repo);
  if (oldDetached && !detach && newHead !== oldDetached) {
    const lost = orphanedBy(world, repo, oldDetached);
    if (lost.length) {
      out.push(`Warning: you are leaving ${plural(lost.length, 'commit')} behind, not connected to`, 'any of your branches:', '');
      for (const c of lost.slice(0, 4)) out.push(`  ${short(c.hash)} ${subject(c)}`);
      out.push('', 'If you want to keep it by creating a new branch, this may be a good time', 'to do so with:', '', ` git branch <new-branch-name> ${short(oldDetached)}`, '');
    } else {
      out.push(`Previous HEAD position was ${short(oldDetached)} ${subject(world.commits.get(oldDetached))}`);
    }
  }
  for (const p of dirtyPaths(world, repo)) {
    const work = readWorktree(world, repo);
    out.push(`${work.has(p) ? 'M' : 'D'}\t${p}`);
  }
  if (detach) {
    const c = world.commits.get(targetHash);
    if (!oldDetached) {
      out.push(
        `Note: switching to '${label || short(targetHash)}'.`, '',
        "You are in 'detached HEAD' state. You can look around, make experimental",
        'changes and commit them, and you can discard any commits you make in this',
        'state without impacting any branches by switching back to a branch.', '',
        'If you want to create a new branch to retain commits you create, you may',
        'do so (now or later) by using -c with the switch command. Example:', '',
        '  git switch -c <new-branch-name>', '',
        'Or undo this operation with:', '',
        '  git switch -', '',
      );
    } else if (oldDetached !== targetHash) out.push(`Previous HEAD position was ${short(oldDetached)} ${subject(world.commits.get(oldDetached))}`);
    out.push(`HEAD is now at ${short(c.hash)} ${subject(c)}`);
  } else if (createName) {
    out.push(`Switched to a new branch '${createName}'`);
  } else {
    out.push(`Switched to branch '${target}'`);
    const up = trackingLines(world, repo);
    if (up.length) out.push(...up);
  }
  if (targetHash) logHead(repo, targetHash, `${verb}: moving from ${fromLabel} to ${createName || label || target}`);
  ctx.out(out.join('\n'));
  return 0;
}

/** `git switch x` where only origin/x exists: make a local tracking branch. */
function trackRemote(ctx, repo, name, verb) {
  const ref = [...repo.remoteRefs.keys()].find((r) => r.split('/').slice(1).join('/') === name);
  if (!ref) return null;
  const code = moveTo(ctx, repo, repo.remoteRefs.get(ref), { createName: name, verb });
  if (code === 0) {
    repo.upstream.set(name, { remote: ref.split('/')[0], branch: name });
    ctx.out(`branch '${name}' set up to track '${ref}'.`);
  }
  return code;
}

function cmdSwitch(ctx, args, repo) {
  const { world } = ctx;
  let create = null, force = false, detach = false;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-c' || a === '--create') create = args[++i];
    else if (a === '-C' || a === '--force-create') { create = args[++i]; force = true; }
    else if (a === '-d' || a === '--detach') detach = true;
    else rest.push(a);
  }
  const head = headCommit(repo);
  if (create) {
    if (!create || create.startsWith('-')) { ctx.err("fatal: missing branch name; try -c"); return 128; }
    if (repo.branches.has(create) && !force) { ctx.err(`fatal: a branch named '${create}' already exists`); return 128; }
    if (!head && !rest[0]) {
      repo.head = { ref: create };
      ctx.out(`Switched to a new branch '${create}'`);
      return 0;
    }
    const start = rest[0] ? resolveRev(world, repo, rest[0]) : head;
    if (!start) { ctx.err(`fatal: invalid reference: ${rest[0]}`); return 128; }
    const code = moveTo(ctx, repo, start, { createName: create, verb: 'checkout' });
    if (code === 0 && rest[0] && repo.remoteRefs.has(rest[0])) {
      repo.upstream.set(create, { remote: rest[0].split('/')[0], branch: rest[0].split('/').slice(1).join('/') });
      ctx.out(`branch '${create}' set up to track '${rest[0]}'.`);
    }
    return code;
  }
  let name = rest[0];
  if (!name) { ctx.err('fatal: missing branch or commit argument'); return 128; }
  if (name === '-') {
    if (!repo.previousBranch) { ctx.err('fatal: invalid reference: @{-1}'); return 128; }
    name = repo.previousBranch;
  }
  if (detach) {
    const h = resolveRev(world, repo, name);
    if (!h) { ctx.err(`fatal: invalid reference: ${name}`); return 128; }
    return moveTo(ctx, repo, h, { detach: true, verb: 'checkout', label: name });
  }
  if (name === currentBranch(repo)) { ctx.out(`Already on '${name}'`); return 0; }
  if (repo.branches.has(name)) return moveTo(ctx, repo, name, { verb: 'checkout' });
  const tracked = trackRemote(ctx, repo, name, 'checkout');
  if (tracked !== null) return tracked;
  if (resolveRev(world, repo, name)) {
    ctx.err(`fatal: a branch is expected, got commit '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
    return 128;
  }
  ctx.err(`fatal: invalid reference: ${name}`);
  return 128;
}

function restorePaths(ctx, repo, specs, source, { toIndex, toWork, verbPhrase }) {
  const { world } = ctx;
  const sourceTree = source === null ? Object.fromEntries(repo.index) : treeOf(world, source);
  const work = readWorktree(world, repo);
  let count = 0;
  for (const spec of specs) {
    const m = pathMatcher(world, repo, spec);
    const pool = new Set([...Object.keys(sourceTree), ...(toIndex ? repo.index.keys() : []), ...(toWork && source !== null ? repo.index.keys() : [])]);
    const hits = m ? [...pool].filter((p) => m.test(p)) : [];
    if (!hits.length) {
      ctx.err(`error: pathspec '${spec}' did not match any file(s) known to git`);
      return 1;
    }
    for (const p of hits) {
      const v = sourceTree[p];
      if (toIndex) { if (v === undefined) repo.index.delete(p); else repo.index.set(p, v); }
      if (toWork && work.get(p) !== v) writeWork(world, repo, p, v);
      if (repo.merge) repo.merge.conflicts = repo.merge.conflicts.filter((c) => c !== p);
      count++;
    }
  }
  if (verbPhrase) ctx.out(`Updated ${plural(count, 'path')} from ${verbPhrase}`);
  return 0;
}

function cmdCheckout(ctx, args, repo) {
  const { world } = ctx;
  const dash = args.indexOf('--');
  if (dash >= 0) {
    const before = args.slice(0, dash).filter((a) => !a.startsWith('-'));
    const paths = args.slice(dash + 1);
    const src = before[0] ? resolveRev(world, repo, before[0]) : null;
    if (before[0] && !src) return unknownRevision(ctx, before[0]);
    return restorePaths(ctx, repo, paths, src, { toIndex: !!src, toWork: true, verbPhrase: src ? short(src) : 'the index' });
  }
  let create = null, force = false;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-b') create = args[++i];
    else if (args[i] === '-B') { create = args[++i]; force = true; }
    else if (args[i] === '--detach') rest.push('--detach');
    else rest.push(args[i]);
  }
  if (create) return cmdSwitch(ctx, [force ? '-C' : '-c', create, ...rest], repo);
  const detachFlag = rest.includes('--detach');
  let target = rest.find((a) => a !== '--detach');
  if (!target) { ctx.err("fatal: you must specify path(s) to restore"); return 128; }
  if (target === '-') target = repo.previousBranch || target;
  if (!detachFlag && repo.branches.has(target)) {
    if (target === currentBranch(repo)) { ctx.out(`Already on '${target}'`); return 0; }
    return moveTo(ctx, repo, target, { verb: 'checkout' });
  }
  const hash = resolveRev(world, repo, target);
  if (hash) return moveTo(ctx, repo, hash, { detach: true, verb: 'checkout', label: target });
  const tracked = trackRemote(ctx, repo, target, 'checkout');
  if (tracked !== null) return tracked;
  // Not a branch or commit: treat the arguments as files to restore.
  const files = rest.filter((a) => a !== '--detach');
  const known = files.every((f) => {
    const m = pathMatcher(world, repo, f);
    return m && [...repo.index.keys()].some((p) => m.test(p));
  });
  if (known) return restorePaths(ctx, repo, files, null, { toIndex: false, toWork: true, verbPhrase: 'the index' });
  ctx.err(`error: pathspec '${target}' did not match any file(s) known to git`);
  return 1;
}

function cmdRestore(ctx, args, repo) {
  const { world } = ctx;
  let staged = false, worktree = false, source = null;
  const specs = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--staged' || a === '--stage' || a === '-S') staged = true;
    else if (a === '--worktree' || a === '-W') worktree = true;
    else if (a === '-s' || a === '--source') source = args[++i];
    else if (a.startsWith('--source=')) source = a.slice(9);
    else if (a !== '--') specs.push(a);
  }
  if (!specs.length) { ctx.err('fatal: you must specify path(s) to restore'); return 128; }
  if (!staged) worktree = true;
  let src = null;
  if (source) {
    src = resolveRev(world, repo, source);
    if (!src) { ctx.err(`fatal: could not resolve ${source}`); return 128; }
  } else if (staged) {
    src = headCommit(repo);
    if (!src) {
      // Nothing committed yet: unstaging just empties the index entry.
      for (const spec of specs) {
        const m = pathMatcher(world, repo, spec);
        for (const p of [...repo.index.keys()]) if (m?.test(p)) repo.index.delete(p);
      }
      return 0;
    }
  }
  return restorePaths(ctx, repo, specs, src, { toIndex: staged, toWork: worktree });
}

function cmdReset(ctx, args, repo) {
  const { world } = ctx;
  let mode = 'mixed';
  const rest = [];
  for (const a of args) {
    if (a === '--soft' || a === '--mixed' || a === '--hard') mode = a.slice(2);
    else if (a === '-q' || a === '--quiet') continue;
    else if (a.startsWith('-') && a !== '--') {
      ctx.err(`error: unknown option \`${a.replace(/^-+/, '')}'\nusage: git reset [--mixed | --soft | --hard] [<commit>]`);
      return 129;
    } else rest.push(a);
  }
  const dash = rest.indexOf('--');
  let revArg = null, paths = [];
  if (dash >= 0) { revArg = rest.slice(0, dash)[0] ?? null; paths = rest.slice(dash + 1); }
  else if (rest.length) {
    if (resolveRev(world, repo, rest[0])) { revArg = rest[0]; paths = rest.slice(1); }
    else if (/^(HEAD|@)|[~^]/.test(rest[0])) return unknownRevision(ctx, rest[0]);
    else paths = rest;
  }
  if (paths.length) {
    const src = revArg ? resolveRev(world, repo, revArg) : headCommit(repo);
    if (!src) {
      for (const spec of paths) {
        const m = pathMatcher(world, repo, spec);
        for (const p of [...repo.index.keys()]) if (m?.test(p)) repo.index.delete(p);
      }
      return 0;
    }
    const code = restorePaths(ctx, repo, paths, src, { toIndex: true, toWork: false });
    if (code === 0) {
      const s = computeStatus(world, repo);
      if (s.unstaged.length) ctx.out(`Unstaged changes after reset:\n${s.unstaged.map((e) => `${e.kind === 'deleted' ? 'D' : 'M'}\t${e.path}`).join('\n')}`);
    }
    return code;
  }

  const target = revArg ? resolveRev(world, repo, revArg) : headCommit(repo);
  if (!target) {
    if (!revArg) { repo.index.clear(); return 0; }
    return unknownRevision(ctx, revArg);
  }
  const tree = treeOf(world, target);
  if (mode === 'hard') forceTo(world, repo, tree);
  else if (mode === 'mixed') repo.index = new Map(Object.entries(tree));
  setHead(repo, target);
  if (mode !== 'soft') repo.merge = null;
  logHead(repo, target, `reset: moving to ${revArg || 'HEAD'}`);
  if (mode === 'hard') ctx.out(`HEAD is now at ${short(target)} ${subject(world.commits.get(target))}`);
  else if (mode === 'mixed') {
    const s = computeStatus(world, repo);
    if (s.unstaged.length) ctx.out(`Unstaged changes after reset:\n${s.unstaged.map((e) => `${e.kind === 'deleted' ? 'D' : 'M'}\t${e.path}`).join('\n')}`);
  }
  return 0;
}

// --- merge / rebase / revert / cherry-pick ----------------------------------

function mergeLabel(name, repo) {
  if (repo.remoteRefs.has(name)) return `Merge remote-tracking branch '${name}'`;
  if (repo.branches.has(name)) return `Merge branch '${name}'`;
  return `Merge commit '${name}'`;
}

/**
 * Merge `theirs` into the current branch. `label` names it in conflict markers
 * and the default message. Used by git merge and git pull.
 */
function doMerge(ctx, repo, theirs, { label, message, noFF = false, ffOnly = false, reflogVerb }) {
  const { world } = ctx;
  const head = headCommit(repo);
  const cur = currentBranch(repo);

  if (!head) {
    // Merging into a branch with no commits yet just adopts the other history.
    const r = checkoutTree(world, repo, treeOf(world, theirs));
    if (r.untracked.length) {
      ctx.err(`error: The following untracked working tree files would be overwritten by merge:\n${r.untracked.map((p) => `\t${p}`).join('\n')}\nPlease move or remove them before you merge.\nAborting`);
      return 1;
    }
    setHead(repo, theirs);
    logHead(repo, theirs, `${reflogVerb}: Fast-forward`);
    return 0;
  }
  if (isAncestor(world, theirs, head)) { ctx.out('Already up to date.'); return 0; }

  const headT = headTree(world, repo);
  if (isAncestor(world, head, theirs) && !noFF) {
    const target = treeOf(world, theirs);
    const r = checkoutTree(world, repo, target);
    if (r.dirty.length || r.untracked.length) {
      ctx.err(`error: Your local changes to the following files would be overwritten by merge:\n${[...r.dirty, ...r.untracked].map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`);
      return 1;
    }
    setHead(repo, theirs);
    logHead(repo, theirs, `${reflogVerb}: Fast-forward`);
    ctx.out([`Updating ${short(head)}..${short(theirs)}`, 'Fast-forward', ...diffstatLines(headT, target)].join('\n'));
    return 0;
  }
  if (ffOnly) {
    ctx.err("hint: Diverging branches can't be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nfatal: Not possible to fast-forward, aborting.");
    return 128;
  }

  const base = mergeBase(world, head, theirs);
  const result = mergeTrees(treeOf(world, base), headT, treeOf(world, theirs), 'HEAD', label);
  const touched = changedPaths(headT, result.tree);
  const blocked = dirtyPaths(world, repo).filter((p) => touched.includes(p));
  if (blocked.length) {
    ctx.err(`error: Your local changes to the following files would be overwritten by merge:\n${blocked.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`);
    return 1;
  }
  const msg = message || `${mergeLabel(label, repo)}${cur && cur !== 'main' && cur !== 'master' ? ` into ${cur}` : ''}`;
  applyTree(world, repo, headT, result.tree, result.conflicts);
  if (result.conflicts.length) {
    repo.merge = { kind: 'merge', theirs, message: msg, conflicts: [...result.conflicts] };
    ctx.out(result.messages.join('\n'));
    ctx.err('Automatic merge failed; fix conflicts and then commit the result.');
    return 1;
  }
  const hash = makeCommit(world, { tree: result.tree, parents: [head, theirs], message: msg, author: identity(world, repo) });
  setHead(repo, hash);
  logHead(repo, hash, `${reflogVerb}: Merge made by the 'ort' strategy.`);
  ctx.out([...result.messages.filter((m) => m.startsWith('Auto')), "Merge made by the 'ort' strategy.", ...diffstatLines(headT, result.tree)].join('\n'));
  return 0;
}

function abortOperation(ctx, repo, kind) {
  const { world } = ctx;
  if (!repo.merge || repo.merge.kind !== kind) {
    ctx.err(kind === 'merge' ? 'fatal: There is no merge to abort (MERGE_HEAD missing).' : `error: no ${kind} in progress\nfatal: ${kind} failed`);
    return 128;
  }
  forceTo(world, repo, headTree(world, repo));
  repo.merge = null;
  return 0;
}

function cmdMerge(ctx, args, repo) {
  const { world } = ctx;
  if (args.includes('--abort')) return abortOperation(ctx, repo, 'merge');
  if (args.includes('--continue')) {
    if (!repo.merge) { ctx.err('fatal: There is no merge in progress (MERGE_HEAD missing).'); return 128; }
    return cmdCommit(ctx, [], repo);
  }
  let message = null;
  const names = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-m') message = args[++i];
    else if (!args[i].startsWith('-')) names.push(args[i]);
  }
  if (repo.merge) {
    ctx.err(repo.merge.conflicts.length
      ? "error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict."
      : 'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.');
    return 128;
  }
  const name = names[0];
  if (!name) { ctx.err('fatal: No remote for the current branch.'); return 128; }
  const theirs = resolveRev(world, repo, name);
  if (!theirs) { ctx.err(`merge: ${name} - not something we can merge`); return 1; }
  return doMerge(ctx, repo, theirs, {
    label: name, message, noFF: args.includes('--no-ff'), ffOnly: args.includes('--ff-only'), reflogVerb: `merge ${name}`,
  });
}

/** Apply (or undo) one commit's change on top of HEAD: cherry-pick and revert. */
function applyChange(ctx, repo, kind, spec, args) {
  const { world } = ctx;
  if (args.includes('--abort')) return abortOperation(ctx, repo, kind);
  if (args.includes('--continue')) {
    if (!repo.merge || repo.merge.kind !== kind) { ctx.err(`error: no ${kind} in progress\nfatal: ${kind} failed`); return 128; }
    return cmdCommit(ctx, [], repo);
  }
  if (!spec) { ctx.err(`usage: git ${kind} <commit>...`); return 129; }
  const hash = resolveRev(world, repo, spec);
  if (!hash) { ctx.err(`fatal: bad revision '${spec}'`); return 128; }
  const c = world.commits.get(hash);
  if (c.parents.length > 1) {
    ctx.err(`error: commit ${c.hash} is a merge but no -m option was given.\nfatal: ${kind} failed`);
    return 128;
  }
  if (dirtyPaths(world, repo).length) {
    ctx.err(`error: your local changes would be overwritten by ${kind}.\nhint: commit your changes or stash them to proceed.\nfatal: ${kind} failed`);
    return 128;
  }
  const parentTree = treeOf(world, c.parents[0]);
  const headT = headTree(world, repo);
  const label = `${short(hash)} (${subject(c)})`;
  const result = kind === 'revert'
    ? mergeTrees(c.tree, headT, parentTree, 'HEAD', `parent of ${label}`)
    : mergeTrees(parentTree, headT, c.tree, 'HEAD', label);
  const message = kind === 'revert' ? `Revert "${subject(c)}"\n\nThis reverts commit ${c.hash}.` : c.message;
  applyTree(world, repo, headT, result.tree, result.conflicts);
  if (result.conflicts.length) {
    repo.merge = { kind, commit: hash, message, conflicts: [...result.conflicts] };
    ctx.out(result.messages.join('\n'));
    ctx.err(`error: could not ${kind} ${short(hash)}... ${subject(c)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${kind} --continue".\nhint: To abort and get back to the state before "git ${kind}",\nhint: run "git ${kind} --abort".`);
    return 1;
  }
  if (!treesDiffer(result.tree, headT)) {
    ctx.err(`On branch ${currentBranch(repo)}\nnothing to commit, working tree clean\nThe previous ${kind} is now empty.`);
    return 1;
  }
  const head = headCommit(repo);
  const newHash = makeCommit(world, {
    tree: result.tree, parents: [head], message, author: kind === 'revert' ? identity(world, repo) : c.author,
  });
  setHead(repo, newHash);
  logHead(repo, newHash, `${kind}: ${subject({ message })}`);
  ctx.out([`[${currentBranch(repo) || 'detached HEAD'} ${short(newHash)}] ${subject({ message })}`, ...summaryLines(headT, result.tree)].join('\n'));
  return 0;
}

function cmdRebase(ctx, args, repo) {
  const { world } = ctx;
  if (args.includes('-i') || args.includes('--interactive')) {
    ctx.err('Interactive rebase needs a text editor, which this practice terminal does not have.\nUse git rebase <branch> here; on your own computer git rebase -i opens your editor.');
    return 1;
  }
  if (args.includes('--abort') || args.includes('--continue')) {
    ctx.err('fatal: No rebase in progress?');
    return 128;
  }
  const upstreamName = args.find((a) => !a.startsWith('-'));
  const cur = currentBranch(repo);
  const up = cur && repo.upstream.get(cur);
  const name = upstreamName || (up && `${up.remote}/${up.branch}`);
  const onto = name && resolveRev(world, repo, name);
  if (!onto) { ctx.err(`fatal: invalid upstream '${upstreamName || ''}'`); return 128; }
  const head = headCommit(repo);
  if (dirtyPaths(world, repo).length) {
    ctx.err('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.');
    return 1;
  }
  if (isAncestor(world, onto, head)) { ctx.out(`Current branch ${cur} is up to date.`); return 0; }
  const startTree = headTree(world, repo);
  if (isAncestor(world, head, onto)) {
    forceTo(world, repo, treeOf(world, onto));
    setHead(repo, onto);
    logHead(repo, onto, `rebase (finish): returning to refs/heads/${cur}`);
    ctx.out(`Successfully rebased and updated refs/heads/${cur}.`);
    return 0;
  }
  const base = mergeBase(world, head, onto);
  const todo = [];
  for (let h = head; h && h !== base; h = world.commits.get(h).parents[0]) {
    const c = world.commits.get(h);
    if (c.parents.length < 2) todo.unshift(c);
  }
  let tip = onto;
  const ontoAncestors = ancestors(world, onto);
  for (const c of todo) {
    const result = mergeTrees(treeOf(world, c.parents[0]), treeOf(world, tip), c.tree, `${short(tip)}`, `${short(c.hash)} (${subject(c)})`);
    if (result.conflicts.length) {
      forceTo(world, repo, startTree);
      ctx.out(result.messages.join('\n'));
      ctx.err(`error: could not apply ${short(c.hash)}... ${subject(c)}\nPocket Lab note: resolving conflicts in the middle of a rebase is not simulated here,\nso the rebase was aborted and your branch is unchanged. Use git merge ${name} instead.`);
      return 1;
    }
    if (ontoAncestors.has(c.hash) || !treesDiffer(result.tree, treeOf(world, tip))) continue;
    tip = makeCommit(world, { tree: result.tree, parents: [tip], message: c.message, author: c.author });
  }
  forceTo(world, repo, treeOf(world, tip));
  setHead(repo, tip);
  logHead(repo, tip, `rebase (finish): returning to refs/heads/${cur}`);
  ctx.out(`Successfully rebased and updated refs/heads/${cur}.`);
  return 0;
}

// --- stash -----------------------------------------------------------------

function cmdStash(ctx, args, repo) {
  const { world } = ctx;
  const sub = ['push', 'save', 'list', 'pop', 'apply', 'drop', 'clear', 'show'].includes(args[0]) ? args[0] : 'push';
  const rest = sub === args[0] ? args.slice(1) : args;
  const head = headCommit(repo);
  const pick = () => {
    const ref = rest.find((a) => /^stash@\{\d+\}$/.test(a) || /^\d+$/.test(a));
    const n = ref ? Number(ref.match(/\d+/)[0]) : 0;
    return n;
  };

  if (sub === 'list') {
    if (repo.stash.length) ctx.out(repo.stash.map((s, i) => `stash@{${i}}: ${s.label}`).join('\n'));
    return 0;
  }
  if (sub === 'clear') { repo.stash = []; return 0; }

  if (sub === 'push' || sub === 'save') {
    if (!head) { ctx.err("You do not have the initial commit yet"); return 1; }
    let message = null;
    const withUntracked = rest.includes('-u') || rest.includes('--include-untracked');
    for (let i = 0; i < rest.length; i++) if (rest[i] === '-m' || rest[i] === '--message') message = rest[++i];
    if (sub === 'save') message = rest.filter((a) => !a.startsWith('-')).join(' ') || null;
    const work = readWorktree(world, repo);
    const headT = headTree(world, repo);
    const tracked = new Set([...Object.keys(headT), ...repo.index.keys()]);
    const status = computeStatus(world, repo);
    const untracked = withUntracked ? [...work.keys()].filter((p) => !tracked.has(p) && !ignoreMatcher(world, repo)(p)) : [];
    if (!dirtyPaths(world, repo).length && !untracked.length) { ctx.out('No local changes to save'); return 0; }
    void status;
    const entry = {
      base: head,
      index: new Map(repo.index),
      work: Object.fromEntries([...tracked].map((p) => [p, work.get(p)])),
      untracked: Object.fromEntries(untracked.map((p) => [p, work.get(p)])),
      label: message ? `On ${currentBranch(repo) || '(no branch)'}: ${message}` : `WIP on ${currentBranch(repo) || '(no branch)'}: ${short(head)} ${subject(world.commits.get(head))}`,
    };
    entry.id = blobId(JSON.stringify([entry.label, entry.work, world.time, repo.stash.length]));
    repo.stash.unshift(entry);
    forceTo(world, repo, headT);
    for (const p of untracked) writeWork(world, repo, p, undefined);
    ctx.out(`Saved working directory and index state ${entry.label}`);
    return 0;
  }

  const n = pick();
  const entry = repo.stash[n];
  if (!entry) {
    ctx.err(repo.stash.length ? `error: stash@{${n}} is not a valid reference` : 'No stash entries found.');
    return 1;
  }
  if (sub === 'drop') {
    repo.stash.splice(n, 1);
    ctx.out(`Dropped stash@{${n}} (${entry.id})`);
    return 0;
  }
  if (sub === 'show') {
    const after = {};
    for (const [p, v] of Object.entries(entry.work)) if (v !== undefined) after[p] = v;
    ctx.out(diffstatLines(treeOf(world, entry.base), after).join('\n'));
    return 0;
  }

  // apply / pop
  const work = readWorktree(world, repo);
  const headT = headTree(world, repo);
  const baseT = treeOf(world, entry.base);
  const dirty = dirtyPaths(world, repo);
  const clash = Object.keys(entry.work).filter((p) => entry.work[p] !== baseT[p] && dirty.includes(p));
  if (clash.length) {
    ctx.err(`error: Your local changes to the following files would be overwritten by merge:\n${clash.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`);
    return 1;
  }
  const taken = Object.keys(entry.untracked).filter((p) => work.has(p));
  if (taken.length) {
    ctx.err(`${taken.map((p) => `${p} already exists, no checkout`).join('\n')}\nerror: could not restore untracked files from stash`);
    return 1;
  }
  const conflicts = [];
  for (const [p, s] of Object.entries(entry.work)) {
    const b = baseT[p], h = headT[p];
    if (s === b) continue;
    let result;
    if (h === b || h === s) result = s;
    else if (s === undefined || h === undefined) { result = h ?? s; conflicts.push(p); }
    else {
      const m = merge3(b ?? '', h, s, 'Updated upstream', 'Stashed changes');
      result = m.content;
      if (m.conflict) conflicts.push(p);
    }
    writeWork(world, repo, p, result);
    if (b === undefined && entry.index.has(p) && result !== undefined) repo.index.set(p, result);
  }
  for (const [p, v] of Object.entries(entry.untracked)) writeWork(world, repo, p, v);

  if (conflicts.length) {
    ctx.out(conflicts.map((p) => `Auto-merging ${p}\nCONFLICT (content): Merge conflict in ${p}`).join('\n'));
    ctx.err(sub === 'pop' ? 'The stash entry is kept in case you need it again.' : 'error: conflicts in stashed changes');
    return 1;
  }
  ctx.out(statusLong(world, repo).join('\n'));
  if (sub === 'pop') {
    repo.stash.splice(n, 1);
    ctx.out(`Dropped refs/stash@{${n}} (${entry.id})`);
  }
  return 0;
}

// --- tags ------------------------------------------------------------------

function cmdTag(ctx, args, repo) {
  const { world } = ctx;
  let annotate = false, message = null, del = false, list = false;
  const names = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-a' || a === '--annotate') annotate = true;
    else if (a === '-m') { message = args[++i]; annotate = true; }
    else if (a === '-d' || a === '--delete') del = true;
    else if (a === '-l' || a === '--list') list = true;
    else names.push(a);
  }
  if (del) {
    for (const n of names) {
      if (!repo.tags.has(n)) { ctx.err(`error: tag '${n}' not found.`); return 1; }
      ctx.out(`Deleted tag '${n}' (was ${short(repo.tags.get(n).target)})`);
      repo.tags.delete(n);
    }
    return 0;
  }
  if (!names.length || list) {
    const re = names[0] ? new RegExp(`^${names[0].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`) : null;
    const tags = [...repo.tags.keys()].sort().filter((t) => !re || re.test(t));
    if (tags.length) ctx.out(tags.join('\n'));
    return 0;
  }
  const [name, at] = names;
  if (repo.tags.has(name)) { ctx.err(`fatal: tag '${name}' already exists`); return 128; }
  const target = at ? resolveRev(world, repo, at) : headCommit(repo);
  if (!target) { ctx.err(`fatal: Failed to resolve '${at || 'HEAD'}' as a valid ref.`); return 128; }
  if (annotate && message === null) { ctx.err(NO_EDITOR.replace('commit', 'tag').replace('git commit -m "Describe your change"', `git tag -a ${name} -m "Describe this release"`)); return 1; }
  world.time += 60;
  repo.tags.set(name, { target, message: annotate ? message : null, tagger: identity(world, repo), time: world.time });
  return 0;
}

// --- remotes ---------------------------------------------------------------

function cmdRemote(ctx, args, repo) {
  const [sub, ...rest] = args;
  if (!sub || sub === '-v' || sub === '--verbose') {
    const rows = [];
    for (const [name, url] of [...repo.remotes].sort()) {
      if (sub) rows.push(`${name}\t${url} (fetch)`, `${name}\t${url} (push)`);
      else rows.push(name);
    }
    if (rows.length) ctx.out(rows.join('\n'));
    return 0;
  }
  if (sub === 'add') {
    const [name, url] = rest;
    if (!name || !url) { ctx.err('usage: git remote add <name> <url>'); return 129; }
    if (repo.remotes.has(name)) { ctx.err(`error: remote ${name} already exists.`); return 3; }
    repo.remotes.set(name, url);
    return 0;
  }
  if (sub === 'remove' || sub === 'rm') {
    const [name] = rest;
    if (!repo.remotes.has(name)) { ctx.err(`error: No such remote: '${name}'`); return 2; }
    repo.remotes.delete(name);
    for (const r of [...repo.remoteRefs.keys()]) if (r.startsWith(`${name}/`)) repo.remoteRefs.delete(r);
    for (const [b, up] of [...repo.upstream]) if (up.remote === name) repo.upstream.delete(b);
    return 0;
  }
  if (sub === 'rename') {
    const [from, to] = rest;
    if (!repo.remotes.has(from)) { ctx.err(`error: No such remote: '${from}'`); return 2; }
    repo.remotes.set(to, repo.remotes.get(from));
    repo.remotes.delete(from);
    for (const [r, h] of [...repo.remoteRefs]) {
      if (r.startsWith(`${from}/`)) { repo.remoteRefs.delete(r); repo.remoteRefs.set(`${to}/${r.slice(from.length + 1)}`, h); }
    }
    for (const up of repo.upstream.values()) if (up.remote === from) up.remote = to;
    return 0;
  }
  if (sub === 'set-url') {
    const [name, url] = rest;
    if (!repo.remotes.has(name)) { ctx.err(`error: No such remote '${name}'`); return 2; }
    repo.remotes.set(name, url);
    return 0;
  }
  if (sub === 'get-url') {
    const [name] = rest;
    if (!repo.remotes.has(name)) { ctx.err(`error: No such remote '${name}'`); return 2; }
    ctx.out(repo.remotes.get(name));
    return 0;
  }
  if (sub === 'show') {
    const [name] = rest;
    if (!repo.remotes.has(name)) { ctx.err(`error: No such remote '${name}'`); return 2; }
    const url = repo.remotes.get(name);
    const branches = [...repo.remoteRefs.keys()].filter((r) => r.startsWith(`${name}/`)).map((r) => r.slice(name.length + 1));
    ctx.out([`* remote ${name}`, `  Fetch URL: ${url}`, `  Push  URL: ${url}`, `  HEAD branch: ${repo.remoteHead.get(name) || '(unknown)'}`, '  Remote branches:', ...branches.map((b) => `    ${b} tracked`)].join('\n'));
    return 0;
  }
  ctx.err(`error: unknown subcommand: \`${sub}\``);
  return 129;
}

/** Look up the GitHub repo behind a remote, printing git's errors if it isn't there. */
function reachRemote(ctx, repo, remoteName, { forPush = false } = {}) {
  const { world } = ctx;
  const url = repo.remotes.get(remoteName) ?? remoteName;
  if (!repo.remotes.has(remoteName) && !githubSlug(remoteName)) {
    ctx.err(`fatal: '${remoteName}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`);
    return null;
  }
  const slug = githubSlug(url);
  if (!slug) {
    ctx.err(`fatal: unable to access '${url}': Could not resolve host: ${url.replace(/^\w+:\/\//, '').split('/')[0]}`);
    return null;
  }
  if (/^(git@|ssh:)/.test(url) && !world.sshKeyOnGitHub) {
    ctx.err('git@github.com: Permission denied (publickey).\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.');
    return null;
  }
  const remote = world.github.get(slug);
  if (!remote || (remote.isPrivate && remote.owner !== GITHUB_USER)) {
    ctx.err(`remote: Repository not found.\nfatal: repository '${url.replace(/\.git$/, '')}.git/' not found`.replace('.git.git', '.git'));
    return null;
  }
  if (forPush && remote.owner !== GITHUB_USER && !remote.collaborators?.includes(GITHUB_USER)) {
    ctx.err(`remote: Permission to ${slug}.git denied to ${GITHUB_USER}.\nfatal: unable to access '${githubUrlOf(url)}': The requested URL returned error: 403`);
    return null;
  }
  return { remote, url, name: repo.remotes.has(remoteName) ? remoteName : null };
}

const githubUrlOf = (url) => `https://github.com/${githubSlug(url)}.git/`;

function cmdPush(ctx, args, repo) {
  const { world } = ctx;
  let setUp = false, force = false, tags = false, del = false, all = false;
  const pos = [];
  for (const a of args) {
    if (a === '-u' || a === '--set-upstream') setUp = true;
    else if (a === '-f' || a === '--force' || a === '--force-with-lease') force = true;
    else if (a === '--tags') tags = true;
    else if (a === '--all') all = true;
    else if (a === '-d' || a === '--delete') del = true;
    else pos.push(a);
  }
  const cur = currentBranch(repo);
  const up = cur && repo.upstream.get(cur);
  if (!repo.remotes.size && !pos[0]) {
    ctx.err('fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>');
    return 128;
  }
  const remoteName = pos[0] || up?.remote || 'origin';
  let specs = pos.slice(1);
  if (!specs.length && !tags && !all) {
    if (!cur) { ctx.err('fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>'); return 128; }
    if (!up && !setUp) {
      ctx.err(`fatal: The current branch ${cur} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remoteName} ${cur}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.`);
      return 128;
    }
    specs = [up && !setUp ? `${cur}:${up.branch}` : cur];
  }
  if (all) specs = [...repo.branches.keys()].sort();

  const target = reachRemote(ctx, repo, remoteName, { forPush: true });
  if (!target) return 128;
  const { remote, url } = target;
  const shownUrl = /^(git@|ssh:)/.test(url) ? url : githubSlug(url) ? `https://github.com/${githubSlug(url)}.git` : url;
  const lines = [];
  const rejected = [];
  let newBranchForPR = null;

  for (const spec of specs) {
    let [src, dst] = spec.includes(':') ? spec.split(':') : [spec, spec];
    if (del || src === '') {
      const name = dst || src;
      if (!remote.branches.has(name)) { ctx.err(`error: unable to delete '${name}': remote ref does not exist\nerror: failed to push some refs to '${shownUrl}'`); return 1; }
      remote.branches.delete(name);
      repo.remoteRefs.delete(`${remoteName}/${name}`);
      lines.push(` - [deleted]         ${name}`);
      continue;
    }
    if (src === 'HEAD') { src = cur || 'HEAD'; if (dst === 'HEAD') dst = src; }
    if (repo.tags.has(src) && !repo.branches.has(src)) {
      const t = repo.tags.get(src);
      if (remote.tags.has(src)) lines.push(` = [up to date]      ${src} -> ${src}`);
      else { remote.tags.set(src, { ...t }); lines.push(` * [new tag]         ${src} -> ${src}`); }
      continue;
    }
    const hash = src === 'HEAD' ? headCommit(repo) : resolveRev(world, repo, src);
    if (!hash) {
      ctx.err(`error: src refspec ${src} does not match any\nerror: failed to push some refs to '${shownUrl}'`);
      return 1;
    }
    const old = remote.branches.get(dst);
    if (!old) {
      remote.branches.set(dst, hash);
      if (remote.branches.size === 1) remote.defaultBranch = dst;
      lines.push(` * [new branch]      ${src} -> ${dst}`);
      if (dst !== remote.defaultBranch) newBranchForPR = dst;
    } else if (old === hash) {
      lines.push(null);
    } else if (isAncestor(world, old, hash)) {
      remote.branches.set(dst, hash);
      lines.push(`   ${short(old)}..${short(hash)}  ${src} -> ${dst}`);
    } else if (force) {
      remote.branches.set(dst, hash);
      lines.push(` + ${short(old)}...${short(hash)} ${src} -> ${dst} (forced update)`);
    } else {
      const known = ancestors(world, hash).has(old) || [...repo.remoteRefs.values()].some((h) => ancestors(world, h).has(old));
      rejected.push({ line: ` ! [rejected]        ${src} -> ${dst} (${known ? 'non-fast-forward' : 'fetch first'})`, known });
      continue;
    }
    repo.remoteRefs.set(`${remoteName}/${dst}`, hash);
    if (!repo.remoteHead.has(remoteName)) repo.remoteHead.set(remoteName, remote.defaultBranch);
    if (setUp && repo.branches.has(src)) {
      repo.upstream.set(src, { remote: remoteName, branch: dst });
    }
  }
  if (tags) {
    for (const [name, t] of [...repo.tags].sort()) {
      if (!remote.tags.has(name)) { remote.tags.set(name, { ...t }); lines.push(` * [new tag]         ${name} -> ${name}`); }
    }
  }

  const shown = lines.filter(Boolean);
  if (!shown.length && !rejected.length) { ctx.out('Everything up-to-date'); return 0; }
  const out = [];
  if (newBranchForPR) {
    out.push('remote: ', `remote: Create a pull request for '${newBranchForPR}' on GitHub by visiting:`, `remote:      https://github.com/${remote.slug}/pull/new/${newBranchForPR}`, 'remote: ');
  }
  out.push(`To ${shownUrl}`, ...shown, ...rejected.map((r) => r.line));
  if (setUp) {
    for (const spec of specs) {
      const [src, dst] = spec.includes(':') ? spec.split(':') : [spec, spec];
      if (repo.branches.has(src) && !rejected.some((r) => r.line.includes(` ${src} -> `))) out.push(`branch '${src}' set up to track '${remoteName}/${dst}'.`);
    }
  }
  ctx.out(out.join('\n'));
  if (rejected.length) {
    const known = rejected.every((r) => r.known);
    ctx.err(`error: failed to push some refs to '${shownUrl}'\n${known
      ? "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again."
      : "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again."}\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.`);
    return 1;
  }
  return 0;
}

/** Copy remote branches and tags into the local remote-tracking refs. */
function fetchFrom(ctx, repo, remoteName, { prune = false, quiet = false } = {}) {
  const target = reachRemote(ctx, repo, remoteName);
  if (!target) return null;
  const { remote, url } = target;
  const lines = [];
  // Pad to the longest name actually listed, as git does.
  const width = Math.max(10, ...[...remote.branches].filter(([b, h]) => repo.remoteRefs.get(`${remoteName}/${b}`) !== h).map(([b]) => b.length));
  for (const [b, hash] of [...remote.branches].sort()) {
    const ref = `${remoteName}/${b}`;
    const old = repo.remoteRefs.get(ref);
    if (old === hash) continue;
    if (!old) lines.push(` * [new branch]      ${b.padEnd(width)} -> ${ref}`);
    else if (isAncestor(ctx.world, old, hash)) lines.push(`   ${short(old)}..${short(hash)}  ${b.padEnd(width)} -> ${ref}`);
    else lines.push(` + ${short(old)}...${short(hash)} ${b.padEnd(width)} -> ${ref}  (forced update)`);
    repo.remoteRefs.set(ref, hash);
  }
  for (const ref of [...repo.remoteRefs.keys()]) {
    if (!ref.startsWith(`${remoteName}/`)) continue;
    const b = ref.slice(remoteName.length + 1);
    if (!remote.branches.has(b) && prune) {
      lines.push(` - [deleted]         ${'(none)'.padEnd(width)} -> ${ref}`);
      repo.remoteRefs.delete(ref);
    }
  }
  for (const [name, t] of [...remote.tags].sort()) {
    if (!repo.tags.has(name)) {
      repo.tags.set(name, { ...t });
      lines.push(` * [new tag]         ${name.padEnd(width)} -> ${name}`);
    }
  }
  repo.remoteHead.set(remoteName, remote.defaultBranch);
  if (lines.length && !quiet) ctx.out([`From https://github.com/${remote.slug}`, ...lines].join('\n'));
  return { remote, url, lines };
}

function cmdFetch(ctx, args, repo) {
  const prune = args.includes('--prune') || args.includes('-p');
  const names = args.includes('--all') ? [...repo.remotes.keys()] : [args.find((a) => !a.startsWith('-')) || 'origin'];
  if (!repo.remotes.size && !args.find((a) => !a.startsWith('-'))) {
    ctx.err('fatal: No remote repository specified.  Please, specify either a URL or a\nremote name from which new revisions should be fetched.');
    return 128;
  }
  for (const n of names) if (!fetchFrom(ctx, repo, n, { prune })) return 128;
  return 0;
}

function cmdPull(ctx, args, repo) {
  const rebase = args.includes('--rebase') || args.includes('-r');
  const ffOnly = args.includes('--ff-only');
  const pos = args.filter((a) => !a.startsWith('-'));
  const cur = currentBranch(repo);
  const up = cur && repo.upstream.get(cur);
  if (repo.merge) {
    ctx.err("error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
    return 128;
  }
  if (!pos.length && !up) {
    if (!repo.remotes.size) {
      ctx.err('There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>');
      return 1;
    }
    ctx.err(`There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=origin/<branch> ${cur}`);
    return 1;
  }
  const remoteName = pos[0] || up.remote;
  const branch = pos[1] || (up && up.remote === remoteName ? up.branch : cur);
  const fetched = fetchFrom(ctx, repo, remoteName, { quiet: true });
  if (!fetched) return 1;
  const ref = `${remoteName}/${branch}`;
  const theirs = repo.remoteRefs.get(ref);
  const header = [`From https://github.com/${fetched.remote.slug}`, ...fetched.lines];
  if (pos[1] && !fetched.lines.some((l) => l.includes(`${branch} `))) header.push(` * branch            ${branch.padEnd(10)} -> FETCH_HEAD`);
  if (header.length > 1) ctx.out(header.join('\n'));
  if (!theirs) { ctx.err(`fatal: couldn't find remote ref ${branch}`); return 1; }
  if (rebase) return cmdRebase(ctx, [ref], repo);
  return doMerge(ctx, repo, theirs, {
    label: ref,
    message: `Merge branch '${branch}' of https://github.com/${fetched.remote.slug}${cur && cur !== 'main' && cur !== 'master' ? ` into ${cur}` : ''}`,
    ffOnly,
    reflogVerb: 'pull',
  });
}

export function cloneInto(ctx, url, dirArg) {
  const { world } = ctx;
  const slug = githubSlug(url);
  const name = dirArg || (slug ? slug.split('/')[1] : baseName(url).replace(/\.git$/, ''));
  const dir = resolvePath(world, name);
  if (world.fs.has(dir) && children(world, dir).length) {
    ctx.err(`fatal: destination path '${name}' already exists and is not an empty directory.`);
    return null;
  }
  ctx.out(`Cloning into '${name}'...`);
  const remote = slug && world.github.get(slug);
  if (!remote || (remote.isPrivate && remote.owner !== GITHUB_USER)) {
    ctx.err(`remote: Repository not found.\nfatal: repository '${slug ? `https://github.com/${slug}.git` : url}/' not found`);
    return null;
  }
  mkdirs(world, dir);
  const repo = createRepo(dir, remote.defaultBranch);
  world.repos.set(dir, repo);
  repo.remotes.set('origin', slug ? `https://github.com/${slug}.git` : url);
  repo.remoteHead.set('origin', remote.defaultBranch);
  for (const [b, h] of remote.branches) repo.remoteRefs.set(`origin/${b}`, h);
  for (const [t, v] of remote.tags) repo.tags.set(t, { ...v });
  const tip = remote.branches.get(remote.defaultBranch);
  if (!tip) {
    ctx.err('warning: You appear to have cloned an empty repository.');
    return repo;
  }
  repo.branches.set(remote.defaultBranch, tip);
  repo.upstream.set(remote.defaultBranch, { remote: 'origin', branch: remote.defaultBranch });
  forceTo(world, repo, treeOf(world, tip));
  logHead(repo, tip, `clone: from https://github.com/${slug}.git`);
  return repo;
}

function cmdClone(ctx, args) {
  const pos = args.filter((a) => !a.startsWith('-'));
  if (!pos[0]) { ctx.err('fatal: You must specify a repository to clone.'); return 129; }
  return cloneInto(ctx, pos[0], pos[1]) ? 0 : 128;
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

const COMMANDS = {
  init: cmdInit, config: cmdConfig, clone: cmdClone,
  status: cmdStatus, add: cmdAdd, rm: cmdRm, mv: cmdMv, commit: cmdCommit,
  log: cmdLog, show: cmdShow, diff: cmdDiff, blame: cmdBlame, reflog: cmdReflog,
  branch: cmdBranch, switch: cmdSwitch, checkout: cmdCheckout, restore: cmdRestore, reset: cmdReset,
  merge: cmdMerge, rebase: cmdRebase, stash: cmdStash, tag: cmdTag,
  revert: (ctx, args, repo) => applyChange(ctx, repo, 'revert', args.find((a) => !a.startsWith('-')), args),
  'cherry-pick': (ctx, args, repo) => applyChange(ctx, repo, 'cherry-pick', args.find((a) => !a.startsWith('-')), args),
  remote: cmdRemote, push: cmdPush, fetch: cmdFetch, pull: cmdPull,
};
const NO_REPO_NEEDED = new Set(['init', 'config', 'clone']);

const HELP = `usage: git [--version] [--help] <command> [<args>]

These are common Git commands used in various situations:

start a working area
   clone      Clone a repository into a new directory
   init       Create an empty Git repository or reinitialize an existing one

work on the current change
   add        Add file contents to the index
   mv         Move or rename a file, a directory, or a symlink
   restore    Restore working tree files
   rm         Remove files from the working tree and from the index

examine the history and state
   diff       Show changes between commits, commit and working tree, etc
   log        Show commit logs
   show       Show various types of objects
   status     Show the working tree status

grow, mark and tweak your common history
   branch     List, create, or delete branches
   commit     Record changes to the repository
   merge      Join two or more development histories together
   rebase     Reapply commits on top of another base tip
   reset      Reset current HEAD to the specified state
   switch     Switch branches
   tag        Create, list, delete or verify a tag object

collaborate
   fetch      Download objects and refs from another repository
   pull       Fetch from and integrate with another repository or a local branch
   push       Update remote refs along with associated objects`;

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

export function git(ctx, args) {
  const { world } = ctx;
  const [cmd, ...rest] = args;
  if (!cmd || cmd === '--help' || cmd === 'help' || cmd === '-h') { ctx.out(HELP); return cmd ? 0 : 1; }
  if (cmd === '--version' || cmd === 'version') { ctx.out(VERSION); return 0; }
  const handler = COMMANDS[cmd];
  if (!handler) {
    const near = Object.keys(COMMANDS).filter((c) => editDistance(c, cmd) <= 2);
    const best = Math.min(...near.map((c) => editDistance(c, cmd)));
    const close = near.filter((c) => editDistance(c, cmd) === best);
    let msg = `git: '${cmd}' is not a git command. See 'git --help'.`;
    if (close.length) msg += `\n\nThe most similar command${close.length > 1 ? 's are' : ' is'}\n${close.slice(0, 3).map((c) => `\t${c}`).join('\n')}`;
    ctx.err(msg);
    return 1;
  }
  if (rest.includes('--help') || rest.includes('-h')) {
    ctx.out(`This practice terminal has no manual pages. On your own computer, git ${cmd} --help opens the full guide.`);
    return 0;
  }
  if (NO_REPO_NEEDED.has(cmd)) return handler(ctx, rest, findRepo(world));
  const repo = findRepo(world);
  if (!repo) {
    ctx.err('fatal: not a git repository (or any of the parent directories): .git');
    return 128;
  }
  return handler(ctx, rest, repo);
}

export { statusLong, mergeTrees, diffstatLines, doMerge, forceTo, fetchFrom, displayPath, HOME };
