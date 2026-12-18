import { useState } from 'react';

/**
 * String Workbench: run a method on some text and see both the result and the
 * original, side by side.
 *
 * Showing the original afterwards is the whole reason this exists. String
 * methods hand back a new string and leave the old one alone, so students who
 * write `message.upper()` on its own line and expect `message` to change get to
 * watch that not happen instead of being told.
 */
const METHODS = [
  { call: '.upper()', run: (s) => s.toUpperCase(), note: 'Every letter becomes a capital.' },
  { call: '.lower()', run: (s) => s.toLowerCase(), note: 'Every letter becomes small.' },
  {
    call: '.title()',
    run: (s) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()),
    note: 'The first letter of each word becomes a capital.',
  },
  { call: '.strip()', run: (s) => s.trim(), note: 'Spaces at the very start and end are removed. Spaces in the middle stay.' },
  {
    call: '.replace("a", "o")',
    run: (s) => s.split('a').join('o'),
    note: 'Every "a" is swapped for an "o". Swapping something that is not there simply changes nothing.',
  },
];

export default function StringWorkbench({ block }) {
  const [text, setText] = useState(block?.text ?? 'python is fun');
  const [i, setI] = useState(0);
  const method = METHODS[i];
  const result = method.run(text);

  return (
    <div className="my-8 overflow-hidden rounded-lg border border-line bg-white [container-type:inline-size]">
      <div className="border-b border-line bg-pcb px-4 py-3">
        <span className="font-lab text-sm font-semibold text-white">String Workbench</span>
      </div>

      <div className="p-5">
        <p className="ref-tag mb-1 text-ink-muted">your text</p>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="your text"
          className="mb-5 h-12 w-full rounded-sm border border-line bg-white px-3 font-mono-lab text-base font-bold text-ink outline-none focus:bg-white"
        />

        <p className="ref-tag mb-2 text-ink-muted">pick a method</p>
        <div className="mb-5 grid grid-cols-2 gap-2 @min-[32rem]:grid-cols-3">
          {METHODS.map((m, n) => {
            const active = n === i;
            return (
              <button
                key={m.call}
                onClick={() => setI(n)}
                aria-pressed={active}
                className={`flex h-11 items-center justify-center rounded-md border px-2 transition-colors ${
                  active
                    ? 'border-line bg-ink text-white'
                    : 'border-line bg-white text-ink hover:border-line hover:bg-surface-subtle'
                }`}
              >
                <span className="truncate font-mono-lab text-xs font-bold leading-none">{m.call}</span>
              </button>
            );
          })}
        </div>

        <pre className="mb-5 overflow-x-auto rounded-md border border-line bg-well px-4 py-4 font-mono-lab text-sm leading-relaxed text-white/90">
{`message = "${text}"
print(message${method.call})`}
        </pre>

        {/* Result and original share a row so the unchanged original is
            impossible to miss. */}
        <div className="grid grid-cols-1 gap-3 @min-[30rem]:grid-cols-2">
          <div>
            <p className="ref-tag mb-1 text-ink-muted">what you get back</p>
            <div className="flex min-h-16 items-center rounded-md border border-line bg-mint/15 px-3 py-2">
              <code className="break-words font-mono-lab text-sm font-bold text-mint-deep">"{result}"</code>
            </div>
          </div>
          <div>
            <p className="ref-tag mb-1 text-ink-muted">message, afterwards</p>
            <div className="flex min-h-16 items-center rounded-md border border-line bg-surface-subtle px-3 py-2">
              <code className="break-words font-mono-lab text-sm font-bold text-ink-muted">"{text}"</code>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 @min-[30rem]:grid-cols-2">
          <div className="flex min-h-20 flex-col items-center justify-center rounded-md border border-line bg-signal px-4 py-3 text-center">
            <p className="ref-tag mb-1 text-ink-muted">len(message)</p>
            <p className="font-mono-lab text-3xl font-bold leading-none text-ink">{text.length}</p>
          </div>
          <div className="flex min-h-20 items-center rounded-md border border-line bg-surface-subtle px-4 py-3">
            <p className="text-sm font-normal leading-relaxed text-ink-muted">{method.note}</p>
          </div>
        </div>

        <p className="mt-4 text-sm font-normal leading-relaxed text-ink-muted">
          Look at the right hand box: message never changes. A string method hands
          back a new string, so unless you store it with something like{' '}
          <code className="font-mono-lab font-bold text-ink">message = message{method.call}</code>,
          the result is thrown away.
        </p>
      </div>
    </div>
  );
}
