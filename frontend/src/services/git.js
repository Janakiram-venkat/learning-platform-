// Git runs entirely in the browser: the Git & GitHub course drives a simulated
// terminal (services/gitsim) rather than a real git binary, so there is nothing
// to install, nothing on the server, and every run starts from the same clean
// practice computer.
//
// Exposes runGit(code, stdin) returning the same { output, needs_input } shape
// as the Python, Java and C++ paths, so useCodeRunner treats it alike.

import { runGitScript } from './gitsim/index.js';

export async function runGit(code, stdin = '') {
  return runGitScript(code, stdin);
}
