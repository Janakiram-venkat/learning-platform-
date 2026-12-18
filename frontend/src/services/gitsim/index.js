// Entry point of the Git simulator used by the Git & GitHub course.
//
// The course's "code" is a list of terminal commands. Each Run builds a fresh
// practice computer, runs every line in order and returns the transcript, each
// command echoed after a "$ " prompt. It answers in the same
// { output, needs_input } shape as the Python, Java and C++ runners, and always
// says it needs input: that keeps the terminal's prompt open so the learner
// can carry on typing commands. useCodeRunner's re-run trick then replays the
// script plus everything typed, which is deterministic, so only new output
// appears.

import { createWorld } from './core.js';
import { seedGitHub } from './gh.js';
import { runLine } from './shell.js';

const MAX_OUTPUT = 200_000;

/** Join backslash-continued lines, so long commands can wrap in the editor. */
function logicalLines(text) {
  const out = [];
  let pending = '';
  for (const raw of String(text ?? '').replace(/\r/g, '').split('\n')) {
    if (raw.endsWith('\\') && !raw.endsWith('\\\\')) { pending += `${raw.slice(0, -1)} `; continue; }
    out.push(pending + raw);
    pending = '';
  }
  if (pending) out.push(pending);
  return out;
}

export function runGitScript(code, stdin = '') {
  const world = createWorld();
  seedGitHub(world);
  let output = '';
  const sink = { out: (t) => { output += t; }, err: (t) => { output += t; } };

  const typed = String(stdin).replace(/\r/g, '').split('\n');
  if (typed[typed.length - 1] === '') typed.pop();

  const run = (line, echoPrompt) => {
    if (output.length > MAX_OUTPUT) return;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    if (echoPrompt) output += `$ ${trimmed}\n`;
    runLine(world, trimmed, sink);
  };

  for (const line of logicalLines(code)) run(line, true);
  // Lines typed into the live terminal are already shown by the terminal itself.
  for (const line of typed) run(line, false);

  if (output.length > MAX_OUTPUT) output = `${output.slice(0, MAX_OUTPUT)}\n... output cut short`;
  return { output, needs_input: true };
}

/** For lesson tooling: run a script and return just the transcript. */
export function transcript(code) {
  return runGitScript(code).output.replace(/\n$/, '');
}
