// The GitHub side of the simulator: the `gh` command (GitHub's own CLI, which
// does from a terminal what you would otherwise click through on github.com),
// a `teammate` helper that plays a collaborator pushing their own work, and the
// public repositories every practice session starts with.

import {
  GITHUB_USER, findRepo, resolvePath, currentBranch, headCommit, treeOf, makeCommit, short, subject,
  isAncestor, ancestors, mergeBase, githubSlug, createRemoteRepo, history, readFile,
} from './core.js';
import { cloneInto, mergeTrees, forceTo, fetchFrom } from './git.js';

const TEAMMATE = { name: 'Sam', email: 'sam@pocketlab.dev' };
const POCKET_LAB = { name: 'Pocket Lab', email: 'team@pocketlab.dev' };

// ---------------------------------------------------------------------------
// Seed repositories
// ---------------------------------------------------------------------------

function seedRepo(world, slug, description, commits) {
  const remote = createRemoteRepo(world, slug, { description });
  let tree = {};
  let parent = null;
  for (const [message, files] of commits) {
    tree = { ...tree, ...files };
    parent = makeCommit(world, { tree, parents: parent ? [parent] : [], message, author: POCKET_LAB });
  }
  remote.branches.set('main', parent);
  return remote;
}

export function seedGitHub(world) {
  // Seed history sits a month before the learner's own commits.
  const learnerClock = world.time;
  world.time -= 30 * 24 * 3600;
  seedRepo(world, 'pocketlab/recipes', 'A tiny recipe collection for practising git clone', [
    ['Start the recipe book', { 'README.md': '# Recipes\n\nA small collection of recipes, kept in Git.\n' }],
    ['Add pancakes', { 'pancakes.md': '# Pancakes\n\n- 1 cup flour\n- 1 egg\n- 1 cup milk\n' }],
    ['Add masala chai', { 'chai.md': '# Masala Chai\n\n- 1 cup water\n- 1 cup milk\n- 2 tsp tea\n- ginger and cardamom\n' }],
  ]);
  const cookbook = seedRepo(world, 'pocketlab/open-cookbook', 'An open source cookbook. Pull requests welcome!', [
    ['Create the open cookbook', {
      'README.md': '# Open Cookbook\n\nRecipes written by anyone. Read CONTRIBUTING.md, then send a pull request.\n',
      'CONTRIBUTING.md': '# Contributing\n\n1. Fork this repository.\n2. Add your recipe as a new file in recipes/.\n3. Open a pull request.\n',
    }],
    ['Add omelette recipe', { 'recipes/omelette.md': '# Omelette\n\n- 2 eggs\n- salt\n- butter\n' }],
  ]);
  cookbook.nextNumber = 4;
  cookbook.issues.push({ number: 3, title: 'Add a vegan recipe', body: 'The cookbook has no vegan recipes yet.', state: 'OPEN', author: 'pocketlab' });
  world.time = learnerClock;
}

// ---------------------------------------------------------------------------
// gh
// ---------------------------------------------------------------------------

function nextNumber(remote) {
  remote.nextNumber = (remote.nextNumber || 1);
  return remote.nextNumber++;
}

const SWITCHES = new Set([
  'approve', 'request-changes', 'comment', 'merge', 'squash', 'rebase', 'delete-branch',
  'public', 'private', 'internal', 'clone', 'push', 'fill', 'web', 'admin',
]);

function flagValues(args) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split(/=(.*)/s);
      if (v !== undefined) flags[k] = v;
      // Switches never take a value, so `--approve "Looks good"` keeps its comment.
      else if (!SWITCHES.has(k) && args[i + 1] !== undefined && !args[i + 1].startsWith('-')) flags[k] = args[++i];
      else flags[k] = true;
    } else if (/^-[a-zA-Z]$/.test(a)) {
      const short = { t: 'title', b: 'body', B: 'base', H: 'head', d: 'delete-branch', m: 'merge', s: 'squash', r: 'rebase', c: 'clone', a: 'approve' }[a[1]] || a[1];
      if (['delete-branch', 'merge', 'squash', 'rebase', 'clone', 'approve'].includes(short)) flags[short] = true;
      else flags[short] = args[++i];
    } else pos.push(a);
  }
  return { flags, pos };
}

/** The GitHub repo the current folder belongs to (via its origin remote). */
function contextRepo(ctx, explicit) {
  const { world } = ctx;
  if (explicit) {
    const slug = githubSlug(explicit);
    const r = slug && world.github.get(slug);
    if (!r) ctx.err(`GraphQL: Could not resolve to a Repository with the name '${slug || explicit}'. (repository)`);
    return r || null;
  }
  const repo = findRepo(world);
  const url = repo?.remotes.get('origin');
  const slug = url && githubSlug(url);
  const r = slug && world.github.get(slug);
  if (!r) {
    ctx.err(repo
      ? 'none of the git remotes configured for this repository point to a known GitHub host. To tell gh about a new GitHub host, please use `gh auth login`'
      : 'failed to run git: fatal: not a git repository (or any of the parent directories): .git');
    return null;
  }
  return r;
}

/** Where a pull request opened from this folder should land: the fork's parent, if it is a fork. */
function baseRepoFor(ctx, remote) {
  return remote.forkOf ? ctx.world.github.get(remote.forkOf) : remote;
}

function readme(world, remote) {
  const tip = remote.branches.get(remote.defaultBranch);
  return tip ? world.commits.get(tip).tree['README.md'] : undefined;
}

function repoCreate(ctx, args) {
  const { world } = ctx;
  const { flags, pos } = flagValues(args);
  const name = pos[0];
  if (!name) { ctx.err('usage: gh repo create <name> --public|--private [--source=. --push]'); return 1; }
  if (!flags.public && !flags.private && !flags.internal) {
    ctx.err('X `--public`, `--private`, or `--internal` required when not running interactively');
    return 1;
  }
  const slug = name.includes('/') ? name : `${GITHUB_USER}/${name}`;
  if (world.github.has(slug)) { ctx.err('GraphQL: Name already exists on this account (createRepository)'); return 1; }
  createRemoteRepo(world, slug, { description: flags.description || flags.d || '', isPrivate: !!flags.private });
  const out = [`✓ Created repository ${slug} on GitHub`, `  https://github.com/${slug}`];
  if (flags.source) {
    const repo = findRepo(world);
    if (!repo) { ctx.out(out.join('\n')); ctx.err('X current directory is not a git repository. Run `git init` to initialize it'); return 1; }
    const remoteName = flags.remote || 'origin';
    repo.remotes.set(remoteName, `https://github.com/${slug}.git`);
    out.push(`✓ Added remote https://github.com/${slug}.git`);
    ctx.out(out.join('\n'));
    if (flags.push) {
      const branch = currentBranch(repo);
      const tip = headCommit(repo);
      if (tip) {
        const remote = world.github.get(slug);
        remote.branches.set(branch, tip);
        remote.defaultBranch = branch;
        repo.remoteRefs.set(`${remoteName}/${branch}`, tip);
        repo.remoteHead.set(remoteName, branch);
        repo.upstream.set(branch, { remote: remoteName, branch });
        ctx.out(`✓ Pushed commits to https://github.com/${slug}.git`);
      }
    }
    return 0;
  }
  ctx.out(out.join('\n'));
  if (flags.clone) cloneInto(ctx, `https://github.com/${slug}.git`);
  return 0;
}

/** A plain-text rendering of a repository's front page, for gh browse. */
function repoPage(world, remote) {
  const tip = remote.branches.get(remote.defaultBranch);
  const lines = [
    `┌ github.com/${remote.slug}${remote.isPrivate ? '  (Private)' : '  (Public)'}`,
    remote.forkOf ? `│ forked from ${remote.forkOf}` : null,
    remote.description ? `│ ${remote.description}` : null,
    '│',
  ].filter((l) => l !== null);
  if (!tip) {
    lines.push('│ This repository is empty.', '│ Push an existing repository from the command line:', '│', `│   git remote add origin https://github.com/${remote.slug}.git`, `│   git push -u origin ${remote.defaultBranch}`);
  } else {
    const c = world.commits.get(tip);
    const count = ancestors(world, tip).size;
    const branches = remote.branches.size;
    lines.push(`│ ⎇ ${remote.defaultBranch}   ${branches} ${branches === 1 ? 'branch' : 'branches'}   ${remote.tags.size} ${remote.tags.size === 1 ? 'tag' : 'tags'}`);
    lines.push(`│ ${c.author.name}: ${subject(c)}   ${short(tip)}   ${count} ${count === 1 ? 'commit' : 'commits'}`);
    lines.push('│');
    const entries = new Set();
    for (const p of Object.keys(c.tree)) entries.add(p.includes('/') ? `${p.split('/')[0]}/` : p);
    const sorted = [...entries].sort((a, b) => (b.endsWith('/') - a.endsWith('/')) || a.localeCompare(b));
    for (const e of sorted) lines.push(`│   ${e.endsWith('/') ? '📁' : '📄'} ${e}`);
    const md = c.tree['README.md'];
    if (md) {
      lines.push('│', '│ README.md', '│ ─────────');
      for (const l of md.replace(/\n$/, '').split('\n')) lines.push(`│ ${l}`);
    }
  }
  const open = [...remote.pulls, ...remote.issues].filter((x) => x.state === 'OPEN');
  if (open.length) {
    lines.push('│');
    const pulls = remote.pulls.filter((p) => p.state === 'OPEN').length;
    const issues = remote.issues.filter((p) => p.state === 'OPEN').length;
    lines.push(`│ Open: ${issues} ${issues === 1 ? 'issue' : 'issues'}, ${pulls} pull ${pulls === 1 ? 'request' : 'requests'}`);
  }
  lines.push('└');
  return lines.join('\n');
}

function ghRepo(ctx, args) {
  const { world } = ctx;
  const [sub, ...rest] = args;
  if (sub === 'create') return repoCreate(ctx, rest);
  if (sub === 'clone') {
    const pos = rest.filter((a) => !a.startsWith('-'));
    if (!pos[0]) { ctx.err('usage: gh repo clone <repository> [<directory>]'); return 1; }
    const slug = pos[0].includes('/') ? pos[0] : `${GITHUB_USER}/${pos[0]}`;
    const repo = cloneInto(ctx, `https://github.com/${slug}.git`, pos[1]);
    if (!repo) return 1;
    const remote = world.github.get(slug);
    if (remote?.forkOf) {
      repo.remotes.set('upstream', `https://github.com/${remote.forkOf}.git`);
      fetchFrom(ctx, repo, 'upstream', { quiet: true });
    }
    return 0;
  }
  if (sub === 'view') {
    const remote = contextRepo(ctx, rest.find((a) => !a.startsWith('-')));
    if (!remote) return 1;
    if (rest.includes('--web') || rest.includes('-w')) {
      ctx.out(`Opening https://github.com/${remote.slug} in your browser.\n${repoPage(world, remote)}`);
      return 0;
    }
    const md = readme(world, remote);
    ctx.out([
      remote.slug,
      remote.description || 'No description provided',
      '',
      md ? md.replace(/\n$/, '') : 'This repository does not have a README',
      '',
      '',
      `View this repository on GitHub: https://github.com/${remote.slug}`,
    ].join('\n'));
    return 0;
  }
  if (sub === 'sync') {
    const fork = contextRepo(ctx, rest.find((a) => !a.startsWith('-')));
    if (!fork) return 1;
    if (!fork.forkOf) { ctx.err(`X ${fork.slug} is not a fork, so there is nothing to sync it from`); return 1; }
    const parent = world.github.get(fork.forkOf);
    const b = parent.defaultBranch;
    const theirs = parent.branches.get(b);
    const mine = fork.branches.get(b);
    if (mine && !isAncestor(world, mine, theirs)) {
      ctx.err("X can't sync because there are diverging changes; use `--force` to overwrite the destination branch");
      return 1;
    }
    fork.branches.set(b, theirs);
    ctx.out(`✓ Synced the "${GITHUB_USER}:${b}" branch from "${parent.owner}:${b}"`);
    return 0;
  }
  if (sub === 'list') {
    const mine = [...world.github.values()].filter((r) => r.owner === (rest.find((a) => !a.startsWith('-')) || GITHUB_USER));
    if (!mine.length) { ctx.out(`There are no repositories in @${GITHUB_USER}`); return 0; }
    ctx.out([`Showing ${mine.length} of ${mine.length} repositories in @${GITHUB_USER}`, '', ...mine.map((r) => `${r.slug}\t${r.description}\t${r.isPrivate ? 'private' : 'public'}${r.forkOf ? ', fork' : ''}`)].join('\n'));
    return 0;
  }
  if (sub === 'fork') {
    const { flags, pos } = flagValues(rest);
    const source = contextRepo(ctx, pos[0]);
    if (!source) return 1;
    const slug = `${GITHUB_USER}/${source.slug.split('/')[1]}`;
    if (source.owner === GITHUB_USER) { ctx.err('X A repository cannot be forked by its owner'); return 1; }
    if (world.github.has(slug)) ctx.out(`! ${slug} already exists`);
    else {
      const fork = createRemoteRepo(world, slug, { description: source.description, forkOf: source.slug });
      for (const [b, h] of source.branches) fork.branches.set(b, h);
      for (const [t, v] of source.tags) fork.tags.set(t, { ...v });
      fork.defaultBranch = source.defaultBranch;
      ctx.out(`✓ Created fork ${slug}`);
    }
    if (flags.clone) {
      const repo = cloneInto(ctx, `https://github.com/${slug}.git`);
      if (!repo) return 1;
      repo.remotes.set('upstream', `https://github.com/${source.slug}.git`);
      fetchFrom(ctx, repo, 'upstream', { quiet: true });
      ctx.out(`✓ Cloned fork\n! Repository ${source.slug} set as the default repository. To learn more or change this selection, see: gh repo set-default`);
    }
    return 0;
  }
  ctx.err(`unknown command "${sub ?? ''}" for "gh repo"\n\nAvailable commands: clone, create, fork, list, sync, view`);
  return 1;
}

function findHead(world, base, head) {
  // `owner:branch` names a branch on a fork; a bare name means the same repo
  // or, when opening from a fork, the fork itself.
  const [owner, branch] = head.includes(':') ? head.split(':') : [null, head];
  const repos = [...world.github.values()].filter((r) => (owner ? r.owner === owner : true) && (r.slug === base.slug || r.forkOf === base.slug));
  const holder = repos.find((r) => r.owner === GITHUB_USER && r.branches.has(branch)) || repos.find((r) => r.branches.has(branch));
  return holder ? { repo: holder, branch } : null;
}

function prCreate(ctx, args) {
  const { world } = ctx;
  const { flags } = flagValues(args);
  const origin = contextRepo(ctx);
  if (!origin) return 1;
  const base = baseRepoFor(ctx, origin);
  const local = findRepo(world);
  const headName = flags.head || currentBranch(local);
  const baseBranch = flags.base || base.defaultBranch;
  const found = findHead(world, base, headName);
  if (!found) {
    ctx.err('aborted: you must first push the current branch to a remote, or use the --head flag');
    return 1;
  }
  const headTip = found.repo.branches.get(found.branch);
  const baseTip = base.branches.get(baseBranch);
  if (found.repo === base && found.branch === baseBranch) {
    ctx.err(`pull request create failed: GraphQL: No commits between ${baseBranch} and ${found.branch} (createPullRequest)`);
    return 1;
  }
  if (!baseTip || isAncestor(world, headTip, baseTip)) {
    ctx.err(`pull request create failed: GraphQL: No commits between ${baseBranch} and ${found.branch} (createPullRequest)`);
    return 1;
  }
  let title = flags.title, body = flags.body;
  if (flags.fill) {
    const c = world.commits.get(headTip);
    title = title || subject(c);
    body = body ?? '';
  }
  if (!title || body === undefined) {
    ctx.err('must provide `--title` and `--body` (or `--fill` or `fill-first` or `--fillverbose`) when not running interactively');
    return 1;
  }
  const existing = base.pulls.find((p) => p.state === 'OPEN' && p.headRepo === found.repo.slug && p.head === found.branch);
  if (existing) {
    ctx.err(`a pull request for branch "${found.branch}" into branch "${baseBranch}" already exists:\nhttps://github.com/${base.slug}/pull/${existing.number}`);
    return 1;
  }
  const number = nextNumber(base);
  base.pulls.push({
    number, title, body, state: 'OPEN', author: GITHUB_USER,
    headRepo: found.repo.slug, head: found.branch, base: baseBranch, reviews: [],
  });
  ctx.out(`\nCreating pull request for ${found.repo === base ? '' : `${found.repo.owner}:`}${found.branch} into ${baseBranch} in ${base.slug}\n\nhttps://github.com/${base.slug}/pull/${number}`);
  return 0;
}

function prCommits(world, base, pr) {
  const tip = world.github.get(pr.headRepo).branches.get(pr.head);
  const baseTip = base.branches.get(pr.base);
  const exclude = ancestors(world, baseTip);
  return history(world, [tip]).filter((c) => !exclude.has(c.hash));
}

function findPull(ctx, remote, ref) {
  const n = Number(String(ref ?? '').replace('#', ''));
  const pr = remote.pulls.find((p) => p.number === n)
    || (ref === undefined && remote.pulls.find((p) => p.state === 'OPEN' && p.head === currentBranch(findRepo(ctx.world))));
  if (!pr) ctx.err(ref === undefined ? 'no pull requests found for the current branch' : `GraphQL: Could not resolve to a PullRequest with the number of ${ref}. (repository.pullRequest)`);
  return pr || null;
}

/** Close any issues a merged pull request says it fixes. */
function closeLinkedIssues(remote, text) {
  const closed = [];
  for (const m of String(text).matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi)) {
    const issue = remote.issues.find((i) => i.number === Number(m[1]));
    if (issue && issue.state === 'OPEN') { issue.state = 'CLOSED'; closed.push(issue.number); }
  }
  return closed;
}

function prMerge(ctx, remote, pr, flags) {
  const { world } = ctx;
  if (pr.state !== 'OPEN') { ctx.err(`X Pull request ${remote.slug}#${pr.number} (${pr.title}) was already ${pr.state === 'MERGED' ? 'merged' : 'closed'}`); return 1; }
  if (remote.owner !== GITHUB_USER && !flags.asMaintainer) {
    ctx.err(`GraphQL: ${GITHUB_USER} does not have the correct permissions to execute \`MergePullRequest\` (mergePullRequest)`);
    return 1;
  }
  const method = flags.squash ? 'squash' : flags.rebase ? 'rebase' : flags.merge ? 'merge' : null;
  if (!method) { ctx.err('X --merge, --rebase, or --squash required when not running interactively'); return 1; }
  if (pr.reviews.some((r) => r.state === 'CHANGES_REQUESTED') && !flags.admin) {
    ctx.err(`X Pull request ${remote.slug}#${pr.number} is not mergeable: changes were requested in a review.`);
    return 1;
  }
  const headRemote = world.github.get(pr.headRepo);
  const headTip = headRemote.branches.get(pr.head);
  const baseTip = remote.branches.get(pr.base);
  const baseTree = treeOf(world, baseTip);
  const result = mergeTrees(treeOf(world, mergeBase(world, baseTip, headTip)), baseTree, treeOf(world, headTip), pr.base, pr.head);
  if (result.conflicts.length) {
    ctx.err(`X Pull request ${remote.slug}#${pr.number} is not mergeable: the merge commit cannot be cleanly created.\nTo have the pull request merged after all the requirements have been met, add the \`--auto\` flag.\nRun the following to resolve the merge conflicts locally:\n  gh pr checkout ${pr.number} && git fetch origin ${pr.base} && git merge origin/${pr.base}`);
    return 1;
  }
  const me = flags.asMaintainer ? TEAMMATE : { name: 'Student', email: 'student@pocketlab.dev' };
  let tip;
  if (isAncestor(world, baseTip, headTip) && method === 'rebase') tip = headTip;
  else if (method === 'merge') {
    tip = makeCommit(world, { tree: result.tree, parents: [baseTip, headTip], message: `Merge pull request #${pr.number} from ${headRemote.owner}/${pr.head}\n\n${pr.title}`, author: me });
  } else {
    tip = makeCommit(world, { tree: result.tree, parents: [baseTip], message: `${pr.title} (#${pr.number})`, author: me });
  }
  remote.branches.set(pr.base, tip);
  pr.mergedCommits = prCommits(world, remote, pr).length;
  pr.state = 'MERGED';
  const closed = closeLinkedIssues(remote, `${pr.title}\n${pr.body}`);
  const verb = { merge: 'Merged', squash: 'Squashed and merged', rebase: 'Rebased and merged' }[method];
  const out = [flags.asMaintainer
    ? `Sam (maintainer) ${verb.toLowerCase()} pull request ${remote.slug}#${pr.number} (${pr.title})`
    : `✓ ${verb} pull request ${remote.slug}#${pr.number} (${pr.title})`];
  for (const n of closed) out.push(`✓ Closed issue ${remote.slug}#${n}`);
  if (flags['delete-branch']) {
    if (headRemote.owner === GITHUB_USER) headRemote.branches.delete(pr.head);
    const repo = findRepo(world);
    if (repo && repo.branches.has(pr.head)) {
      const origin = [...repo.remotes].find(([, url]) => githubSlug(url) === remote.slug)?.[0] || 'origin';
      fetchFrom(ctx, repo, origin, { quiet: true, prune: true });
      const newBase = repo.remoteRefs.get(`${origin}/${pr.base}`);
      if (currentBranch(repo) === pr.head) {
        repo.head = { ref: pr.base };
      }
      if (newBase) {
        repo.branches.set(pr.base, newBase);
        if (currentBranch(repo) === pr.base) forceTo(world, repo, treeOf(world, newBase));
      }
      repo.branches.delete(pr.head);
      repo.upstream.delete(pr.head);
      out.push(`✓ Deleted local branch ${pr.head} and switched to branch ${pr.base}`);
    }
    out.push(`✓ Deleted remote branch ${pr.head}`);
  }
  ctx.out(out.join('\n'));
  return 0;
}

function ghPr(ctx, args) {
  const { world } = ctx;
  const [sub, ...rest] = args;
  if (sub === 'create') return prCreate(ctx, rest);
  const origin = contextRepo(ctx);
  if (!origin) return 1;
  const remote = baseRepoFor(ctx, origin);
  const { flags, pos } = flagValues(rest);

  if (sub === 'list') {
    const state = (flags.state || 'open').toUpperCase();
    const list = remote.pulls.filter((p) => state === 'ALL' || p.state === state).sort((a, b) => b.number - a.number);
    if (!list.length) { ctx.out(`no ${state === 'ALL' ? '' : `${state.toLowerCase()} `}pull requests in ${remote.slug}`); return 0; }
    ctx.out([`Showing ${list.length} of ${list.length} ${state === 'ALL' ? '' : `${state.toLowerCase()} `}pull ${list.length === 1 ? 'request' : 'requests'} in ${remote.slug}`, '',
      ...list.map((p) => `#${p.number}\t${p.title}\t${p.headRepo === remote.slug ? '' : `${p.headRepo.split('/')[0]}:`}${p.head}\t${p.state}`)].join('\n'));
    return 0;
  }
  const pr = findPull(ctx, remote, pos[0]);
  if (!pr) return 1;

  if (sub === 'view') {
    const commits = pr.state === 'OPEN' ? prCommits(world, remote, pr) : [];
    const lines = [
      `${pr.title} #${pr.number}`,
      pr.state === 'MERGED'
        ? `Merged • ${pr.author} merged ${pr.mergedCommits} ${pr.mergedCommits === 1 ? 'commit' : 'commits'} into ${pr.base} from ${pr.head}`
        : `${pr.state === 'OPEN' ? 'Open' : 'Closed'} • ${pr.author} wants to merge ${commits.length} ${commits.length === 1 ? 'commit' : 'commits'} into ${pr.base} from ${pr.head}`,
    ];
    if (pr.reviews.length) lines.push(`Reviewers: ${pr.reviews.map((r) => `${r.author} (${r.state === 'APPROVED' ? 'Approved' : r.state === 'CHANGES_REQUESTED' ? 'Changes requested' : 'Commented'})`).join(', ')}`);
    lines.push('', pr.body || 'No description provided', '');
    for (const r of pr.reviews.filter((x) => x.body)) lines.push(`${r.author} • ${r.body}`, '');
    lines.push(`View this pull request on GitHub: https://github.com/${remote.slug}/pull/${pr.number}`);
    ctx.out(lines.join('\n'));
    return 0;
  }
  if (sub === 'diff') {
    const headTip = world.github.get(pr.headRepo).branches.get(pr.head);
    const baseTip = remote.branches.get(pr.base);
    const before = treeOf(world, mergeBase(world, baseTip, headTip));
    const after = treeOf(world, headTip);
    const out = [];
    for (const p of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
      if (before[p] === after[p]) continue;
      out.push(`${before[p] === undefined ? 'A' : after[p] === undefined ? 'D' : 'M'}\t${p}`);
    }
    ctx.out(out.join('\n'));
    return 0;
  }
  if (sub === 'merge') return prMerge(ctx, remote, pr, flags);
  if (sub === 'close') {
    if (pr.state !== 'OPEN') { ctx.err(`! Pull request ${remote.slug}#${pr.number} is already closed`); return 1; }
    pr.state = 'CLOSED';
    ctx.out(`✓ Closed pull request ${remote.slug}#${pr.number} (${pr.title})`);
    return 0;
  }
  if (sub === 'review') {
    const state = flags.approve ? 'APPROVED' : flags['request-changes'] ? 'CHANGES_REQUESTED' : 'COMMENTED';
    if (pr.author === GITHUB_USER && state !== 'COMMENTED') {
      ctx.err(`failed to create review: GraphQL: Can not ${state === 'APPROVED' ? 'approve' : 'request changes on'} your own pull request (addPullRequestReview)`);
      return 1;
    }
    pr.reviews.push({ author: GITHUB_USER, state, body: flags.body || '' });
    ctx.out(`✓ ${state === 'APPROVED' ? 'Approved' : state === 'CHANGES_REQUESTED' ? 'Requested changes to' : 'Reviewed'} pull request ${remote.slug}#${pr.number}`);
    return 0;
  }
  if (sub === 'comment') {
    pr.reviews.push({ author: GITHUB_USER, state: 'COMMENTED', body: flags.body || '' });
    ctx.out(`https://github.com/${remote.slug}/pull/${pr.number}#issuecomment-1`);
    return 0;
  }
  if (sub === 'checkout') {
    const repo = findRepo(world);
    const tip = world.github.get(pr.headRepo).branches.get(pr.head);
    if (repo.branches.has(pr.head)) {
      repo.branches.set(pr.head, tip);
      if (currentBranch(repo) !== pr.head) repo.head = { ref: pr.head };
      forceTo(world, repo, treeOf(world, tip));
      ctx.out(`Switched to branch '${pr.head}'`);
    } else {
      repo.branches.set(pr.head, tip);
      repo.head = { ref: pr.head };
      forceTo(world, repo, treeOf(world, tip));
      ctx.out(`From https://github.com/${pr.headRepo}\n * [new ref]         refs/pull/${pr.number}/head -> ${pr.head}\nSwitched to a new branch '${pr.head}'`);
    }
    return 0;
  }
  ctx.err(`unknown command "${sub ?? ''}" for "gh pr"\n\nAvailable commands: checkout, close, comment, create, diff, list, merge, review, view`);
  return 1;
}

function ghIssue(ctx, args) {
  const [sub, ...rest] = args;
  const explicit = flagValues(rest).flags.repo || flagValues(rest).flags.R;
  const origin = contextRepo(ctx, explicit);
  if (!origin) return 1;
  // In a fork, issues live on the original project, as gh's default repo.
  const remote = explicit ? origin : baseRepoFor(ctx, origin);
  const { flags, pos } = flagValues(rest);
  if (sub === 'create') {
    if (!flags.title || flags.body === undefined) {
      ctx.err('must provide `--title` and `--body` when not running interactively');
      return 1;
    }
    const number = nextNumber(remote);
    remote.issues.push({ number, title: flags.title, body: flags.body, state: 'OPEN', author: GITHUB_USER });
    ctx.out(`\nCreating issue in ${remote.slug}\n\nhttps://github.com/${remote.slug}/issues/${number}`);
    return 0;
  }
  if (sub === 'list') {
    const state = (flags.state || 'open').toUpperCase();
    const list = remote.issues.filter((i) => state === 'ALL' || i.state === state).sort((a, b) => b.number - a.number);
    if (!list.length) { ctx.out(`no ${state === 'ALL' ? '' : `${state.toLowerCase()} `}issues in ${remote.slug}`); return 0; }
    ctx.out([`Showing ${list.length} of ${list.length} ${state === 'ALL' ? '' : `${state.toLowerCase()} `}${list.length === 1 ? 'issue' : 'issues'} in ${remote.slug}`, '',
      ...list.map((i) => `#${i.number}\t${i.state}\t${i.title}`)].join('\n'));
    return 0;
  }
  const issue = remote.issues.find((i) => i.number === Number(String(pos[0]).replace('#', '')));
  if (!issue) { ctx.err(`GraphQL: Could not resolve to an issue or pull request with the number of ${pos[0]}. (repository.issue)`); return 1; }
  if (sub === 'view') {
    ctx.out([`${issue.title} #${issue.number}`, `${issue.state === 'OPEN' ? 'Open' : 'Closed'} • ${issue.author} opened this issue`, '', issue.body || 'No description provided', '', `View this issue on GitHub: https://github.com/${remote.slug}/issues/${issue.number}`].join('\n'));
    return 0;
  }
  if (sub === 'close') {
    if (issue.state !== 'OPEN') { ctx.err(`! Issue ${remote.slug}#${issue.number} (${issue.title}) is already closed`); return 1; }
    issue.state = 'CLOSED';
    ctx.out(`✓ Closed issue ${remote.slug}#${issue.number} (${issue.title})`);
    return 0;
  }
  if (sub === 'reopen') {
    issue.state = 'OPEN';
    ctx.out(`✓ Reopened issue ${remote.slug}#${issue.number} (${issue.title})`);
    return 0;
  }
  ctx.err(`unknown command "${sub ?? ''}" for "gh issue"\n\nAvailable commands: close, create, list, reopen, view`);
  return 1;
}

const GH_HELP = `Work seamlessly with GitHub from the command line.

USAGE
  gh <command> <subcommand> [flags]

CORE COMMANDS
  auth:        Authenticate gh and git with GitHub
  browse:      Open repositories, issues, pull requests, and more in the browser
  issue:       Manage issues
  pr:          Manage pull requests
  repo:        Manage repositories`;

export function gh(ctx, args) {
  const { world } = ctx;
  const [cmd, ...rest] = args;
  if (!cmd || cmd === '--help' || cmd === 'help') { ctx.out(GH_HELP); return 0; }
  if (cmd === '--version') { ctx.out('gh version 2.62.0'); return 0; }
  if (cmd === 'auth') {
    if (rest[0] === 'status') {
      ctx.out(`github.com\n  ✓ Logged in to github.com account ${GITHUB_USER} (keyring)\n  - Active account: true\n  - Git operations protocol: https`);
      return 0;
    }
    if (rest[0] === 'login') { ctx.out(`✓ Already logged in to github.com account ${GITHUB_USER}`); return 0; }
    ctx.err('Available commands: login, status');
    return 1;
  }
  if (cmd === 'browse') {
    const remote = contextRepo(ctx, rest.find((a) => !a.startsWith('-') && a.includes('/')));
    if (!remote) return 1;
    ctx.out(`Opening https://github.com/${remote.slug} in your browser.\n${repoPage(world, remote)}`);
    return 0;
  }
  if (cmd === 'ssh-key') {
    const [sub, file] = rest;
    if (sub === 'list') {
      ctx.out(world.sshKeyOnGitHub ? 'TITLE\tTYPE\tKEY\nlaptop\tauthentication\tssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPocketLab...' : 'no SSH keys present in the GitHub account');
      return 0;
    }
    if (sub === 'add') {
      const p = file && resolvePath(world, file);
      if (!p || readFile(world, p) === undefined) { ctx.err(`X could not read public key file ${file ?? ''}`); return 1; }
      if (!p.endsWith('.pub')) { ctx.err('X that looks like a private key. Only ever upload the .pub file.'); return 1; }
      world.sshKeyOnGitHub = true;
      ctx.out('✓ Public key added to your account');
      return 0;
    }
    ctx.err('Available commands: add, list');
    return 1;
  }
  if (cmd === 'repo') return ghRepo(ctx, rest);
  if (cmd === 'pr') return ghPr(ctx, rest);
  if (cmd === 'issue') return ghIssue(ctx, rest);
  ctx.err(`unknown command "${cmd}" for "gh"\n\nUsage:  gh <command> <subcommand> [flags]\n\nAvailable commands: auth, browse, issue, pr, repo`);
  return 1;
}

// ---------------------------------------------------------------------------
// teammate: a pretend collaborator, so collaboration can be practised solo
// ---------------------------------------------------------------------------

const TEAMMATE_HELP = `teammate is a Pocket Lab helper (not part of Git). It plays Sam, a teammate
who pushes their own commits to your GitHub repository, so you can practise
pulling and resolving conflicts on your own.

  teammate append <file> "<line>" [-m "<message>"]   add a line to a file
  teammate edit <file> "<old text>" "<new text>" [-m "<message>"]
  teammate review <pr-number> --approve|--request-changes ["<comment>"]
  teammate merge <pr-number>                         merge a pull request as maintainer`;

export function teammate(ctx, args) {
  const { world } = ctx;
  const [sub, ...rest] = args;
  if (!sub || sub === 'help' || sub === '--help') { ctx.out(TEAMMATE_HELP); return 0; }
  const origin = contextRepo(ctx);
  if (!origin) return 1;

  if (sub === 'merge') {
    const remote = baseRepoFor(ctx, origin);
    const { flags, pos } = flagValues(rest);
    const pr = findPull(ctx, remote, pos[0]);
    if (!pr) return 1;
    return prMerge(ctx, remote, pr, { ...flags, merge: !flags.squash && !flags.rebase, asMaintainer: true });
  }
  if (sub === 'review') {
    const remote = baseRepoFor(ctx, origin);
    const { flags, pos } = flagValues(rest);
    const pr = findPull(ctx, remote, pos[0]);
    if (!pr) return 1;
    const state = flags['request-changes'] ? 'CHANGES_REQUESTED' : flags.approve ? 'APPROVED' : 'COMMENTED';
    pr.reviews = pr.reviews.filter((r) => r.author !== 'sam');
    pr.reviews.push({ author: 'sam', state, body: pos[1] || flags.body || '' });
    ctx.out(`Sam ${state === 'APPROVED' ? 'approved' : state === 'CHANGES_REQUESTED' ? 'requested changes on' : 'commented on'} pull request #${pr.number}${pos[1] ? `: "${pos[1]}"` : ''}`);
    return 0;
  }

  const branch = origin.defaultBranch;
  const tip = origin.branches.get(branch);
  if (!tip) { ctx.err(`teammate: ${origin.slug} is empty. Push something first, then Sam can join in.`); return 1; }
  let message = null;
  const pos = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '-m') message = rest[++i];
    else pos.push(rest[i]);
  }
  const tree = { ...world.commits.get(tip).tree };
  const [file] = pos;
  if (!file) { ctx.err(TEAMMATE_HELP); return 1; }
  if (sub === 'append') {
    tree[file] = `${tree[file] ?? ''}${pos[1] ?? ''}\n`;
  } else if (sub === 'edit') {
    const [, from, to] = pos;
    if (tree[file] === undefined || !tree[file].includes(from)) {
      ctx.err(`teammate: Sam could not find "${from}" in ${file} on GitHub.`);
      return 1;
    }
    tree[file] = tree[file].replace(from, to);
  } else { ctx.err(TEAMMATE_HELP); return 1; }
  const msg = message || `Update ${file}`;
  const hash = makeCommit(world, { tree, parents: [tip], message: msg, author: TEAMMATE });
  origin.branches.set(branch, hash);
  ctx.out(`Sam pushed a commit to ${origin.slug} (${branch}): ${short(hash)} ${msg}`);
  return 0;
}

