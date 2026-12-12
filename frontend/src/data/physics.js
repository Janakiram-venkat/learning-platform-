// Class 8 physics syllabus for the Physics course.
// The lesson list is generated from docs/science/physics-blueprint.md.
//
// To make a lesson playable: add its widget block to WIDGET_BLOCKS below
// (key = lesson id). Lessons without a block show as "Soon" on the hub.
export const PHYSICS_8 = {
  "subject": "physics",
  "classLevel": 8,
  "title": "Physics",
  "modules": [
    {
      "id": 1,
      "title": "Force and Pressure",
      "emoji": "💪",
      "lessons": [
        {
          "id": "phy-force-push-pull",
          "title": "What is a force?",
          "engine": "force-arena"
        },
        {
          "id": "phy-force-effects",
          "title": "What a force can do",
          "engine": "force-arena"
        },
        {
          "id": "phy-force-types",
          "title": "Contact and non-contact forces",
          "engine": "classify"
        },
        {
          "id": "phy-pressure",
          "title": "Pressure = force ÷ area",
          "engine": "force-arena"
        },
        {
          "id": "phy-pressure-fluids",
          "title": "Pressure in liquids and gases",
          "engine": "particle-box"
        },
        {
          "id": "phy-atmospheric-pressure",
          "title": "The weight of air above you",
          "engine": "particle-box"
        }
      ]
    },
    {
      "id": 2,
      "title": "Friction",
      "emoji": "🧱",
      "lessons": [
        {
          "id": "phy-friction-cause",
          "title": "Why surfaces grip",
          "engine": "zoom-lens"
        },
        {
          "id": "phy-friction-types",
          "title": "Static, sliding, rolling",
          "engine": "force-arena"
        },
        {
          "id": "phy-friction-good-bad",
          "title": "Friend and foe",
          "engine": "sort-bins"
        },
        {
          "id": "phy-friction-control",
          "title": "Increasing and reducing friction",
          "engine": "force-arena"
        },
        {
          "id": "phy-fluid-friction",
          "title": "Drag in air and water",
          "engine": "particle-box"
        }
      ]
    },
    {
      "id": 3,
      "title": "Sound",
      "emoji": "🔊",
      "lessons": [
        {
          "id": "phy-sound-vibration",
          "title": "Every sound is a vibration",
          "engine": "wave-scope"
        },
        {
          "id": "phy-sound-medium",
          "title": "Sound needs something to travel through",
          "engine": "particle-box"
        },
        {
          "id": "phy-sound-properties",
          "title": "Amplitude, frequency, loudness, pitch",
          "engine": "wave-scope"
        },
        {
          "id": "phy-human-voice",
          "title": "The voice box",
          "engine": "explorer-diagram"
        },
        {
          "id": "phy-human-ear",
          "title": "How you hear",
          "engine": "explorer-diagram"
        },
        {
          "id": "phy-noise-pollution",
          "title": "Noise and how to cut it",
          "engine": "wave-scope"
        }
      ]
    },
    {
      "id": 4,
      "title": "Light",
      "emoji": "🔦",
      "lessons": [
        {
          "id": "phy-light-reflection",
          "title": "Light bounces",
          "engine": "ray-bench"
        },
        {
          "id": "phy-reflection-laws",
          "title": "The laws of reflection",
          "engine": "ray-bench"
        },
        {
          "id": "phy-regular-diffused",
          "title": "Regular vs diffused reflection",
          "engine": "ray-bench"
        },
        {
          "id": "phy-multiple-reflections",
          "title": "Mirrors facing mirrors",
          "engine": "ray-bench"
        },
        {
          "id": "phy-dispersion",
          "title": "White light is many colours",
          "engine": "ray-bench"
        },
        {
          "id": "phy-human-eye",
          "title": "The eye and how to care for it",
          "engine": "explorer-diagram"
        }
      ]
    },
    {
      "id": 5,
      "title": "Some Natural Phenomena",
      "emoji": "⚡",
      "lessons": [
        {
          "id": "phy-charges-rubbing",
          "title": "Charging by rubbing",
          "engine": "particle-box"
        },
        {
          "id": "phy-like-unlike",
          "title": "Repel and attract",
          "engine": "force-arena"
        },
        {
          "id": "phy-electroscope-earthing",
          "title": "Detecting and draining charge",
          "engine": "explorer-diagram"
        },
        {
          "id": "phy-lightning",
          "title": "Lightning and staying safe",
          "engine": "particle-box"
        },
        {
          "id": "phy-earthquakes",
          "title": "When the ground shakes",
          "engine": "process-timeline"
        }
      ]
    },
    {
      "id": 6,
      "title": "Stars and the Solar System",
      "emoji": "🌙",
      "lessons": [
        {
          "id": "phy-moon-phases",
          "title": "Why the Moon changes shape",
          "engine": "orrery"
        },
        {
          "id": "phy-moon-surface",
          "title": "The Moon up close",
          "engine": "orrery"
        },
        {
          "id": "phy-stars",
          "title": "Stars and the light year",
          "engine": "orrery"
        },
        {
          "id": "phy-constellations",
          "title": "Patterns in the sky",
          "engine": "orrery"
        },
        {
          "id": "phy-solar-system",
          "title": "The Sun's family",
          "engine": "orrery"
        },
        {
          "id": "phy-satellites",
          "title": "Natural and artificial satellites",
          "engine": "orrery"
        }
      ]
    }
  ]
};

export const WIDGET_BLOCKS = {
  'phy-pressure': {
    kind: 'force-arena',
    mode: 'pressure',
    title: 'Same brick, different dent',
    hook: 'Why does a sharp knife cut better than a blunt one?',
    hint: 'Pick a face or drag the sliders. The dent follows the pressure, not the force.',
    object: { name: 'Brick', weightN: 30 },
    faces: [
      { label: 'Flat', areaCm2: 300 },
      { label: 'Side', areaCm2: 150 },
      { label: 'End', areaCm2: 75 },
    ],
    surface: 'sand',
    predict: {
      question: 'A brick is placed on sand flat, then on its side, then on its end. Which way makes the deepest dent?',
      options: ['Flat', 'Side', 'End'],
      answer: 2,
      explain:
        'The weight is the same every time. Standing on its end, that weight is spread over the smallest area, so the pressure is highest.',
    },
    presets: [
      { id: 'knife', label: 'Knife edge', forceN: 20, areaCm2: 0.2 },
      { id: 'strap-thin', label: 'Thin strap', forceN: 60, areaCm2: 6 },
      { id: 'strap-wide', label: 'Wide strap', forceN: 60, areaCm2: 60 },
      { id: 'pin-tip', label: 'Pin tip', forceN: 10, areaCm2: 0.01 },
      { id: 'pin-head', label: 'Pin head', forceN: 10, areaCm2: 1 },
    ],
    // Landmarks for the widget's pressure scale. Without these the readout is
    // a number with no meaning; with them a student can see that a stiletto
    // heel really does out-press an elephant.
    scale: [
      { label: 'Snowshoe', pa: 2e3 },
      { label: 'You standing', pa: 1.5e4 },
      { label: 'Elephant foot', pa: 1.25e5 },
      { label: 'Car tyre', pa: 2.2e5 },
      { label: 'Stiletto heel', pa: 4e6 },
      { label: 'Drawing pin', pa: 1e8 },
    ],
    takeaway: 'Pressure = Force ÷ Area. Its unit is the pascal (Pa), which is N/m². The same force on a smaller area means more pressure.',
  },
  'phy-force-push-pull': {
    kind: 'force-arena',
    mode: 'tug',
    title: 'Tug of war',
    hook: 'A push or a pull is a force. It has a size and a direction.',
    hint: 'Change each team, or switch to same direction. Watch the net force.',
    teams: [
      { name: 'Team A', max: 600, start: 300 },
      { name: 'Team B', max: 600, start: 300 },
    ],
    predict: {
      question: 'Two teams pull a rope in opposite directions with exactly equal strength. What happens?',
      options: ['Rope moves left', 'Rope moves right', 'Nothing moves'],
      answer: 2,
      explain: 'Equal forces in opposite directions cancel out. The net force is zero, so the rope stays put.',
    },
    takeaway:
      'A force is a push or a pull with a size and a direction. Forces in the same direction add up. Forces in opposite directions subtract.',
  },

  'phy-force-effects': {
    kind: 'force-arena',
    mode: 'effects',
    title: 'What a force can do',
    hook: 'A force can start a ball, stop it, speed it up, turn it, or squash it.',
    hint: 'Push, catch or squeeze the ball. The panel names the effect each time.',
    predict: {
      question: 'A ball is rolling right. You push it from the right side, toward the left. What can happen?',
      options: ['It speeds up', 'It slows down or reverses', 'Nothing changes'],
      answer: 1,
      explain: 'A push against the motion slows the ball. A big enough push turns it around.',
    },
    takeaway:
      'A force can make an object start moving, stop, speed up, slow down, change direction, or change shape.',
  },

  'phy-friction-cause': {
    kind: 'force-arena',
    mode: 'friction',
    title: 'Why surfaces grip',
    hook: 'A book slides across a table and stops. Nobody touched it.',
    hint: 'Pull the block, then zoom in. Rougher surfaces have bigger bumps and grip harder.',
    zoom: true,
    predict: {
      question: 'A book slides across a table and slowly stops. What stopped it?',
      options: ['It ran out of push', 'A force from the table surface', 'Gravity pulling it sideways'],
      answer: 1,
      explain:
        'Even a smooth table is bumpy up close. The bumps catch on the book, and that gives a force against the motion: friction.',
    },
    takeaway:
      'Friction is a force between two surfaces in contact. It acts against motion, because the tiny bumps on both surfaces catch on each other.',
  },

  'phy-friction-types': {
    kind: 'force-arena',
    mode: 'friction',
    title: 'Static, sliding, rolling',
    hook: 'It is harder to start a heavy box moving than to keep it moving.',
    hint: 'Pull slowly. Watch the spring balance rise, peak, then drop. Then try rollers.',
    graph: true,
    addons: ['rollers', 'bearings'],
    surfaces: ['wood', 'carpet'],
    predict: {
      question: 'Which needs the least pull: dragging a box on the floor, or the same box on rollers?',
      options: ['Dragging it', 'They are the same', 'On rollers'],
      answer: 2,
      explain: 'Rolling friction is much smaller than sliding friction, so rollers cut the pull a lot.',
    },
    takeaway:
      'Static friction (before it moves) is bigger than sliding friction, and rolling friction is smallest. That is why the balance peaks, then drops, and why wheels help.',
  },

  'phy-friction-control': {
    kind: 'force-arena',
    mode: 'friction',
    title: 'Increase it, reduce it',
    hook: 'Sometimes we want more friction (shoe soles). Sometimes less (machine parts).',
    hint: 'Switch things on and compare the pull needed to start moving.',
    zoom: true,
    addons: ['grease', 'powder', 'treads', 'rollers', 'bearings'],
    surfaces: ['wood', 'carpet', 'sandpaper'],
    predict: {
      question: 'Which cuts friction the most: powder, grease, or ball bearings?',
      options: ['Powder', 'Grease', 'Ball bearings'],
      answer: 2,
      explain: 'Ball bearings swap sliding for rolling, which beats any lubricant.',
    },
    takeaway:
      'Friction can be increased (rougher surfaces, treads, pressing harder) or reduced (grease, powder, rollers, ball bearings).',
  },

  'phy-like-unlike': {
    kind: 'force-arena',
    mode: 'charges',
    title: 'Repel or attract?',
    hook: 'Why does a rubbed balloon push another balloon away?',
    hint: 'Set each balloon to +, − or neutral. Change the amount of charge.',
    predict: {
      question: 'Two balloons are both rubbed with wool and hung side by side. What happens?',
      options: ['They push apart', 'They pull together', 'Nothing'],
      answer: 0,
      explain: 'Both gain the same kind of charge, and like charges repel.',
    },
    takeaway: 'Like charges repel. Unlike charges attract. A neutral object shows neither.',
  },
};

/**
 * Teaching content, keyed by lesson id.
 *
 * Kept separate from WIDGET_BLOCKS because the two are read by different
 * things: the widget config is handed to the engine component, while this is
 * page prose. A lesson can have either, both, or neither.
 *
 * `sections` render in order as headed prose. `examples` become a worked
 * comparison table, `misconception` a flagged warning card, and `recap` the
 * closing checklist.
 */
export const LESSON_CONTENT = {
  'phy-pressure': {
    summary:
      'A force spread over a wide area barely leaves a mark. The very same force squeezed onto a tiny area can slice, pierce or sink. That difference has a name: pressure.',
    sections: [
      {
        heading: 'Force alone does not tell you what happens',
        body: [
          'Press your thumb into your palm as hard as you can. It hurts a little, and nothing breaks. Now imagine pressing a drawing pin into your palm with exactly the same push. You would not do it twice.',
          'The force is identical in both cases. What changed is how much skin that force had to share itself across. Your thumb spreads it over a couple of square centimetres. The pin concentrates all of it onto a speck.',
          'So "how hard did you push?" is only half the question. The other half is "how big was the contact patch?"',
        ],
      },
      {
        heading: 'Pressure = force ÷ area',
        body: [
          'Pressure is the amount of force acting on each unit of area. Divide the force by the area it is pressing on and you get it:',
        ],
        formula: 'P  =  F  ÷  A',
        formulaNote: 'P is pressure, F is the force in newtons (N), A is the contact area in square metres (m²).',
        after: [
          'The unit of pressure is the pascal, written Pa. One pascal is one newton spread over one square metre, so 1 Pa = 1 N/m². A pascal is tiny: a sheet of paper resting on a table presses with roughly 1 Pa. Real answers usually come out in kilopascals (kPa, thousands) or megapascals (MPa, millions).',
        ],
      },
      {
        heading: 'Watch the units, this is where marks get lost',
        body: [
          'Areas in everyday life get measured in square centimetres, but the pascal is defined using square metres. Mixing them up is the single most common mistake in this topic.',
          'A square metre is 100 cm by 100 cm, so it holds 100 × 100 = 10,000 square centimetres.',
        ],
        formula: '1 m²  =  10,000 cm²',
        formulaNote: 'To go from cm² to m², divide by 10,000. So 300 cm² = 0.03 m².',
        after: [
          'If your answer comes out ten thousand times too small, you almost certainly forgot this step.',
        ],
      },
      {
        heading: 'Making pressure bigger on purpose',
        body: [
          'Sometimes you want a huge pressure from a modest force, so you shrink the area until the force has nowhere to spread.',
          'A knife is sharpened to an edge only a few atoms thick. A drawing pin ends in a point. A nail, an ice skate, a syringe needle and a bird\'s beak all do the same trick: keep the force, shrink the area, and the pressure climbs until something gives way.',
        ],
      },
      {
        heading: 'Making pressure smaller on purpose',
        body: [
          'Just as often you want the opposite. The weight is fixed and you need it to stop sinking, digging in or hurting.',
          'Snowshoes spread a walker over enough snow that they stay on the surface. A camel\'s wide foot does the same across sand. Tractors run fat tyres so they do not sink into a field, and a heavy rucksack uses broad padded straps rather than thin cords so your shoulders survive the walk.',
          'None of these reduce the weight by even a gram. They only give it more room.',
        ],
      },
    ],
    examples: {
      heading: 'Worked example: who presses harder?',
      intro:
        'A 40 kg student weighs about 400 N. An adult elephant weighs about 50,000 N. Surely the elephant wins? Work out the pressure and see.',
      rows: [
        {
          label: 'Student, both feet flat',
          force: '400 N',
          area: '300 cm² = 0.03 m²',
          working: '400 ÷ 0.03',
          result: '≈ 13 kPa',
        },
        {
          label: 'Elephant, all four feet',
          force: '50,000 N',
          area: '4,000 cm² = 0.4 m²',
          working: '50,000 ÷ 0.4',
          result: '≈ 125 kPa',
        },
        {
          label: 'Student, one stiletto heel',
          force: '400 N',
          area: '1 cm² = 0.0001 m²',
          working: '400 ÷ 0.0001',
          result: '≈ 4,000 kPa',
          highlight: true,
        },
      ],
      outro:
        'The student on one narrow heel presses about thirty times harder than the elephant does. That is why stilettos dent wooden floors and elephants do not.',
    },
    misconception: {
      heading: 'The trap',
      body: 'Heavier does not automatically mean more pressure. If the area grows faster than the weight does, the pressure actually falls. Always divide before you decide.',
    },
    recap: [
      'Pressure is force divided by the area it acts on.',
      'Its unit is the pascal: 1 Pa = 1 N/m².',
      'Convert cm² to m² by dividing by 10,000.',
      'Same force + smaller area = more pressure. That is how blades and pins work.',
      'Same force + bigger area = less pressure. That is how snowshoes and wide straps work.',
    ],
  },
  'phy-force-push-pull': {
    summary:
      'Every push and every pull is a force. A force has a size and a direction, and when several forces act on one object, what matters is the total.',
    sections: [
      {
        heading: 'A force is a push or a pull',
        body: [
          'Kicking a ball is a push. Opening a drawer is a pull. Both are forces, and we measure force in newtons (N). Lifting a small apple takes about 1 N.',
          'A force always has two parts: how big it is, and which way it points. Two people pushing a door with the same strength from opposite sides do something very different from two people pushing from the same side.',
        ],
      },
      {
        heading: 'Forces add and cancel',
        body: [
          'When forces point the same way they add. Two friends pushing a stuck car give a bigger total than either one alone.',
          'When they point opposite ways they subtract. In a tug of war the winning team wins by the difference between the forces, not by its full pull. If the two are equal, the net force is zero and the rope does not move.',
        ],
        formula: 'net force  =  bigger force  −  smaller force',
        formulaNote: 'Use this when the two forces point in opposite directions.',
      },
    ],
    misconception: {
      heading: 'The trap',
      body: 'No movement does not mean no force. A perfectly balanced tug of war has two big forces and a net force of zero.',
    },
    recap: [
      'A force is a push or a pull, measured in newtons (N).',
      'A force has a size and a direction.',
      'Forces in the same direction add up.',
      'Forces in opposite directions subtract, and equal ones cancel.',
    ],
  },

  'phy-force-effects': {
    summary:
      'You cannot see a force, but you can see what it does. It can start an object moving, stop it, speed it up, slow it down, turn it, or change its shape.',
    sections: [
      {
        heading: 'Six things a force can do',
        body: [
          'A footballer kicks a still ball and it starts moving. A goalkeeper catches it and it stops. A batter hits a ball that is already flying and it speeds up. A hockey stick sends it off in a new direction. Squeeze a lump of clay and it changes shape instead of moving.',
        ],
      },
      {
        heading: 'Reading the clues',
        body: [
          'If an object was moving and its speed or direction is now different, a force acted on it. If nothing at all changed, either no force acted or the forces cancelled each other out.',
        ],
      },
    ],
    recap: [
      'A force can start or stop an object.',
      'It can speed an object up or slow it down.',
      'It can change the direction of motion.',
      'It can change the shape of an object.',
    ],
  },

  'phy-friction-cause': {
    summary:
      'Surfaces that look smooth are bumpy up close. When two of them slide past each other, the bumps catch, and that catching is the force called friction.',
    sections: [
      {
        heading: 'What friction is',
        body: [
          'Friction is a force that acts between two surfaces that touch. It points against the motion, or against the way an object would move if it could.',
          'It is why a sliding book stops, why you can walk without slipping, and why rubbing your hands together makes them warm.',
        ],
      },
      {
        heading: 'Why rougher surfaces grip harder',
        body: [
          'Zoom in on any surface and you find tiny hills and valleys. The hills of one surface lock into the valleys of the other.',
          'Rougher surfaces have bigger bumps, so they lock together more and friction is bigger. Pressing the surfaces together harder makes the bumps lock deeper, so friction goes up too.',
        ],
      },
    ],
    misconception: {
      heading: 'The trap',
      body: 'Friction is not only a nuisance. Without it you could not walk, hold a pencil or stop a bicycle.',
    },
    recap: [
      'Friction acts between surfaces that touch.',
      'It acts against motion.',
      'It is caused by tiny bumps catching on each other.',
      'Rougher surfaces and harder pressing mean more friction.',
    ],
  },

  'phy-friction-types': {
    summary:
      'Friction comes in three kinds. Static friction holds an object still, sliding friction acts once it moves, and rolling friction acts on wheels. They are not equal.',
    sections: [
      {
        heading: 'Static friction is the biggest',
        body: [
          'Pull a heavy box with a spring balance. The reading rises while the box stays put, because static friction matches your pull. At one point friction can give no more, the box starts to slide, and the reading drops.',
          'That peak is the force needed to get the box moving. It is bigger than the force needed to keep it moving.',
        ],
      },
      {
        heading: 'Rolling friction is the smallest',
        body: [
          'A wheel or roller turns instead of dragging, so the touching parts keep changing. That is why rolling friction is far smaller than sliding friction, and why rollers and ball bearings are used to move heavy things.',
        ],
      },
    ],
    recap: [
      'Static friction acts before the object moves.',
      'Sliding friction acts while it slides and is a little smaller.',
      'Rolling friction is the smallest of the three.',
      'The spring balance peaks just before the object starts to move.',
    ],
  },

  'phy-friction-control': {
    summary:
      'Sometimes we need more friction and sometimes less. People change it on purpose with the surface, the pressing force and whatever sits between the surfaces.',
    sections: [
      {
        heading: 'Increasing friction',
        body: [
          'Make surfaces rougher. Tyre treads, shoe soles and the grooves on a cricket bat handle all grip better because they add bumps. Pressing the surfaces together harder also raises friction.',
        ],
      },
      {
        heading: 'Reducing friction',
        body: [
          'A thin layer of grease or oil fills the valleys so the surfaces do not lock. Powder on a carrom board does the same job. Better still is swapping sliding for rolling, with rollers, wheels or ball bearings.',
        ],
      },
    ],
    recap: [
      'Rougher surfaces and treads increase friction.',
      'Grease, oil and powder reduce friction.',
      'Rollers and ball bearings turn sliding into rolling.',
      'Pressing surfaces together harder increases friction.',
    ],
  },

  'phy-like-unlike': {
    summary:
      'Charged objects push or pull each other without touching. Whether it is a push or a pull depends on the kinds of charge involved.',
    sections: [
      {
        heading: 'Two kinds of charge',
        body: [
          'There are two kinds of electric charge, called positive and negative. An object with equal amounts of both is neutral.',
          'Rub a balloon on your hair and it picks up extra negative charge. The balloon is now charged.',
        ],
      },
      {
        heading: 'Like repels, unlike attracts',
        body: [
          'Two objects with the same kind of charge push each other apart. Two objects with opposite charges pull together.',
          'This force works across a gap with no contact, so it is a non-contact force, like gravity and magnetism.',
        ],
      },
    ],
    recap: [
      'There are two kinds of charge: positive and negative.',
      'Like charges repel.',
      'Unlike charges attract.',
      'The force acts without the objects touching.',
    ],
  },
};

export const isReady = (id) => Boolean(WIDGET_BLOCKS[id]);

/** Every lesson in syllabus order, each tagged with its module and position. */
function flatLessons() {
  return PHYSICS_8.modules.flatMap((mod) =>
    mod.lessons.map((lesson, i) => ({
      ...lesson,
      number: i + 1,
      ready: isReady(lesson.id),
      module: { id: mod.id, title: mod.title, emoji: mod.emoji },
    }))
  );
}

/**
 * Everything the experiment page needs for one lesson id, or null.
 *
 * `prev`/`next` step through *every* lesson rather than only the playable
 * ones. Walking just the built lessons used to leave the single finished
 * experiment with no neighbours at all, so the page offered no way onward;
 * each neighbour carries a `ready` flag instead and the page renders the
 * unbuilt ones as disabled signposts.
 */
export function getExperiment(id) {
  const all = flatLessons();
  const at = all.findIndex((l) => l.id === id);
  if (at === -1) return null;

  const me = all[at];
  const mod = PHYSICS_8.modules.find((m) => m.id === me.module.id);

  return {
    ...me,
    block: WIDGET_BLOCKS[id] || null,
    content: LESSON_CONTENT[id] || null,
    // Sibling lessons in this module, for the in-page contents rail.
    moduleLessons: mod.lessons.map((l, i) => ({
      ...l,
      number: i + 1,
      ready: isReady(l.id),
      current: l.id === id,
    })),
    position: { index: at + 1, total: all.length },
    prev: at > 0 ? all[at - 1] : null,
    next: at < all.length - 1 ? all[at + 1] : null,
  };
}
