// The practice terminal: a small bash look-alike around the simulated `git`.
// It knows the handful of file commands a Git beginner needs (cd, ls, mkdir,
// echo > file, cat ...), quoting, &&/; chaining and > / >> redirection. It does
// not try to be a full shell: anything outside that set says so clearly.

import {
  HOME, resolvePath, parentOf, baseName, isDir, isFile, readFile, writeFile, mkdirs,
  children, removePath, filesUnder, formatDate, findRepo, displayPath, currentBranch,
} from './core.js';
import { git } from './git.js';
import { gh, teammate } from './gh.js';

class ShellError extends Error {}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function expandVar(world, name) {
  if (name === 'HOME') return HOME;
  if (name === 'USER') return 'student';
  if (name === 'PWD') return world.cwd;
  return '';
}

/** Split one command line into words and operators, honouring quotes. */
export function tokenize(world, line) {
  const tokens = [];
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '#') break;
    const two = line.slice(i, i + 2);
    if (two === '&&' || two === '||' || two === '>>') { tokens.push({ op: two }); i += 2; continue; }
    if (';|<>&'.includes(c)) { tokens.push({ op: c }); i++; continue; }

    let value = '', glob = false;
    while (i < line.length && !/[\s;&|<>]/.test(line[i])) {
      const ch = line[i];
      if (ch === "'") {
        const end = line.indexOf("'", i + 1);
        if (end < 0) throw new ShellError("bash: unexpected EOF while looking for matching `''");
        value += line.slice(i + 1, end);
        i = end + 1;
      } else if (ch === '"') {
        i++;
        while (i < line.length && line[i] !== '"') {
          if (line[i] === '\\' && '"\\$`'.includes(line[i + 1])) { value += line[i + 1]; i += 2; }
          else if (line[i] === '$' && /[A-Za-z_]/.test(line[i + 1] || '')) {
            const m = line.slice(i + 1).match(/^[A-Za-z_]\w*/)[0];
            value += expandVar(world, m);
            i += 1 + m.length;
          } else value += line[i++];
        }
        if (i >= line.length) throw new ShellError('bash: unexpected EOF while looking for matching `"\'');
        i++;
      } else if (ch === '\\') {
        value += line[i + 1] ?? '';
        i += 2;
      } else if (ch === '$' && /[A-Za-z_]/.test(line[i + 1] || '')) {
        const m = line.slice(i + 1).match(/^[A-Za-z_]\w*/)[0];
        value += expandVar(world, m);
        i += 1 + m.length;
      } else {
        if (ch === '*' || ch === '?') glob = true;
        value += ch;
        i++;
      }
    }
    tokens.push({ word: value, glob });
  }
  return tokens;
}

/** Expand an unquoted pattern like *.txt against the files in its folder. */
function expandGlob(world, pattern) {
  const slash = pattern.lastIndexOf('/');
  const dirPart = slash >= 0 ? pattern.slice(0, slash + 1) : '';
  const namePart = pattern.slice(slash + 1);
  const dir = resolvePath(world, dirPart || '.');
  if (!isDir(world, dir)) return [pattern];
  const re = new RegExp(`^${namePart.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
  const hits = children(world, dir).filter((n) => re.test(n) && (namePart.startsWith('.') || !n.startsWith('.')));
  return hits.length ? hits.map((n) => dirPart + n) : [pattern];
}

// ---------------------------------------------------------------------------
// Built-in commands
// ---------------------------------------------------------------------------

const unescape = (s) => s.replace(/\\(n|t|\\)/g, (_, c) => (c === 'n' ? '\n' : c === 't' ? '\t' : '\\'));

function echo(ctx, args) {
  let newline = true, escapes = false;
  while (args[0] && /^-[neE]+$/.test(args[0])) {
    const f = args.shift();
    if (f.includes('n')) newline = false;
    if (f.includes('e')) escapes = true;
  }
  const text = args.join(' ');
  ctx.write((escapes ? unescape(text) : text) + (newline ? '\n' : ''));
  return 0;
}

function printf(ctx, args) {
  const [format = '', ...values] = args;
  let k = 0;
  const text = format.replace(/%(s|d|%)/g, (_, t) => (t === '%' ? '%' : values[k++] ?? ''));
  ctx.write(unescape(text));
  return 0;
}

function cat(ctx, args) {
  let code = 0;
  for (const a of args) {
    const p = resolvePath(ctx.world, a);
    if (isDir(ctx.world, p)) { ctx.err(`cat: ${a}: Is a directory`); code = 1; }
    else if (!isFile(ctx.world, p)) { ctx.err(`cat: ${a}: No such file or directory`); code = 1; }
    else ctx.write(readFile(ctx.world, p));
  }
  return code;
}

function headTail(which) {
  return (ctx, args) => {
    let n = 10;
    const files = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n') n = Number(args[++i]);
      else if (/^-\d+$/.test(args[i])) n = Number(args[i].slice(1));
      else files.push(args[i]);
    }
    for (const f of files) {
      const p = resolvePath(ctx.world, f);
      if (!isFile(ctx.world, p)) { ctx.err(`${which}: cannot open '${f}' for reading: No such file or directory`); return 1; }
      const lines = readFile(ctx.world, p).replace(/\n$/, '').split('\n');
      const part = which === 'head' ? lines.slice(0, n) : lines.slice(-n);
      ctx.write(part.join('\n') + '\n');
    }
    return 0;
  };
}

function grep(ctx, args) {
  const flags = args.filter((a) => a.startsWith('-'));
  const [pattern, ...files] = args.filter((a) => !a.startsWith('-'));
  const ci = flags.some((f) => f.includes('i'));
  const numbered = flags.some((f) => f.includes('n'));
  if (!pattern) { ctx.err('usage: grep [-in] PATTERN FILE...'); return 2; }
  let found = false;
  for (const f of files) {
    const p = resolvePath(ctx.world, f);
    if (!isFile(ctx.world, p)) { ctx.err(`grep: ${f}: No such file or directory`); continue; }
    readFile(ctx.world, p).replace(/\n$/, '').split('\n').forEach((line, i) => {
      if ((ci ? line.toLowerCase() : line).includes(ci ? pattern.toLowerCase() : pattern)) {
        found = true;
        ctx.out(`${files.length > 1 ? `${f}:` : ''}${numbered ? `${i + 1}:` : ''}${line}`);
      }
    });
  }
  return found ? 0 : 1;
}

function ls(ctx, args) {
  const { world } = ctx;
  const flags = args.filter((a) => a.startsWith('-')).join('');
  const all = flags.includes('a');
  const long = flags.includes('l');
  const onePer = long || flags.includes('1');
  const paths = args.filter((a) => !a.startsWith('-'));
  const targets = paths.length ? paths : ['.'];
  const sections = [];
  let code = 0;

  const fmt = (dir, name) => {
    const p = name === '.' ? dir : name === '..' ? parentOf(dir) : `${dir === '/' ? '' : dir}/${name}`;
    const folder = isDir(world, p) || (name === '.git' && world.repos.has(dir));
    if (!long) return folder ? `${name}/` : name;
    const size = folder ? 4096 : new TextEncoder().encode(readFile(world, p) || '').length;
    return `${folder ? 'drwxr-xr-x' : '-rw-r--r--'} 1 student student ${String(size).padStart(5)} Oct 12 09:00 ${folder ? `${name}/` : name}`;
  };

  for (const t of targets) {
    const p = resolvePath(world, t);
    if (isFile(world, p)) { sections.push({ items: [fmt(parentOf(p), baseName(p))] }); continue; }
    if (!isDir(world, p)) { ctx.err(`ls: cannot access '${t}': No such file or directory`); code = 2; continue; }
    let names = children(world, p);
    if (world.repos.has(p)) names = [...names, '.git'].sort();
    if (all) names = ['.', '..', ...names];
    else names = names.filter((n) => !n.startsWith('.'));
    sections.push({ title: targets.length > 1 ? t : null, items: names.map((n) => fmt(p, n)) });
  }
  const out = sections.map((s) => {
    const body = s.items.join(onePer ? '\n' : '  ');
    return s.title ? `${s.title}:\n${body}` : body;
  }).filter((s) => s !== '');
  if (out.length) ctx.out(out.join('\n\n'));
  return code;
}

function tree(ctx, args) {
  const { world } = ctx;
  const all = args.includes('-a');
  const start = resolvePath(world, args.find((a) => !a.startsWith('-')) || '.');
  if (!isDir(world, start)) { ctx.err(`${args.find((a) => !a.startsWith('-'))} [error opening dir]`); return 2; }
  const lines = [args.find((a) => !a.startsWith('-')) || '.'];
  let dirs = 0, files = 0;
  const walk = (dir, prefix) => {
    const names = children(world, dir).filter((n) => all || !n.startsWith('.'));
    names.forEach((n, i) => {
      const last = i === names.length - 1;
      const p = `${dir}/${n}`;
      lines.push(`${prefix}${last ? '└── ' : '├── '}${n}`);
      if (isDir(world, p)) { dirs++; walk(p, prefix + (last ? '    ' : '│   ')); }
      else files++;
    });
  };
  walk(start, '');
  lines.push('', `${dirs} ${dirs === 1 ? 'directory' : 'directories'}, ${files} ${files === 1 ? 'file' : 'files'}`);
  ctx.out(lines.join('\n'));
  return 0;
}

function cd(ctx, args) {
  const { world } = ctx;
  const target = args[0] === '-' ? (world.oldpwd || world.cwd) : args[0] ?? HOME;
  const p = resolvePath(world, target);
  if (isFile(world, p)) { ctx.err(`bash: cd: ${target}: Not a directory`); return 1; }
  if (!isDir(world, p)) { ctx.err(`bash: cd: ${target}: No such file or directory`); return 1; }
  world.oldpwd = world.cwd;
  world.cwd = p;
  if (args[0] === '-') ctx.out(p);
  return 0;
}

function mkdir(ctx, args) {
  const { world } = ctx;
  const parents = args.includes('-p');
  let code = 0;
  for (const a of args.filter((x) => !x.startsWith('-'))) {
    const p = resolvePath(world, a);
    if (world.fs.has(p)) {
      if (!parents) { ctx.err(`mkdir: cannot create directory '${a}': File exists`); code = 1; }
      continue;
    }
    if (!parents && !isDir(world, parentOf(p))) { ctx.err(`mkdir: cannot create directory '${a}': No such file or directory`); code = 1; continue; }
    mkdirs(world, p);
  }
  return code;
}

function touch(ctx, args) {
  const { world } = ctx;
  for (const a of args) {
    const p = resolvePath(world, a);
    if (world.fs.has(p)) continue;
    if (!isDir(world, parentOf(p))) { ctx.err(`touch: cannot touch '${a}': No such file or directory`); return 1; }
    writeFile(world, p, '');
  }
  return 0;
}

function rm(ctx, args) {
  const { world } = ctx;
  const flags = args.filter((a) => a.startsWith('-')).join('');
  const recursive = /[rR]/.test(flags);
  const force = flags.includes('f');
  let code = 0;
  for (const a of args.filter((x) => !x.startsWith('-'))) {
    const p = resolvePath(world, a);
    // Deleting .git is how you "un-init" a repository.
    if (baseName(p) === '.git' && world.repos.has(parentOf(p))) {
      if (!recursive) { ctx.err(`rm: cannot remove '${a}': Is a directory`); code = 1; continue; }
      world.repos.delete(parentOf(p));
      continue;
    }
    if (!world.fs.has(p)) { if (!force) { ctx.err(`rm: cannot remove '${a}': No such file or directory`); code = 1; } continue; }
    if (isDir(world, p) && !recursive) { ctx.err(`rm: cannot remove '${a}': Is a directory`); code = 1; continue; }
    if (p === world.cwd || world.cwd.startsWith(`${p}/`)) world.cwd = parentOf(p);
    removePath(world, p);
  }
  return code;
}

function moveOrCopy(name, move) {
  return (ctx, args) => {
    const { world } = ctx;
    const recursive = args.some((a) => /^-[a-zA-Z]*r/i.test(a));
    const paths = args.filter((a) => !a.startsWith('-'));
    if (paths.length < 2) { ctx.err(`${name}: missing destination file operand`); return 1; }
    const dstArg = paths.pop();
    let code = 0;
    for (const src of paths) {
      const from = resolvePath(world, src);
      let to = resolvePath(world, dstArg);
      if (!world.fs.has(from)) { ctx.err(`${name}: cannot stat '${src}': No such file or directory`); code = 1; continue; }
      if (isDir(world, to)) to = `${to}/${baseName(from)}`;
      else if (!isDir(world, parentOf(to))) { ctx.err(`${name}: cannot ${move ? 'move' : 'create regular file'} '${src}' to '${dstArg}': No such file or directory`); code = 1; continue; }
      if (isDir(world, from)) {
        if (!move && !recursive) { ctx.err(`cp: -r not specified; omitting directory '${src}'`); code = 1; continue; }
        mkdirs(world, to);
        for (const key of [...world.fs.keys()]) {
          if (key.startsWith(`${from}/`)) world.fs.set(to + key.slice(from.length), { ...world.fs.get(key) });
        }
        if (move) {
          for (const [root, repo] of [...world.repos]) {
            if (root === from || root.startsWith(`${from}/`)) {
              world.repos.delete(root);
              repo.root = to + root.slice(from.length);
              world.repos.set(repo.root, repo);
            }
          }
          for (const key of [...world.fs.keys()]) if (key === from || key.startsWith(`${from}/`)) world.fs.delete(key);
        }
      } else {
        writeFile(world, to, readFile(world, from));
        if (move) world.fs.delete(from);
      }
    }
    return code;
  };
}

function sed(ctx, args) {
  const { world } = ctx;
  const inPlace = args.includes('-i');
  const [script, ...files] = args.filter((a) => a !== '-i');
  const m = script?.match(/^s(.)(.*?)\1(.*?)\1(g?)$/);
  if (!m) { ctx.err("sed: this practice terminal only supports substitutions like  sed -i 's/old/new/' file"); return 1; }
  let re;
  try { re = new RegExp(m[2], m[4] ? 'g' : ''); } catch { ctx.err(`sed: -e expression #1: invalid pattern '${m[2]}'`); return 1; }
  for (const f of files) {
    const p = resolvePath(world, f);
    if (!isFile(world, p)) { ctx.err(`sed: can't read ${f}: No such file or directory`); return 2; }
    const lines = readFile(world, p).split('\n').map((l) => l.replace(re, m[3]));
    const result = lines.join('\n');
    if (inPlace) writeFile(world, p, result);
    else ctx.write(result);
  }
  return 0;
}

function sshKeygen(ctx, args) {
  const { world } = ctx;
  let comment = 'student@pocketlab';
  for (let i = 0; i < args.length; i++) if (args[i] === '-C') comment = args[++i];
  const priv = `${HOME}/.ssh/id_ed25519`;
  writeFile(world, priv, '-----BEGIN OPENSSH PRIVATE KEY-----\n(secret: never share this file)\n-----END OPENSSH PRIVATE KEY-----\n');
  writeFile(world, `${priv}.pub`, `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPocketLabPracticeKeyOnly ${comment}\n`);
  ctx.out([
    'Generating public/private ed25519 key pair.',
    `Your identification has been saved in ${priv}`,
    `Your public key has been saved in ${priv}.pub`,
    'The key fingerprint is:',
    `SHA256:pXa1Kj2fQ4mN8sT0vY6wZ3bC9dE7gH5iL2oR4uW8xA ${comment}`,
  ].join('\n'));
  return 0;
}

function ssh(ctx, args) {
  const { world } = ctx;
  if (!args.includes('git@github.com')) { ctx.err('ssh: this practice terminal can only test the connection:  ssh -T git@github.com'); return 255; }
  if (!world.sshKeyOnGitHub) { ctx.err('git@github.com: Permission denied (publickey).'); return 255; }
  ctx.err('Hi student! You\'ve successfully authenticated, but GitHub does not provide shell access.');
  return 1;
}

const EDITORS = new Set(['nano', 'vim', 'vi', 'code', 'emacs', 'notepad', 'subl']);

const HELP = `Commands in this practice terminal:
  git ...                 the real thing (simulated)
  gh ...                  GitHub's command line tool (simulated)
  teammate ...            a pretend collaborator (Pocket Lab only; try: teammate help)
  pwd  ls [-a]  cd DIR  mkdir [-p] DIR  touch FILE  tree
  echo "text" > FILE      write a file (>> adds to the end instead)
  printf "a\\nb\\n" > FILE  write several lines at once
  cat FILE  head FILE  tail FILE  grep TEXT FILE
  sed -i 's/old/new/' FILE   replace text inside a file
  rm [-r] PATH  mv FROM TO  cp FROM TO
  ssh-keygen  ssh -T git@github.com`;

const BUILTINS = {
  echo, printf, cat, ls, tree, cd, mkdir, touch, rm, grep, sed,
  head: headTail('head'), tail: headTail('tail'),
  mv: moveOrCopy('mv', true), cp: moveOrCopy('cp', false),
  pwd: (ctx) => { ctx.out(ctx.world.cwd); return 0; },
  whoami: (ctx) => { ctx.out('student'); return 0; },
  date: (ctx) => { ctx.out(formatDate(ctx.world.time)); return 0; },
  clear: () => 0,
  exit: () => 0,
  help: (ctx) => { ctx.out(HELP); return 0; },
  'ssh-keygen': sshKeygen,
  ssh,
  git, gh, teammate,
};

// ---------------------------------------------------------------------------
// Running lines
// ---------------------------------------------------------------------------

function runSimple(world, words, redirect, sink) {
  const [name, ...args] = words;
  let captured = '';
  const ctx = {
    world,
    write: (text) => { if (redirect) captured += text; else sink.out(text); },
    out: (text) => ctx.write(`${text}\n`),
    err: (text) => sink.err(`${text}\n`),
  };
  if (redirect) {
    const p = resolvePath(world, redirect.file);
    if (isDir(world, p)) { ctx.err(`bash: ${redirect.file}: Is a directory`); return 1; }
    if (!isDir(world, parentOf(p))) { ctx.err(`bash: ${redirect.file}: No such file or directory`); return 1; }
  }
  let code;
  if (EDITORS.has(name)) {
    ctx.err(`${name}: this practice terminal has no text editor. Write files with echo instead:\n  echo "first line" > notes.txt     (create or replace)\n  echo "another line" >> notes.txt  (add to the end)`);
    code = 127;
  } else if (BUILTINS[name]) {
    try {
      code = BUILTINS[name](ctx, args) ?? 0;
    } catch (e) {
      if (e instanceof ShellError) throw e;
      ctx.err(`pocketlab: the practice terminal hit a problem running '${name}'. Try a simpler command.`);
      code = 1;
    }
  } else {
    ctx.err(`bash: ${name}: command not found`);
    code = 127;
  }
  if (redirect) {
    const p = resolvePath(world, redirect.file);
    const before = redirect.append ? (readFile(world, p) ?? '') : '';
    writeFile(world, p, before + captured);
  }
  return code;
}

/** Run one input line (which may chain several commands). */
export function runLine(world, line, sink) {
  let tokens;
  try {
    tokens = tokenize(world, line);
  } catch (e) {
    sink.err(`${e.message}\n`);
    return 2;
  }
  let code = 0;
  let skip = false;
  let i = 0;
  while (i < tokens.length) {
    const words = [];
    let redirect = null;
    while (i < tokens.length && !['&&', '||', ';'].includes(tokens[i].op)) {
      const t = tokens[i];
      if (t.op === '>' || t.op === '>>') {
        const target = tokens[i + 1];
        if (!target || target.op) { sink.err("bash: syntax error near unexpected token `newline'\n"); return 2; }
        redirect = { file: target.word, append: t.op === '>>' };
        i += 2;
        continue;
      }
      if (t.op) {
        sink.err(`bash: this practice terminal does not support '${t.op}'. Run one command at a time.\n`);
        return 2;
      }
      if (t.glob) words.push(...expandGlob(world, t.word));
      else words.push(t.word);
      i++;
    }
    const sep = tokens[i]?.op;
    if (!skip && words.length) code = runSimple(world, words, redirect, sink);
    if (sep === '&&') skip = code !== 0;
    else if (sep === '||') skip = code === 0;
    else skip = false;
    i++;
  }
  return code;
}

/** The prompt shown before each command: folder and, inside a repo, its branch. */
export function prompt(world) {
  const repo = findRepo(world);
  let branch = '';
  if (repo) branch = repo.head.detached ? ` (${repo.head.detached.slice(0, 7)}...)` : ` (${currentBranch(repo)})`;
  return `${displayPath(world.cwd)}${branch}`;
}

export { filesUnder };
