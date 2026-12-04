export interface Pose {
  id: string;
  name: string;
  area: string;
  hold: number; // seconds
  benefit: string;
  steps: string[];
  breath: string;
  hue: string; // tailwind bg class for the card marker
}

export const poses: Pose[] = [
  {
    id: 'neck-rolls',
    name: 'Gentle neck stretch',
    area: 'Neck and upper traps',
    hold: 30,
    benefit: 'Eases the forward-head tilt that builds up when you read or type for hours.',
    steps: [
      'Sit tall with both feet flat on the floor.',
      'Let your right ear drop toward your right shoulder. Keep the left shoulder heavy.',
      'Rest your right hand lightly on your head. Do not pull.',
      'Hold, then switch sides.',
    ],
    breath: 'Breathe slowly into the stretched side of your neck.',
    hue: 'bg-sage-300',
  },
  {
    id: 'seated-twist',
    name: 'Seated spinal twist',
    area: 'Mid and lower back',
    hold: 40,
    benefit: 'Wrings out stiffness in the spine and wakes your back up after a long sit.',
    steps: [
      'Sit near the front edge of the chair, spine long.',
      'Turn your torso to the right and hold the chair back with both hands.',
      'Keep your hips square. The twist comes from the ribs, not the knees.',
      'Come back to centre and repeat on the left.',
    ],
    breath: 'Inhale to grow tall, exhale to twist a little deeper.',
    hue: 'bg-lav-300',
  },
  {
    id: 'shoulder-rolls',
    name: 'Shoulder rolls',
    area: 'Shoulders',
    hold: 30,
    benefit: 'Releases the shrug you did not notice you were holding while stressed.',
    steps: [
      'Let your arms hang at your sides.',
      'Lift both shoulders toward your ears.',
      'Roll them back and down in a slow, large circle.',
      'After five rolls, reverse the direction.',
    ],
    breath: 'Inhale as the shoulders rise, exhale as they drop.',
    hue: 'bg-sage-200',
  },
  {
    id: 'eagle-arms',
    name: 'Eagle arms',
    area: 'Upper back and shoulder blades',
    hold: 30,
    benefit: 'Opens the space between the shoulder blades that rounds forward over a laptop.',
    steps: [
      'Stretch your arms out wide, then cross the right elbow over the left.',
      'Bend the elbows and wrap the forearms so the palms meet, if you can.',
      'Lift the elbows to shoulder height and nudge your fingertips away from your face.',
      'Unwind and switch the cross.',
    ],
    breath: 'Breathe into the wide space across your upper back.',
    hue: 'bg-lav-200',
  },
  {
    id: 'cat-cow',
    name: 'Seated cat-cow',
    area: 'Whole spine',
    hold: 45,
    benefit: 'Moves the spine through its full range, which helps when you have been still too long.',
    steps: [
      'Place your hands on your knees.',
      'Inhale, arch your back, lift your chest and look slightly up.',
      'Exhale, round your spine and tuck your chin toward your chest.',
      'Flow between the two at your own pace.',
    ],
    breath: 'One breath per movement. Slow and steady.',
    hue: 'bg-sage-400',
  },
  {
    id: 'wrist-release',
    name: 'Wrist and finger release',
    area: 'Wrists, forearms',
    hold: 30,
    benefit: 'Counters the strain of typing and writing notes for long stretches.',
    steps: [
      'Extend your right arm in front of you, palm up.',
      'With the left hand, gently draw the fingers back toward you.',
      'Turn the palm down and press the back of the hand toward you.',
      'Shake both hands out, then swap arms.',
    ],
    breath: 'Keep your breathing even and your shoulders low.',
    hue: 'bg-lav-100',
  },
  {
    id: 'chair-forward-fold',
    name: 'Chair forward fold',
    area: 'Lower back, hamstrings',
    hold: 45,
    benefit: 'Lets your head hang and your lower back lengthen. Good for a pounding exam-week brain.',
    steps: [
      'Sit with your feet hip-width apart.',
      'Hinge forward from the hips and let your arms hang toward the floor.',
      'Let your head be heavy. Soften your jaw.',
      'To come up, roll back one vertebra at a time.',
    ],
    breath: 'Long exhales, as if you were fogging a window.',
    hue: 'bg-sage-300',
  },
  {
    id: 'chest-opener',
    name: 'Chest opener',
    area: 'Chest and front shoulders',
    hold: 30,
    benefit: 'Undoes the hunch. Breathing feels easier once the chest is open.',
    steps: [
      'Sit tall and clasp your hands behind your back, or hold the chair seat.',
      'Draw the shoulder blades toward each other.',
      'Lift your chest and keep your chin level.',
      'Hold, then release slowly.',
    ],
    breath: 'Fill the front and sides of your ribs on each inhale.',
    hue: 'bg-lav-300',
  },
  {
    id: 'figure-four',
    name: 'Seated figure four',
    area: 'Hips and glutes',
    hold: 40,
    benefit: 'Sitting tightens the hips. This opens them without leaving your desk.',
    steps: [
      'Cross your right ankle over your left knee.',
      'Keep the right foot flexed to protect the knee.',
      'Sit tall, then lean forward slightly until you feel a stretch in the right hip.',
      'Switch legs.',
    ],
    breath: 'Send each exhale into the tight hip.',
    hue: 'bg-sage-200',
  },
  {
    id: 'eye-palming',
    name: 'Eye palming',
    area: 'Eyes and forehead',
    hold: 45,
    benefit: 'Gives tired eyes a full break from screens and light.',
    steps: [
      'Rub your palms together until they feel warm.',
      'Cup them over closed eyes without pressing on the eyeballs.',
      'Let your elbows rest on the desk.',
      'Stay in the darkness and let your face soften.',
    ],
    breath: 'Breathe naturally. Notice the warmth.',
    hue: 'bg-lav-200',
  },
];
