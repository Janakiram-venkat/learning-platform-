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
  'phy-force-types': {
    kind: 'classify',
    title: 'Contact or non-contact?',
    hook: 'Some forces need a touch. Some work across empty space.',
    prompt: 'Does the force need the two things to touch? Pick one for each.',
    takeaway:
      'A contact force needs the objects to touch (push, pull, friction). A non-contact force acts across a gap (gravity, magnetic, electric).',
    options: [
      { id: 'contact', label: 'Contact', emoji: '🤝' },
      { id: 'non', label: 'Non-contact', emoji: '🧲' },
    ],
    tasks: [
      { id: 'door', label: 'Pushing a door open', emoji: '🚪', answer: 'contact', explain: 'Your hand has to touch the door to push it.' },
      { id: 'football', label: 'Kicking a football', emoji: '⚽', answer: 'contact', explain: 'The foot touches the ball while it pushes.' },
      { id: 'magnet-nail', label: 'A magnet pulling a nail', emoji: '🧲', answer: 'non', explain: 'Magnetic force pulls across a gap, no touch needed.' },
      { id: 'apple', label: 'An apple falling from a tree', emoji: '🍎', answer: 'non', explain: 'Gravity pulls the apple without touching it.' },
      { id: 'hammer', label: 'A hammer hitting a nail', emoji: '🔨', answer: 'contact', explain: 'The hammer touches the nail to push it in.' },
      { id: 'magnets-apart', label: 'Two magnets pushing apart', emoji: '🧲', answer: 'non', explain: 'Magnets repel across a gap before they touch.' },
      { id: 'book', label: 'Friction slowing a sliding book', emoji: '📖', answer: 'contact', explain: 'Friction acts where the two surfaces touch.' },
      { id: 'moon', label: 'Earth holding the Moon in orbit', emoji: '🌙', answer: 'non', explain: 'Gravity acts across thousands of kilometres.' },
      { id: 'cart', label: 'Pulling a cart with a rope', emoji: '🛒', answer: 'contact', explain: 'The rope touches both your hand and the cart.' },
      { id: 'comb', label: 'A rubbed comb lifting paper bits', emoji: '🪮', answer: 'non', explain: 'The electric force reaches the paper across a small gap.' },
    ],
  },

  'phy-friction-good-bad': {
    kind: 'classify',
    title: 'Friend or foe?',
    hook: 'Friction helps us and hurts us, sometimes in the same moment.',
    prompt: 'Is friction helping here, or are we fighting it? Pick one for each.',
    takeaway:
      'Friction is useful when it grips (walking, brakes, writing). It is a nuisance when it wears things out, wastes energy and makes heat.',
    options: [
      { id: 'friend', label: 'Friend', emoji: '👍' },
      { id: 'foe', label: 'Foe', emoji: '👎' },
    ],
    tasks: [
      { id: 'walk', label: 'Walking without slipping', emoji: '🚶', answer: 'friend', explain: 'Friction between the shoe and the ground grips so you can push off.' },
      { id: 'brake', label: 'Bicycle brakes stopping the wheel', emoji: '🚲', answer: 'friend', explain: 'The brake pads rub the rim, and friction slows the wheel.' },
      { id: 'sole', label: 'Shoe soles wearing thin', emoji: '👟', answer: 'foe', explain: 'Rubbing against the ground slowly scrapes the sole away.' },
      { id: 'match', label: 'Lighting a matchstick by striking it', emoji: '🔥', answer: 'friend', explain: 'Rubbing makes heat, and the heat lights the match.' },
      { id: 'engine', label: 'Engine parts grinding hot', emoji: '⚙️', answer: 'foe', explain: 'Friction wastes energy as heat and wears the parts, so we use oil.' },
      { id: 'pencil', label: 'A pencil leaving a mark on paper', emoji: '✏️', answer: 'friend', explain: 'Friction scrapes graphite off the tip onto the page.' },
      { id: 'cupboard', label: 'Pushing a heavy cupboard', emoji: '🗄️', answer: 'foe', explain: 'Friction with the floor makes it hard to start moving.' },
      { id: 'nail', label: 'A screw staying tight in wood', emoji: '🪛', answer: 'friend', explain: 'Friction between the threads and the wood holds it in place.' },
      { id: 'rope', label: 'Sliding down a rope and burning your palms', emoji: '🧗', answer: 'foe', explain: 'Friction turns your motion into painful heat.' },
      { id: 'tyre', label: 'Bald, worn-out car tyres', emoji: '🛞', answer: 'foe', explain: 'Friction wore the treads flat, and now they grip badly.' },
    ],
  },

  'phy-pressure-fluids': {
    kind: 'particle-box',
    mode: 'fluids',
    title: 'Liquids and gases press too',
    hook: 'Poke holes in a bottle of water. Why do the lower jets shoot out faster?',
    hint: 'Change the water level and watch the jets. Then switch to Gas.',
    predict: {
      question: 'A bottle of water has three holes: near the top, in the middle and near the bottom. Which jet leaves fastest?',
      options: ['The top one', 'The middle one', 'The bottom one'],
      answer: 2,
      explain: 'Pressure in a liquid grows with depth. The bottom hole has the deepest water above it, so it pushes the water out hardest.',
    },
    takeaway:
      'Liquids press on the walls of their container, and the pressure grows with depth. Gases press equally on every wall, and the pressure rises with more particles or less room.',
  },

  'phy-atmospheric-pressure': {
    kind: 'particle-box',
    mode: 'atmosphere',
    title: 'The weight of air',
    hook: 'You are carrying a tall column of air on your head, right now.',
    hint: 'Drag the slider up the mountain. The air thins out and the pressure falls.',
    predict: {
      question: 'As you climb a mountain, the air above you gets less. What happens to air pressure?',
      options: ['It goes up', 'It stays the same', 'It goes down'],
      answer: 2,
      explain: 'Pressure comes from the weight of the air above. Climb higher and there is less air above you.',
    },
    takeaway:
      'Air has weight, so it presses on everything. At sea level it is about 101 kPa, and the pressure falls as you go higher because there is less air above you.',
  },

  'phy-fluid-friction': {
    kind: 'particle-box',
    mode: 'flow',
    title: 'Drag in air and water',
    hook: 'Fish, bullet trains and planes all share one shape idea.',
    hint: 'Try each shape in the same wind. The messy swirl behind it is the drag.',
    predict: {
      question: 'Which shape slips through air or water with the least drag?',
      options: ['Flat plate', 'Ball', 'Streamlined, like a fish'],
      answer: 2,
      explain: 'A smooth, tapered shape lets the flow close up behind it with little swirl, so there is much less drag.',
    },
    takeaway:
      'Air and water push back on anything moving through them. That drag is smallest for streamlined shapes, which is why fish, planes and fast trains are shaped that way.',
  },
  'phy-sound-vibration': {
    kind: 'wave-scope',
    mode: 'source',
    title: 'Pluck the ruler',
    hook: 'Touch your throat and hum. Can you feel it buzz?',
    hint: 'Pluck the ruler, change the overhang, and pluck again. Tap Hear it for the real sound.',
    predict: {
      question: 'You pluck a ruler that hangs over the edge of a table, and it makes a sound. What is making the sound?',
      options: ['The table', 'The ruler vibrating', 'The air alone'],
      answer: 1,
      explain: 'A sound starts when something vibrates. The ruler moves back and forth quickly, and that shakes the air around it.',
    },
    takeaway:
      'Every sound is made by something vibrating. A shorter vibrating part vibrates faster and gives a higher sound.',
  },

  'phy-sound-medium': {
    kind: 'particle-box',
    mode: 'longitudinal',
    title: 'Sound needs something to travel through',
    hook: 'In space, nobody can hear you scream. Why?',
    hint: 'Pump the air out of the jar. Then look at the wave and the speed race.',
    predict: {
      question: 'A bell is ringing inside a glass jar. We slowly pump all the air out. What do you hear?',
      options: ['The same loud ring', 'Fainter and fainter, then silence', 'A louder ring'],
      answer: 1,
      explain: 'The bell still vibrates, but with no air to carry the vibration out of the jar, the sound cannot reach you.',
    },
    takeaway:
      'Sound needs a medium (a solid, liquid or gas) to travel through. It cannot travel in a vacuum. It is fastest in solids, slower in liquids and slowest in gases.',
  },

  'phy-sound-properties': {
    kind: 'wave-scope',
    mode: 'properties',
    title: 'Loudness and pitch',
    hook: 'Why does a mosquito whine high and a lion roar low?',
    hint: 'Drag frequency for pitch and amplitude for loudness. Tap Hear it to listen.',
    predict: {
      question: 'Which sound has the higher pitch: a mosquito whining or a lion roaring?',
      options: ['The lion', 'The mosquito', 'They are the same'],
      answer: 1,
      explain: 'A mosquito beats its wings very fast, so its sound has a high frequency and a high pitch. A lion roars at a low frequency.',
    },
    takeaway:
      'Amplitude decides how loud a sound is. Frequency, measured in hertz (Hz), decides its pitch. Humans can hear about 20 Hz to 20,000 Hz.',
  },

  'phy-human-voice': {
    kind: 'explorer-diagram',
    title: 'The voice box from above',
    hook: 'Hum a low note, then a high note, with your fingers on your throat.',
    hint: 'Switch between breathing, a low note and a high note. Tap the dots to learn each part.',
    viewBox: '0 0 420 260',
    shapes: [
      { id: 'ring', t: 'ellipse', a: { cx: 210, cy: 130, rx: 130, ry: 108, fill: '#3a2750', stroke: '#ffffff55', strokeWidth: 2 } },
      { id: 'airway', t: 'ellipse', a: { cx: 210, cy: 130, rx: 74, ry: 86, fill: '#140A22' } },
      { id: 'cordL', t: 'ellipse', a: { cx: 176, cy: 130, rx: 20, ry: 72, fill: '#E63C22', stroke: '#1B1B1B', strokeWidth: 2 }, s: { transformOrigin: '176px 130px', transform: 'translateX(-14px)' } },
      { id: 'cordR', t: 'ellipse', a: { cx: 244, cy: 130, rx: 20, ry: 72, fill: '#E63C22', stroke: '#1B1B1B', strokeWidth: 2 }, s: { transformOrigin: '244px 130px', transform: 'translateX(14px)' } },
      { id: 'front', t: 'text', a: { x: 210, y: 14, textAnchor: 'middle', fill: '#ffffff99', fontSize: 11, fontFamily: 'monospace' }, text: "front of the neck (Adam's apple)" },
      { id: 'back', t: 'text', a: { x: 210, y: 254, textAnchor: 'middle', fill: '#ffffff99', fontSize: 11, fontFamily: 'monospace' }, text: 'back, towards the spine' },
    ],
    states: [
      { id: 'breath', label: 'Breathing', note: 'Cords wide apart, so air flows through silently.', set: { cordL: { transform: 'translateX(-14px)' }, cordR: { transform: 'translateX(14px)' } } },
      { id: 'low', label: 'Low note', note: 'Loose, thick cords vibrate slowly: a low pitch.', set: { cordL: { transform: 'translateX(2px) scaleX(1.15)' }, cordR: { transform: 'translateX(-2px) scaleX(1.15)' } } },
      { id: 'high', label: 'High note', note: 'Tight, thin cords vibrate fast: a high pitch.', set: { cordL: { transform: 'translateX(12px) scaleX(0.55)' }, cordR: { transform: 'translateX(-12px) scaleX(0.55)' } } },
    ],
    parts: [
      { id: 'cords', name: 'Vocal cords', x: 176, y: 130, text: 'Two bands of tissue. Air from the lungs makes them vibrate, and that vibration is your voice.' },
      { id: 'larynx', name: 'Voice box', x: 96, y: 62, text: "The box of cartilage that holds the vocal cords. The bump at the front is the Adam's apple." },
      { id: 'air', name: 'Windpipe', x: 210, y: 212, left: false, text: 'Carries air up from the lungs to the voice box.' },
    ],
    takeaway:
      'Air from the lungs makes the vocal cords vibrate. Tighter, thinner cords vibrate faster and make a higher pitch. Longer, thicker cords make a lower pitch.',
  },

  'phy-human-ear': {
    kind: 'explorer-diagram',
    title: 'The journey of a sound',
    hook: 'How does a shaking of the air turn into a sound inside your head?',
    hint: 'Press Follow the sound, or tap each dot. Never push anything sharp into your ear.',
    viewBox: '0 0 420 260',
    shapes: [
      { id: 'pinna', t: 'path', a: { d: 'M40 60 C 10 90, 10 170, 45 200 C 55 180, 60 150, 62 130 C 60 110, 55 85, 40 60 Z', fill: '#E0A07A', stroke: '#1B1B1B', strokeWidth: 2 } },
      { id: 'canal', t: 'rect', a: { x: 62, y: 118, width: 100, height: 24, fill: '#5a3a30' } },
      { id: 'drum', t: 'line', a: { x1: 162, y1: 106, x2: 162, y2: 154, stroke: '#FFB40A', strokeWidth: 5, strokeLinecap: 'round' } },
      { id: 'hammer', t: 'rect', a: { x: 172, y: 122, width: 26, height: 10, rx: 3, fill: '#f2e6c9', stroke: '#1B1B1B', strokeWidth: 1.5 } },
      { id: 'anvil', t: 'rect', a: { x: 202, y: 126, width: 24, height: 10, rx: 3, fill: '#f2e6c9', stroke: '#1B1B1B', strokeWidth: 1.5 } },
      { id: 'stirrup', t: 'rect', a: { x: 230, y: 122, width: 20, height: 14, rx: 3, fill: '#f2e6c9', stroke: '#1B1B1B', strokeWidth: 1.5 } },
      { id: 'cochlea', t: 'circle', a: { cx: 290, cy: 130, r: 34, fill: '#d9a7e8', stroke: '#1B1B1B', strokeWidth: 2 } },
      { id: 'spiral', t: 'path', a: { d: 'M290 130 m-6 0 a6 6 0 1 1 6 6 a14 14 0 1 1 -14 -14 a22 22 0 1 1 22 22', fill: 'none', stroke: '#7a3d91', strokeWidth: 2 } },
      { id: 'nerve', t: 'path', a: { d: 'M322 112 C 350 95, 360 80, 372 62', fill: 'none', stroke: '#FFB40A', strokeWidth: 5, strokeLinecap: 'round' } },
      { id: 'brain', t: 'circle', a: { cx: 385, cy: 48, r: 24, fill: '#F7B6C8', stroke: '#1B1B1B', strokeWidth: 2 } },
    ],
    parts: [
      { id: 'pinna', name: 'Outer ear', x: 36, y: 88, text: 'Collects sound waves and funnels them into the ear canal.' },
      { id: 'canal', name: 'Ear canal', x: 110, y: 100, text: 'A short tube that carries the sound to the eardrum.' },
      { id: 'drum', name: 'Eardrum', x: 162, y: 92, text: 'A thin stretched skin. Sound makes it vibrate, like a drum skin.' },
      { id: 'bones', name: 'Ear bones', x: 212, y: 176, text: 'Three tiny bones pass the vibration along and make it stronger.' },
      { id: 'cochlea', name: 'Cochlea', x: 290, y: 200, text: 'A fluid-filled spiral. It turns the vibrations into signals.' },
      { id: 'nerve', name: 'Nerve', x: 360, y: 100, text: 'The auditory nerve carries the signals to the brain.' },
      { id: 'brain', name: 'Brain', x: 385, y: 48, left: true, text: 'The brain decides what the sound is: a voice, a bell, a horn.' },
    ],
    sequence: { label: 'Follow the sound', order: ['pinna', 'canal', 'drum', 'bones', 'cochlea', 'nerve', 'brain'] },
    takeaway:
      'Sound enters the ear canal and vibrates the eardrum. Three tiny bones pass the vibration to the cochlea, and nerves carry the signal to the brain.',
  },

  'phy-noise-pollution': {
    kind: 'classify',
    title: 'Safe or harmful?',
    hook: 'Some sounds are harmless. Others slowly damage your hearing.',
    prompt: 'Loudness is measured in decibels (dB). Heard for a long time, anything above about 85 dB can harm hearing. Sort each sound.',
    takeaway:
      'Sounds above about 85 dB, heard for long, can damage hearing. Cut noise at its source, block its path, or protect your ears.',
    options: [
      { id: 'safe', label: 'Safe for ears', emoji: '✅' },
      { id: 'harm', label: 'Can harm hearing', emoji: '⚠️' },
    ],
    tasks: [
      { id: 'whisper', label: 'A whisper (about 30 dB)', emoji: '🤫', answer: 'safe', explain: 'Far below the harmful level.' },
      { id: 'talk', label: 'Normal talking (about 60 dB)', emoji: '🗣️', answer: 'safe', explain: 'Comfortable, and safe all day.' },
      { id: 'library', label: 'A quiet library (about 40 dB)', emoji: '📚', answer: 'safe', explain: 'Very quiet, and no risk at all.' },
      { id: 'fridge', label: 'A humming fridge (about 40 dB)', emoji: '🧊', answer: 'safe', explain: 'Constant but very low.' },
      { id: 'phones', label: 'Headphones at full volume (about 100 dB)', emoji: '🎧', answer: 'harm', explain: 'Hours of this can damage the tiny hair cells in your cochlea.' },
      { id: 'cracker', label: 'A firecracker nearby (about 140 dB)', emoji: '🧨', answer: 'harm', explain: 'Even one very loud burst can injure the ear.' },
      { id: 'jet', label: 'A jet taking off close by (about 120 dB)', emoji: '✈️', answer: 'harm', explain: 'Far above the safe level, so ear protection is needed.' },
      { id: 'horn', label: 'A truck horn right beside you (about 110 dB)', emoji: '🚚', answer: 'harm', explain: 'A very loud and sudden sound can harm hearing.' },
      { id: 'concert', label: 'The front row at a loud concert (about 110 dB)', emoji: '🎸', answer: 'harm', explain: 'Long exposure at this level damages hearing.' },
      { id: 'rain', label: 'Gentle rain on a roof (about 50 dB)', emoji: '🌧️', answer: 'safe', explain: 'Soft, and safe for hours.' },
    ],
  },
  'phy-light-reflection': {
    kind: 'ray-bench',
    mode: 'see',
    title: 'Why can you see a book?',
    hook: 'A book gives out no light. So how do you see it?',
    hint: 'Switch the bulb off, then try the black cloth and the candle.',
    predict: {
      question: 'You switch the light on in a dark room. Why can you see a book on the table?',
      options: ['The book gives out light', 'Light bounces off the book into your eyes', 'Your eyes send out light'],
      answer: 1,
      explain: 'The book is not luminous. Light from the bulb hits it, bounces off, and some of it enters your eye.',
    },
    takeaway:
      'We see an object when light from it enters our eyes. Most objects are not luminous: we see them because they reflect light that fell on them.',
  },

  'phy-reflection-laws': {
    kind: 'ray-bench',
    mode: 'laws',
    title: 'The laws of reflection',
    hook: 'A snooker ball bounces off a cushion at the same angle it came in. Light does too.',
    hint: 'Drag the torch, or use the slider. Try to hit the star with the reflected beam.',
    start: 35,
    target: 55,
    predict: {
      question: 'A torch beam hits a mirror at 30° to the normal. At what angle does the reflected beam leave?',
      options: ['30° on the other side', '60°', 'Straight back'],
      answer: 0,
      explain: 'The angle of reflection always equals the angle of incidence, measured from the normal.',
    },
    takeaway:
      'The angle of incidence equals the angle of reflection. The incident ray, the reflected ray and the normal all lie in the same plane.',
  },

  'phy-regular-diffused': {
    kind: 'ray-bench',
    mode: 'surface',
    title: 'Smooth or rough?',
    hook: 'Why can you see your face in a mirror but not in a sheet of paper?',
    hint: 'Slide the roughness up and watch the reflected rays scatter.',
    predict: {
      question: 'A mirror and a sheet of paper both reflect light. Why do you see your face only in the mirror?',
      options: ['Paper absorbs all the light', 'A mirror reflects all rays in one direction', 'Paper makes its own light'],
      answer: 1,
      explain: 'A smooth mirror sends parallel rays out parallel, so they form an image. Paper scatters them in all directions.',
    },
    takeaway:
      'A smooth surface gives regular reflection: parallel rays stay parallel and we see images. A rough surface gives diffused reflection: rays scatter, so we can see the object from any side but get no image.',
  },

  'phy-multiple-reflections': {
    kind: 'ray-bench',
    mode: 'mirrors',
    title: 'Mirrors facing mirrors',
    hook: 'A barber shop with two mirrors facing each other shows endless copies of you.',
    hint: 'Change the angle between the mirrors and count the coins.',
    predict: {
      question: 'Two mirrors are set at 90° to each other with a coin between them. How many images do you see?',
      options: ['1', '3', '6'],
      answer: 1,
      explain: 'Number of images = 360° ÷ 90° − 1 = 3.',
    },
    takeaway:
      'Number of images = 360° ÷ angle − 1. The smaller the angle between the mirrors, the more images. Parallel mirrors give endless images.',
  },

  'phy-dispersion': {
    kind: 'ray-bench',
    mode: 'prism',
    title: 'White light, many colours',
    hook: 'A rainbow is sunlight pulled apart by raindrops.',
    hint: 'Change the angle of the beam. Red bends least, violet bends most.',
    predict: {
      question: 'A narrow beam of white sunlight passes through a glass prism. What comes out?',
      options: ['White light, unchanged', 'A band of seven colours', 'Only red light'],
      answer: 1,
      explain: 'White light is a mix of colours. The prism bends each colour by a different amount and spreads them out.',
    },
    takeaway:
      'White light is a mixture of seven colours (VIBGYOR). A prism bends each colour by a different amount and spreads them out. This is dispersion.',
  },

  'phy-charges-rubbing': {
    kind: 'particle-box',
    mode: 'rubbing',
    title: 'Charging by rubbing',
    hook: 'Rub a balloon on your hair and it sticks to the wall. Why?',
    hint: 'Rub several times and watch the charges move. Then bring the balloon near the paper.',
    predict: {
      question: 'You rub a balloon on your hair. What moves from the hair to the balloon?',
      options: ['Positive charges', 'Negative charges (electrons)', 'Nothing moves'],
      answer: 1,
      explain: 'Only the tiny negative electrons can move. The balloon gains them and the hair loses them.',
    },
    takeaway:
      'Rubbing moves negative charges (electrons) from one object to the other. The object that gains electrons becomes negative, and the one that loses them becomes positive.',
  },

  'phy-lightning': {
    kind: 'particle-box',
    mode: 'storm',
    title: 'Lightning',
    hook: 'Count the seconds between the flash and the thunder. It tells you how far the storm is.',
    hint: 'Watch the cloud charge up. Change the distance, then add a lightning conductor.',
    predict: {
      question: 'Inside a thundercloud, where does the negative charge collect?',
      options: ['At the top of the cloud', 'At the bottom of the cloud', 'It stays spread out evenly'],
      answer: 1,
      explain: 'The bottom of the cloud becomes negative and the top positive. The negative bottom pulls positive charge up from the ground.',
    },
    takeaway:
      'Lightning is a giant spark when charge jumps between a cloud and the ground. Light reaches us almost at once, but sound takes about 3 seconds per kilometre. A lightning conductor carries the charge safely to the ground.',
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
  'phy-force-types': {
    summary:
      'Some forces need the two objects to touch. Others reach across empty space. Sorting a force into one of these two groups is the first step in understanding it.',
    sections: [
      {
        heading: 'Contact forces',
        body: [
          'A push, a pull, friction and the force of a hammer on a nail all need the objects to touch. The force acts at the place where they meet.',
        ],
      },
      {
        heading: 'Non-contact forces',
        body: [
          'Gravity pulls an apple to the ground without touching it. A magnet can pull a nail from a distance. A rubbed comb can lift small paper bits. These forces act across a gap, with no touch needed.',
        ],
      },
    ],
    recap: [
      'Contact forces need the objects to touch.',
      'Non-contact forces act across a gap.',
      'Gravity, magnetic and electric forces are non-contact forces.',
    ],
  },

  'phy-friction-good-bad': {
    summary:
      'The same friction that stops you slipping also wears your shoes out. Whether friction is a friend or a foe depends on the job.',
    sections: [
      {
        heading: 'When friction is a friend',
        body: [
          'Without friction you could not walk, grip a pencil, strike a match or tighten a screw. Brakes work only because friction slows the wheel.',
        ],
      },
      {
        heading: 'When friction is a foe',
        body: [
          'Friction wears parts away, wastes energy as heat and makes heavy things hard to push. That is why engines use oil, and why worn tyres need replacing.',
        ],
      },
    ],
    recap: [
      'Friction helps us walk, grip and brake.',
      'Friction also causes wear and wasted heat.',
      'We increase it where we need grip and reduce it where parts slide.',
    ],
  },

  'phy-pressure-fluids': {
    summary:
      'Liquids and gases press on the walls that hold them, and on anything inside them. Water pressure depends on depth. Gas pressure depends on how crowded the particles are.',
    sections: [
      {
        heading: 'Liquids press more the deeper you go',
        body: [
          'Every layer of water has to hold up the water above it. The deeper you go, the more water sits above, so the pressure is bigger. A hole near the bottom of a bottle shoots water out faster than one near the top.',
          'That is also why dams are built thicker at the bottom, and why your ears feel the pressure when you dive deep.',
        ],
      },
      {
        heading: 'Gases press on every wall',
        body: [
          'Gas particles zoom around and hit the walls of their container. Each hit is a tiny push, and countless hits make a steady pressure on every wall. Squeeze the same gas into a smaller space, or add more particles, and the hits come more often, so pressure rises.',
        ],
      },
    ],
    recap: [
      'Liquid pressure increases with depth.',
      'Liquids press on the walls and the bottom of the container.',
      'Gas pressure comes from particles hitting the walls.',
      'More particles or less room means more gas pressure.',
    ],
  },

  'phy-atmospheric-pressure': {
    summary:
      'Air has weight. A tall column of it sits on everything at sea level, and that weight is atmospheric pressure.',
    sections: [
      {
        heading: 'Why we are not crushed',
        body: [
          'At sea level the air presses with about 101,000 pascals, which is around 10 tonnes on every square metre of you. You do not feel it, because your body pushes back with the same pressure from the inside.',
        ],
      },
      {
        heading: 'Higher up, less air',
        body: [
          'Climb a mountain and there is less air above you, so the pressure falls. On Everest it is only about a third of what it is at sea level, which is why climbers struggle to breathe.',
        ],
      },
    ],
    recap: [
      'Air has weight, so it exerts pressure.',
      'Atmospheric pressure at sea level is about 101 kPa.',
      'Pressure falls as you go higher.',
      'We do not feel it because our bodies push outward with equal pressure.',
    ],
  },

  'phy-fluid-friction': {
    summary:
      'Air and water also resist anything moving through them. This force is called drag, and the shape of an object decides how big it is.',
    sections: [
      {
        heading: 'Drag is friction with a fluid',
        body: [
          'Liquids and gases are fluids. A fluid pushes back against anything moving through it, and the faster you move, the harder it pushes.',
        ],
      },
      {
        heading: 'Streamlined shapes',
        body: [
          'A flat plate leaves a messy swirl behind it, and the swirl drags it back. A smooth, tapered shape lets the flow close up cleanly behind it. That is why fish, aeroplanes, bullet trains and racing cyclists all use streamlined shapes.',
        ],
      },
    ],
    recap: [
      'Fluids (liquids and gases) resist motion through them. This is drag.',
      'Drag grows with speed.',
      'Streamlined shapes have much less drag.',
    ],
  },
  'phy-sound-vibration': {
    summary:
      'Every sound you have ever heard started with something shaking. If you can find the thing that is vibrating, you have found the source of the sound.',
    sections: [
      {
        heading: 'Sound starts with a vibration',
        body: [
          'A vibration is a quick back-and-forth movement. A plucked guitar string, a struck drum skin, a ruler twanged on a table and your own vocal cords all vibrate when they make sound.',
          'The vibrating object pushes the air next to it, and that push spreads outwards as sound.',
        ],
      },
      {
        heading: 'Shorter means faster',
        body: [
          'Change the length of the vibrating part and the sound changes. A short overhang of ruler vibrates quickly and gives a higher sound. A long overhang vibrates slowly and gives a lower one. That is how a guitar player changes notes by pressing the string.',
        ],
      },
    ],
    recap: [
      'Sound is made by vibrating objects.',
      'A vibration is a fast back-and-forth movement.',
      'A shorter vibrating part vibrates faster.',
      'Faster vibration means a higher sound.',
    ],
  },

  'phy-sound-medium': {
    summary:
      'Sound cannot travel through nothing. It needs particles to pass the vibration along, and the closer those particles are, the faster it goes.',
    sections: [
      {
        heading: 'Sound is passed from particle to particle',
        body: [
          'A vibrating object squeezes the particles next to it. Those push the next ones, and a squeeze moves along like a ripple. No particle travels far: each one only wobbles to and fro. What travels is the squeeze.',
        ],
      },
      {
        heading: 'No particles, no sound',
        body: [
          'Take the air out of a bell jar and the ringing fades away, because there is nothing left to carry it. Space is almost empty, so sound cannot cross it.',
          'Particles are packed tightest in solids, so sound travels fastest through steel (about 5,960 m/s), then water (about 1,480 m/s), then air (about 343 m/s).',
        ],
      },
    ],
    misconception: {
      heading: 'The trap',
      body: 'Sound does not carry air from the bell to your ear. The air particles only shake in place and pass the vibration along.',
    },
    recap: [
      'Sound needs a medium: a solid, liquid or gas.',
      'It cannot travel through a vacuum.',
      'Particles only vibrate in place. The squeeze travels.',
      'Sound is fastest in solids and slowest in gases.',
    ],
  },

  'phy-sound-properties': {
    summary:
      'Two things describe a sound: how loud it is and how high or low it is. Loudness comes from amplitude, and pitch comes from frequency.',
    sections: [
      {
        heading: 'Amplitude is loudness',
        body: [
          'Amplitude is how far the vibration swings. A bigger swing pushes the air harder, and the sound is louder. Loudness is measured in decibels (dB).',
        ],
      },
      {
        heading: 'Frequency is pitch',
        body: [
          'Frequency is how many vibrations happen in one second, measured in hertz (Hz). More vibrations per second gives a higher pitch. A mosquito wing beats hundreds of times a second, so its note is high. A lion roars with far fewer, so it sounds low.',
          'Humans hear from about 20 Hz to 20,000 Hz. Dogs hear higher sounds than we can, and bats hear higher still.',
        ],
      },
    ],
    misconception: {
      heading: 'The trap',
      body: 'Loud is not the same as high. A loud low rumble and a quiet high squeak can swap places. Loudness is amplitude, and pitch is frequency.',
    },
    recap: [
      'Amplitude decides loudness.',
      'Frequency decides pitch and is measured in hertz (Hz).',
      'Humans hear about 20 Hz to 20,000 Hz.',
      'Higher frequency means higher pitch.',
    ],
  },

  'phy-human-voice': {
    summary:
      'Your voice is made by two bands of tissue in your throat. Air from your lungs makes them vibrate, and how tight they are decides your pitch.',
    sections: [
      {
        heading: 'How you make a sound',
        body: [
          'The voice box (larynx) sits at the top of your windpipe. Inside it are two vocal cords. When you breathe quietly they stay apart. To speak, they move close together, and air from your lungs pushes between them and makes them vibrate.',
        ],
      },
      {
        heading: 'Why voices have different pitches',
        body: [
          'Tight, thin cords vibrate fast and give a high note. Loose, thick cords vibrate slowly and give a low note. Adult men usually have longer, thicker cords than women and children, so their voices are lower.',
        ],
      },
    ],
    recap: [
      'The voice box holds two vocal cords.',
      'Air from the lungs makes the cords vibrate.',
      'Tight, thin cords make a higher pitch.',
      'Longer, thicker cords make a lower pitch.',
    ],
  },

  'phy-human-ear': {
    summary:
      'The ear catches the vibrations in the air and turns them into signals your brain understands. It does this in four steps, and each step has its own tiny part.',
    sections: [
      {
        heading: 'From air to eardrum',
        body: [
          'The outer ear collects sound and sends it down the ear canal. At the end is the eardrum, a thin skin that vibrates when sound reaches it.',
        ],
      },
      {
        heading: 'From eardrum to brain',
        body: [
          'Three tiny bones carry the vibration to the cochlea, a fluid-filled spiral. There it becomes a nerve signal, and the auditory nerve takes the signal to the brain.',
        ],
      },
    ],
    misconception: {
      heading: 'Care for your ears',
      body: 'Never push pins, pencils or cotton buds into your ear. The eardrum is thin and a very loud sound or a poke can tear it.',
    },
    recap: [
      'Outer ear collects sound.',
      'The eardrum vibrates.',
      'Three tiny bones pass the vibration to the cochlea.',
      'The auditory nerve sends the signal to the brain.',
    ],
  },

  'phy-noise-pollution': {
    summary:
      'Noise is unwanted sound, and too much of it is a kind of pollution. Loud noise can damage hearing, disturb sleep and make it hard to concentrate.',
    sections: [
      {
        heading: 'How loud is too loud?',
        body: [
          'Loudness is measured in decibels (dB). A whisper is about 30 dB and normal talking about 60 dB. Sound above about 85 dB, heard for a long time, can damage the tiny hair cells in the cochlea, and they do not grow back.',
        ],
      },
      {
        heading: 'Cutting noise down',
        body: [
          'You can cut noise at the source: switch off engines, lower the volume, ban loud crackers. You can block its path with thick walls, double windows and rows of trees. Or you can protect your own ears with earplugs and by keeping headphone volume down.',
        ],
      },
    ],
    recap: [
      'Noise is unwanted sound.',
      'Above about 85 dB for long periods can harm hearing.',
      'Reduce noise at the source, along its path, or at your ears.',
      'Keep headphone volume low.',
    ],
  },
  'phy-light-reflection': {
    summary:
      'Most things around you make no light of their own. You see them because light from a source bounces off them and into your eyes.',
    sections: [
      {
        heading: 'Luminous and non-luminous',
        body: [
          'The Sun, a bulb and a candle flame make their own light. We call them luminous. A book, a tree and the Moon do not, and we call them non-luminous.',
          'You see a non-luminous object only when light from a source hits it, bounces off, and enters your eye. That bouncing is called reflection.',
        ],
      },
      {
        heading: 'Why dark things look dark',
        body: ['Black cloth soaks up most of the light that falls on it, so very little bounces back to your eye. Switch off all the lights and nothing non-luminous can be seen at all.'],
      },
    ],
    recap: [
      'Luminous objects make their own light.',
      'We see other objects by the light they reflect into our eyes.',
      'Reflection means light bouncing off a surface.',
      'In total darkness we cannot see non-luminous objects.',
    ],
  },

  'phy-reflection-laws': {
    summary:
      'When light bounces off a mirror, it follows a strict rule. If you know the angle it came in at, you know the angle it leaves at.',
    sections: [
      {
        heading: 'Normal, incident ray, reflected ray',
        body: [
          'The normal is an imaginary line at 90° to the mirror, at the point where the light hits. The ray coming in is the incident ray, and the one bouncing away is the reflected ray.',
          'The angle between the incident ray and the normal is the angle of incidence (i). The angle between the reflected ray and the normal is the angle of reflection (r).',
        ],
      },
      {
        heading: 'The two laws',
        body: ['First law: the angle of incidence is equal to the angle of reflection. Second law: the incident ray, the reflected ray and the normal all lie in the same plane.'],
        formula: '∠i  =  ∠r',
        formulaNote: 'Both angles are measured from the normal, not from the mirror.',
      },
    ],
    misconception: {
      heading: 'The trap',
      body: 'Measure from the normal, not from the surface of the mirror. A beam that skims the mirror has a very large angle of incidence.',
    },
    recap: [
      'The normal is at 90° to the mirror.',
      'Angle of incidence = angle of reflection.',
      'The incident ray, reflected ray and normal lie in one plane.',
    ],
  },

  'phy-regular-diffused': {
    summary:
      'Every surface reflects light, but how smooth it is decides what you see. A smooth surface makes images. A rough one just lets you see the object.',
    sections: [
      {
        heading: 'Regular reflection',
        body: ['A smooth surface such as a mirror or still water reflects parallel rays so that they leave parallel. The rays stay organised, so you see a clear image.'],
      },
      {
        heading: 'Diffused reflection',
        body: [
          'A rough surface such as paper, wood or cloth has tiny bumps that point every which way. Each ray still obeys the law of reflection, but each bump faces differently, so the rays scatter.',
          'That is why you can read a page from any side of the room. Diffused reflection is what lets everyone see an object.',
        ],
      },
    ],
    recap: [
      'Smooth surfaces give regular reflection and clear images.',
      'Rough surfaces give diffused reflection and no image.',
      'Both kinds obey the laws of reflection.',
    ],
  },

  'phy-multiple-reflections': {
    summary:
      'Put two mirrors face to face and each one reflects the other. The result is many images, and the number depends on the angle between them.',
    sections: [
      {
        heading: 'Counting the images',
        body: ['Light bounces from one mirror to the other again and again, and each bounce makes another image. The smaller the angle between the mirrors, the more bounces fit in.'],
        formula: 'images  =  360° ÷ angle  −  1',
        formulaNote: 'For example, 90° gives 360 ÷ 90 − 1 = 3 images.',
      },
      {
        heading: 'Where we use it',
        body: ['A kaleidoscope uses mirrors at an angle to make beautiful patterns. A periscope uses two mirrors to let a submarine see above the water.'],
      },
    ],
    recap: [
      'Number of images = 360° ÷ angle − 1.',
      'Smaller angle means more images.',
      'Parallel mirrors give endless images.',
      'Kaleidoscopes and periscopes use mirrors.',
    ],
  },

  'phy-dispersion': {
    summary:
      'Sunlight looks white, but it is a mixture of seven colours. A glass prism can pull them apart, and a rainbow is the same thing done by raindrops.',
    sections: [
      {
        heading: 'Splitting white light',
        body: [
          'When light goes from air into glass it bends. Each colour bends by a slightly different amount. Red bends the least and violet bends the most, so the colours fan out into a band called a spectrum.',
          'Splitting white light into its colours is called dispersion.',
        ],
      },
      {
        heading: 'Rainbows',
        body: ['A rainbow forms when sunlight enters raindrops, disperses inside them, and comes out as a spread of colours. You see one when the Sun is behind you and the rain is in front.'],
      },
    ],
    recap: [
      'White light is a mix of seven colours: VIBGYOR.',
      'A prism splits white light by bending each colour differently.',
      'Red bends least and violet bends most.',
      'A rainbow is dispersion by raindrops.',
    ],
  },

  'phy-charges-rubbing': {
    summary:
      'Everything is made of tiny charges, usually balanced. Rubbing two materials together can move some of those charges from one to the other.',
    sections: [
      {
        heading: 'Moving electrons',
        body: ['Atoms hold positive and negative charge in equal amounts, so objects are normally neutral. Rubbing pulls loose electrons from one material onto the other. The material that gains electrons becomes negatively charged, and the one that lost them becomes positively charged.'],
      },
      {
        heading: 'Why the paper jumps',
        body: ['A charged balloon pulls small bits of neutral paper towards it and can make them jump up. That is why a rubbed balloon can stick to a wall or lift paper.'],
      },
    ],
    recap: [
      'Objects are normally neutral.',
      'Rubbing moves electrons from one object to the other.',
      'Gaining electrons means negative, losing them means positive.',
      'Charged objects can attract small neutral bits.',
    ],
  },

  'phy-lightning': {
    summary:
      'Lightning is a huge spark of electricity between a cloud and the ground. It is dangerous, but a few simple rules keep you safe.',
    sections: [
      {
        heading: 'How a storm makes lightning',
        body: ['Ice and water inside a thundercloud rub against each other and charge up. The bottom of the cloud becomes negative and the top positive, while the ground below becomes positive. When the charge difference gets big enough, a spark jumps, and that is lightning. The sudden heat makes the air boom: thunder.'],
      },
      {
        heading: 'Staying safe',
        body: [
          'Go indoors or into a closed vehicle. Stay away from tall trees, open fields, water and metal poles. Unplug electrical devices if you can.',
          'Tall buildings carry a lightning conductor, a metal rod joined to the ground by a thick wire. It gives the charge an easy path down, so the building is not damaged.',
        ],
      },
    ],
    recap: [
      'Lightning is a spark between a charged cloud and the ground.',
      'Light travels almost instantly, sound takes about 3 s per km.',
      'Stay indoors and away from tall trees and water.',
      'A lightning conductor carries the charge safely to the ground.',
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
