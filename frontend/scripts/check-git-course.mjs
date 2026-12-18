// Re-run every terminal example in the Git course through the simulator and
// check the output shown in the lesson is still what a learner gets.
//
// Lesson output is generated from the simulator, so any change to
// src/services/gitsim can make a lesson quietly show the wrong thing. Run this
// after touching the simulator:
//
//   node scripts/check-git-course.mjs
//
// Exits 1 and lists every mismatch. A code block may show only the tail of its
// transcript (when its set-up commands would bury the point), so code output
// must be a suffix of the transcript; a stepper's per-step output, joined,
// must be the whole transcript.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transcript } from '../src/services/gitsim/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const lessonsDir = join(here, '../../backend/courses/git/lessons');

let checked = 0;
const problems = [];

for (const file of readdirSync(lessonsDir).filter((f) => f.endsWith('.json')).sort()) {
  const lesson = JSON.parse(readFileSync(join(lessonsDir, file), 'utf8'));
  lesson.content.forEach((block, i) => {
    if (block.type === 'code' && Array.isArray(block.output)) {
      checked++;
      const actual = transcript(block.value).split('\n');
      const shown = block.output;
      const tail = actual.slice(actual.length - shown.length);
      if (shown.length > actual.length || tail.join('\n') !== shown.join('\n')) {
        problems.push(`${file} content[${i}] (code): output no longer matches the simulator`);
      }
    }
    if (block.type === 'stepper' && block.steps.some((s) => s.out)) {
      checked++;
      const actual = transcript(block.code);
      const shown = block.steps.flatMap((s) => s.out || []).join('\n');
      if (actual !== shown) problems.push(`${file} content[${i}] (stepper): output no longer matches the simulator`);
    }
  });
}

if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length} of ${checked} examples are out of date. Regenerate the lessons.`);
  process.exit(1);
}
console.log(`All ${checked} Git course examples match the simulator.`);
