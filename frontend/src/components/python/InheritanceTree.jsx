import { useState } from 'react';

/**
 * Inheritance Tree: call a method on a child object and watch where Python
 * goes looking for it.
 *
 * Inheritance is usually taught as "the child gets the parent's methods", which
 * does not explain what happens when both classes define the same one. Here the
 * lookup is drawn as two steps, child first then parent, and an override toggle
 * adds `speak` to the child so the student can watch the answer change.
 */
const CALLS = [
  { call: 'eat()', own: false, says: (n) => `${n} is eating!` },
  { call: 'sleep()', own: false, says: (n) => `${n} is asleep.` },
  { call: 'fetch()', own: true, says: (n) => `${n} brings the ball back!` },
  { call: 'speak()', own: 'override', says: () => null },
];

export default function InheritanceTree() {
  const [override, setOverride] = useState(false);
  const [picked, setPicked] = useState(0);
  const name = 'Buddy';
  const c = CALLS[picked];

  // Where the lookup lands. `speak` is the interesting one: it exists on the
  // parent always, and on the child only while the override is switched on.
  const foundInChild = c.own === true || (c.own === 'override' && override);
  const speakLine = override ? `${name} says Woof!` : `${name} makes a sound.`;
  const output = c.own === 'override' ? speakLine : c.says(name);

  return (
    <div className="my-8 overflow-hidden rounded-lg border border-line bg-white [container-type:inline-size]">
      <div className="border-b border-line bg-pcb px-4 py-3">
        <span className="font-lab text-sm font-semibold text-white">Inheritance Tree</span>
      </div>

      <div className="p-5">
        <pre className="mb-5 overflow-x-auto rounded-md border border-line bg-well px-4 py-4 font-mono-lab text-sm leading-relaxed text-white/90">
{`class Animal:
    def __init__(self, name):
        self.name = name

    def eat(self):
        print(self.name + " is eating!")

    def sleep(self):
        print(self.name + " is asleep.")

    def speak(self):
        print(self.name + " makes a sound.")


class Dog(Animal):
    def fetch(self):
        print(self.name + " brings the ball back!")
${override ? '\n    def speak(self):\n        print(self.name + " says Woof!")\n' : ''}
buddy = Dog("${name}")`}
        </pre>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface-subtle px-4 py-3">
          <p className="text-sm font-normal text-ink-muted">Give Dog its own speak() method</p>
          <button
            onClick={() => setOverride(!override)}
            aria-pressed={override}
            className={`h-10 rounded-md border border-line px-4 font-mono-lab text-xs font-bold transition-colors ${
              override ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-primary-tint'
            }`}
          >
            {override ? 'on' : 'off'}
          </button>
        </div>

        <p className="ref-tag mb-2 text-ink-muted">call a method on buddy</p>
        <div className="mb-5 grid grid-cols-2 gap-2 @min-[32rem]:grid-cols-4">
          {CALLS.map((m, i) => {
            const active = i === picked;
            return (
              <button
                key={m.call}
                onClick={() => setPicked(i)}
                aria-pressed={active}
                className={`flex h-11 items-center justify-center rounded-md border px-2 transition-colors ${
                  active
                    ? 'border-line bg-ink text-white'
                    : 'border-line bg-white text-ink hover:border-line hover:bg-surface-subtle'
                }`}
              >
                <span className="truncate font-mono-lab text-xs font-bold leading-none">
                  buddy.{m.call}
                </span>
              </button>
            );
          })}
        </div>

        {/* Child above parent, in the order Python searches them. Both boxes
            always render so the arrow between them never moves. */}
        <div className="mb-5 space-y-2">
          <ClassBox
            title="class Dog(Animal)"
            methods={override ? ['fetch', 'speak'] : ['fetch']}
            looking={c.call.replace('()', '')}
            hit={foundInChild}
            note={foundInChild ? 'Found it here, so Python stops looking.' : 'Not here. Python checks the parent next.'}
          />
          <div className="flex items-center gap-2 pl-4">
            <span className="font-mono-lab text-lg leading-none text-ink-faint">↓</span>
            <span className="ref-tag text-ink-faint">
              {foundInChild ? 'never needed' : 'inherits from'}
            </span>
          </div>
          <ClassBox
            title="class Animal"
            methods={['__init__', 'eat', 'sleep', 'speak']}
            looking={c.call.replace('()', '')}
            hit={!foundInChild}
            note={foundInChild ? 'Skipped. The child had its own version.' : 'Found it here, and it works on buddy all the same.'}
            dim={foundInChild}
          />
        </div>

        <p className="ref-tag mb-1 text-ink-muted">output</p>
        <pre className="overflow-x-auto rounded-md border border-line bg-well px-4 py-3 font-mono-lab text-sm font-bold text-signal">
{output}
        </pre>

        <p className="mt-4 text-sm font-normal leading-relaxed text-ink-muted">
          Python always checks the child class first and only then the parent. That
          one rule covers both halves of inheritance: a method the child does not
          have is borrowed from the parent, and a method it does have wins.
        </p>
      </div>
    </div>
  );
}

function ClassBox({ title, methods, looking, hit, note, dim }) {
  return (
    <div
      className={`rounded-md border px-4 py-3 ${
        hit ? 'border-line bg-mint/15' : dim ? 'border-line bg-ink/[0.04]' : 'border-line bg-surface-subtle'
      }`}
    >
      <code className={`font-mono-lab text-sm font-bold ${dim ? 'text-ink-faint' : 'text-ink'}`}>{title}</code>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {methods.map((m) => {
          const match = m === looking;
          return (
            <span
              key={m}
              className={`rounded-sm border px-2 py-0.5 font-mono-lab text-xs font-bold ${
                match && hit
                  ? 'border-line bg-pcb text-white'
                  : dim
                    ? 'border-line bg-white/50 text-ink-faint'
                    : 'border-line bg-white text-ink-muted'
              }`}
            >
              {m}()
            </span>
          );
        })}
      </div>
      <p className={`mt-2 text-sm font-normal leading-relaxed ${dim ? 'text-ink-faint' : 'text-ink-muted'}`}>{note}</p>
    </div>
  );
}
