/**
 * CMU Motion Capture Database - Curated catalog with text search
 */

const MOTION_CATALOG = [
  // === LOCOMOTION ===
  {
    id: 'walk_normal', name: 'Normal Walk', category: 'locomotion',
    tags: ['walk', 'walking', 'stroll', 'move', 'forward', 'casual', 'normal'],
    description: 'A person walking forward at a normal pace',
    duration: 2.0, fps: 120
  },
  {
    id: 'walk_slow', name: 'Slow Walk', category: 'locomotion',
    tags: ['walk', 'slow', 'creep', 'careful', 'cautious', 'sneak', 'tiptoeing'],
    description: 'A person walking slowly and carefully',
    duration: 3.0, fps: 120
  },
  {
    id: 'walk_fast', name: 'Fast Walk', category: 'locomotion',
    tags: ['walk', 'fast', 'hurry', 'rush', 'quick', 'brisk', 'power walk'],
    description: 'A person walking quickly with urgency',
    duration: 1.5, fps: 120
  },
  {
    id: 'run_normal', name: 'Normal Run', category: 'locomotion',
    tags: ['run', 'running', 'jog', 'jogging', 'sprint', 'fast', 'dash'],
    description: 'A person running at a moderate pace',
    duration: 1.5, fps: 120
  },
  {
    id: 'run_sprint', name: 'Sprint', category: 'locomotion',
    tags: ['sprint', 'run', 'fast', 'dash', 'bolt', 'race', 'speed'],
    description: 'A person sprinting at full speed',
    duration: 1.2, fps: 120
  },
  {
    id: 'walk_backward', name: 'Walk Backward', category: 'locomotion',
    tags: ['walk', 'backward', 'back', 'retreat', 'reverse'],
    description: 'A person walking backward',
    duration: 2.0, fps: 120
  },
  {
    id: 'strafe_left', name: 'Strafe Left', category: 'locomotion',
    tags: ['strafe', 'sidestep', 'left', 'lateral', 'dodge'],
    description: 'A person sidestepping to the left',
    duration: 1.5, fps: 120
  },
  {
    id: 'strafe_right', name: 'Strafe Right', category: 'locomotion',
    tags: ['strafe', 'sidestep', 'right', 'lateral', 'dodge'],
    description: 'A person sidestepping to the right',
    duration: 1.5, fps: 120
  },

  // === JUMPING ===
  {
    id: 'jump_up', name: 'Jump Up', category: 'jumping',
    tags: ['jump', 'jumping', 'hop', 'leap', 'spring', 'bounce', 'up', 'vertical'],
    description: 'A person jumping straight up in place',
    duration: 1.0, fps: 120
  },
  {
    id: 'jump_forward', name: 'Jump Forward', category: 'jumping',
    tags: ['jump', 'leap', 'forward', 'long jump', 'vault', 'over', 'across'],
    description: 'A person jumping forward over an obstacle',
    duration: 1.2, fps: 120
  },
  {
    id: 'jump_side', name: 'Side Jump', category: 'jumping',
    tags: ['jump', 'side', 'lateral', 'dodge', 'evade'],
    description: 'A person jumping sideways to dodge',
    duration: 0.8, fps: 120
  },
  {
    id: 'jump_land', name: 'Jump and Land', category: 'jumping',
    tags: ['jump', 'land', 'landing', 'drop', 'fall', 'crouch'],
    description: 'A person jumping and landing with a crouched impact',
    duration: 1.5, fps: 120
  },

  // === COMBAT / MARTIAL ARTS ===
  {
    id: 'punch_jab', name: 'Jab Punch', category: 'combat',
    tags: ['punch', 'jab', 'hit', 'strike', 'attack', 'fist', 'boxing', 'fight'],
    description: 'A quick jab punch with the lead hand',
    duration: 0.6, fps: 120
  },
  {
    id: 'punch_cross', name: 'Cross Punch', category: 'combat',
    tags: ['punch', 'cross', 'hit', 'strike', 'power', 'boxing', 'fight'],
    description: 'A powerful cross punch with the rear hand',
    duration: 0.8, fps: 120
  },
  {
    id: 'punch_uppercut', name: 'Uppercut', category: 'combat',
    tags: ['uppercut', 'punch', 'hit', 'fight', 'boxing', 'knockout'],
    description: 'An upward punch aimed at the chin',
    duration: 0.8, fps: 120
  },
  {
    id: 'kick_front', name: 'Front Kick', category: 'combat',
    tags: ['kick', 'front', 'push', 'martial arts', 'fight', 'karate', 'taekwondo'],
    description: 'A front push kick extending forward',
    duration: 1.0, fps: 120
  },
  {
    id: 'kick_roundhouse', name: 'Roundhouse Kick', category: 'combat',
    tags: ['kick', 'roundhouse', 'spin', 'martial arts', 'fight', 'karate', 'ninja'],
    description: 'A powerful roundhouse kick rotating through the hips',
    duration: 1.2, fps: 120
  },
  {
    id: 'kick_side', name: 'Side Kick', category: 'combat',
    tags: ['kick', 'side', 'martial arts', 'fight', 'karate', 'defense'],
    description: 'A lateral side kick for defense',
    duration: 1.0, fps: 120
  },
  {
    id: 'block_high', name: 'High Block', category: 'combat',
    tags: ['block', 'defend', 'guard', 'high', 'martial arts', 'fight'],
    description: 'A high defensive block protecting the head',
    duration: 0.5, fps: 120
  },
  {
    id: 'combo_punch_kick', name: 'Punch-Kick Combo', category: 'combat',
    tags: ['combo', 'punch', 'kick', 'fight', 'attack', 'martial arts', 'chain'],
    description: 'A combination of punches followed by a kick',
    duration: 2.0, fps: 120
  },

  // === ACROBATICS ===
  {
    id: 'roll_forward', name: 'Forward Roll', category: 'acrobatics',
    tags: ['roll', 'rolling', 'somersault', 'tumble', 'forward', 'dodge', 'ninja', 'parkour'],
    description: 'A forward roll on the ground',
    duration: 1.2, fps: 120
  },
  {
    id: 'roll_backward', name: 'Backward Roll', category: 'acrobatics',
    tags: ['roll', 'backward', 'tumble', 'retreat', 'dodge'],
    description: 'A backward roll on the ground',
    duration: 1.2, fps: 120
  },
  {
    id: 'cartwheel', name: 'Cartwheel', category: 'acrobatics',
    tags: ['cartwheel', 'flip', 'acrobatic', 'gymnastic', 'spin', 'lateral'],
    description: 'A lateral cartwheel',
    duration: 1.5, fps: 120
  },
  {
    id: 'backflip', name: 'Backflip', category: 'acrobatics',
    tags: ['backflip', 'flip', 'acrobatic', 'gymnastic', 'impressive', 'airborne'],
    description: 'A backward somersault in the air',
    duration: 1.5, fps: 120
  },
  {
    id: 'handstand', name: 'Handstand', category: 'acrobatics',
    tags: ['handstand', 'balance', 'inverted', 'gymnastic', 'strength'],
    description: 'Balancing upside down on hands',
    duration: 3.0, fps: 120
  },

  // === DANCE ===
  {
    id: 'dance_hip_hop', name: 'Hip Hop Dance', category: 'dance',
    tags: ['dance', 'hip hop', 'groove', 'urban', 'street', 'funky', 'breakdance'],
    description: 'A hip hop dance with rhythmic movements',
    duration: 4.0, fps: 120
  },
  {
    id: 'dance_spin', name: 'Dance Spin', category: 'dance',
    tags: ['dance', 'spin', 'twirl', 'pirouette', 'rotate', 'ballet'],
    description: 'A spinning dance move',
    duration: 1.5, fps: 120
  },
  {
    id: 'dance_wave', name: 'Body Wave', category: 'dance',
    tags: ['dance', 'wave', 'body', 'fluid', 'smooth', 'pop'],
    description: 'A fluid body wave dance motion',
    duration: 2.0, fps: 120
  },
  {
    id: 'dance_moonwalk', name: 'Moonwalk', category: 'dance',
    tags: ['moonwalk', 'dance', 'slide', 'backward', 'michael jackson', 'smooth'],
    description: 'The iconic moonwalk slide backward',
    duration: 2.5, fps: 120
  },

  // === GESTURES ===
  {
    id: 'wave_hand', name: 'Wave Hand', category: 'gesture',
    tags: ['wave', 'greet', 'hello', 'goodbye', 'hand', 'friendly', 'gesture'],
    description: 'A friendly hand wave greeting',
    duration: 1.5, fps: 120
  },
  {
    id: 'point', name: 'Point Forward', category: 'gesture',
    tags: ['point', 'gesture', 'direct', 'show', 'indicate', 'finger'],
    description: 'Pointing forward with one hand',
    duration: 1.0, fps: 120
  },
  {
    id: 'thumbs_up', name: 'Thumbs Up', category: 'gesture',
    tags: ['thumbs up', 'approve', 'good', 'agree', 'gesture', 'positive'],
    description: 'Giving a thumbs up gesture',
    duration: 1.0, fps: 120
  },
  {
    id: 'clap', name: 'Clap Hands', category: 'gesture',
    tags: ['clap', 'applaud', 'hands', 'celebrate', 'gesture'],
    description: 'Clapping hands together repeatedly',
    duration: 2.0, fps: 120
  },
  {
    id: 'salute', name: 'Military Salute', category: 'gesture',
    tags: ['salute', 'military', 'respect', 'honor', 'gesture', 'formal'],
    description: 'A crisp military salute',
    duration: 1.5, fps: 120
  },
  {
    id: 'bow', name: 'Bow', category: 'gesture',
    tags: ['bow', 'respect', 'greeting', 'formal', 'japanese', 'martial arts'],
    description: 'A respectful bow from the waist',
    duration: 2.0, fps: 120
  },

  // === IDLE / STANCE ===
  {
    id: 'idle_stand', name: 'Idle Stand', category: 'idle',
    tags: ['idle', 'stand', 'still', 'wait', 'neutral', 'rest', 'default', 'pose'],
    description: 'Standing still in a neutral idle pose with subtle breathing',
    duration: 3.0, fps: 120
  },
  {
    id: 'idle_look_around', name: 'Look Around', category: 'idle',
    tags: ['idle', 'look', 'around', 'scan', 'search', 'curious', 'alert'],
    description: 'Looking around while standing in place',
    duration: 3.0, fps: 120
  },
  {
    id: 'fighting_stance', name: 'Fighting Stance', category: 'idle',
    tags: ['stance', 'fight', 'ready', 'guard', 'martial arts', 'boxing', 'combat'],
    description: 'A combat-ready fighting stance',
    duration: 2.0, fps: 120
  },

  // === GROUND MOVEMENTS ===
  {
    id: 'crouch', name: 'Crouch Down', category: 'ground',
    tags: ['crouch', 'duck', 'squat', 'low', 'hide', 'stealth', 'sneak'],
    description: 'Crouching down low to the ground',
    duration: 1.0, fps: 120
  },
  {
    id: 'crawl', name: 'Crawl', category: 'ground',
    tags: ['crawl', 'crawling', 'low', 'belly', 'sneak', 'stealth', 'military'],
    description: 'Crawling on hands and knees',
    duration: 3.0, fps: 120
  },
  {
    id: 'get_up', name: 'Get Up from Ground', category: 'ground',
    tags: ['get up', 'stand', 'rise', 'recover', 'ground'],
    description: 'Getting up from lying on the ground',
    duration: 1.5, fps: 120
  },
  {
    id: 'fall_down', name: 'Fall Down', category: 'ground',
    tags: ['fall', 'collapse', 'drop', 'trip', 'stumble', 'defeated', 'die', 'death'],
    description: 'Falling down to the ground',
    duration: 1.0, fps: 120
  },

  // === SITTING / RESTING ===
  {
    id: 'sit_down', name: 'Sit Down', category: 'sitting',
    tags: ['sit', 'sitting', 'chair', 'seat', 'rest', 'down'],
    description: 'Sitting down on a chair or surface',
    duration: 2.0, fps: 120
  },
  {
    id: 'sit_cross_legged', name: 'Sit Cross-Legged', category: 'sitting',
    tags: ['sit', 'cross', 'legs', 'meditate', 'floor', 'zen', 'yoga'],
    description: 'Sitting cross-legged on the floor',
    duration: 2.5, fps: 120
  },

  // === SPORTS ===
  {
    id: 'throw_ball', name: 'Throw Ball', category: 'sports',
    tags: ['throw', 'ball', 'pitch', 'toss', 'sports', 'baseball'],
    description: 'Throwing a ball overhand',
    duration: 1.5, fps: 120
  },
  {
    id: 'catch_ball', name: 'Catch Ball', category: 'sports',
    tags: ['catch', 'ball', 'grab', 'receive', 'sports'],
    description: 'Catching a ball with both hands',
    duration: 1.0, fps: 120
  },
  {
    id: 'swing_bat', name: 'Swing Bat', category: 'sports',
    tags: ['swing', 'bat', 'hit', 'baseball', 'sports', 'slash', 'sword'],
    description: 'Swinging a bat or club',
    duration: 1.2, fps: 120
  },
  {
    id: 'dribble', name: 'Dribble Ball', category: 'sports',
    tags: ['dribble', 'basketball', 'bounce', 'ball', 'sports'],
    description: 'Dribbling a basketball',
    duration: 2.0, fps: 120
  },
  {
    id: 'soccer_kick', name: 'Soccer Kick', category: 'sports',
    tags: ['soccer', 'kick', 'football', 'ball', 'sports', 'shoot', 'goal'],
    description: 'Kicking a soccer ball',
    duration: 1.2, fps: 120
  },

  // === EMOTIONS / REACTIONS ===
  {
    id: 'cheer', name: 'Cheer / Celebrate', category: 'emotion',
    tags: ['cheer', 'celebrate', 'happy', 'victory', 'win', 'joy', 'excited', 'fist pump'],
    description: 'Celebrating with arms raised in victory',
    duration: 2.0, fps: 120
  },
  {
    id: 'shrug', name: 'Shrug', category: 'emotion',
    tags: ['shrug', 'confused', 'uncertain', 'dunno', 'whatever', 'gesture'],
    description: 'Shrugging shoulders in confusion',
    duration: 1.5, fps: 120
  },
  {
    id: 'scared', name: 'Scared Reaction', category: 'emotion',
    tags: ['scared', 'fear', 'frightened', 'startled', 'shock', 'react'],
    description: 'A startled or scared reaction',
    duration: 1.5, fps: 120
  },
  {
    id: 'angry_stomp', name: 'Angry Stomp', category: 'emotion',
    tags: ['angry', 'stomp', 'mad', 'furious', 'rage', 'frustration'],
    description: 'Stomping feet in anger',
    duration: 1.5, fps: 120
  },
  {
    id: 'cry', name: 'Crying', category: 'emotion',
    tags: ['cry', 'crying', 'sad', 'weep', 'tears', 'upset', 'emotion'],
    description: 'A crying or sobbing animation',
    duration: 3.0, fps: 120
  },
  {
    id: 'laugh', name: 'Laughing', category: 'emotion',
    tags: ['laugh', 'laughing', 'funny', 'humor', 'joy', 'happy', 'amused'],
    description: 'A hearty laughing animation',
    duration: 2.5, fps: 120
  },

  // === NINJA / STEALTH ===
  {
    id: 'ninja_run', name: 'Ninja Run', category: 'stealth',
    tags: ['ninja', 'run', 'naruto', 'stealth', 'fast', 'arms back', 'anime'],
    description: 'A ninja-style run with arms back',
    duration: 1.5, fps: 120
  },
  {
    id: 'ninja_flip', name: 'Ninja Flip', category: 'stealth',
    tags: ['ninja', 'flip', 'acrobatic', 'backflip', 'agile', 'stealth'],
    description: 'A ninja-style acrobatic flip',
    duration: 1.5, fps: 120
  },
  {
    id: 'wall_jump', name: 'Wall Jump', category: 'stealth',
    tags: ['wall', 'jump', 'parkour', 'ninja', 'bounce', 'climb'],
    description: 'Jumping off a wall parkour-style',
    duration: 1.5, fps: 120
  },

  // === INTERACTIONS ===
  {
    id: 'pick_up', name: 'Pick Up Object', category: 'interaction',
    tags: ['pick up', 'grab', 'lift', 'take', 'object', 'item', 'reach'],
    description: 'Bending down to pick up an object from the ground',
    duration: 1.5, fps: 120
  },
  {
    id: 'push', name: 'Push Object', category: 'interaction',
    tags: ['push', 'shove', 'move', 'force', 'heavy'],
    description: 'Pushing a heavy object forward',
    duration: 2.0, fps: 120
  },
  {
    id: 'pull', name: 'Pull Object', category: 'interaction',
    tags: ['pull', 'drag', 'tug', 'yank', 'rope'],
    description: 'Pulling an object toward oneself',
    duration: 2.0, fps: 120
  },
  {
    id: 'open_door', name: 'Open Door', category: 'interaction',
    tags: ['open', 'door', 'enter', 'pull', 'handle'],
    description: 'Opening a door by the handle',
    duration: 1.5, fps: 120
  },
  {
    id: 'climb_ladder', name: 'Climb Ladder', category: 'interaction',
    tags: ['climb', 'ladder', 'up', 'ascend', 'vertical'],
    description: 'Climbing up a ladder',
    duration: 3.0, fps: 120
  },

  // === WEAPON / PROP ===
  {
    id: 'sword_slash', name: 'Sword Slash', category: 'weapon',
    tags: ['sword', 'slash', 'swing', 'cut', 'blade', 'attack', 'samurai', 'knight'],
    description: 'A horizontal sword slash attack',
    duration: 1.0, fps: 120
  },
  {
    id: 'sword_thrust', name: 'Sword Thrust', category: 'weapon',
    tags: ['sword', 'thrust', 'stab', 'lunge', 'blade', 'attack', 'fencing'],
    description: 'A forward thrusting sword attack',
    duration: 0.8, fps: 120
  },
  {
    id: 'bow_draw', name: 'Draw Bow', category: 'weapon',
    tags: ['bow', 'arrow', 'draw', 'aim', 'archery', 'shoot', 'ranger'],
    description: 'Drawing and releasing a bow and arrow',
    duration: 2.0, fps: 120
  },
  {
    id: 'gun_shoot', name: 'Shoot Gun', category: 'weapon',
    tags: ['gun', 'shoot', 'fire', 'pistol', 'aim', 'weapon', 'recoil'],
    description: 'Aiming and firing a gun',
    duration: 1.0, fps: 120
  },
  {
    id: 'shield_block', name: 'Shield Block', category: 'weapon',
    tags: ['shield', 'block', 'defend', 'guard', 'protect', 'knight'],
    description: 'Blocking an attack with a shield',
    duration: 1.0, fps: 120
  },

  // === DEATH / KNOCKOUT ===
  {
    id: 'death_dramatic', name: 'Dramatic Death', category: 'death',
    tags: ['death', 'die', 'dramatic', 'collapse', 'fall', 'knockout', 'defeated'],
    description: 'A dramatic death fall backward',
    duration: 2.0, fps: 120
  },
  {
    id: 'knocked_out', name: 'Knocked Out', category: 'death',
    tags: ['knockout', 'ko', 'unconscious', 'faint', 'fall', 'hit'],
    description: 'Getting knocked out and collapsing',
    duration: 1.5, fps: 120
  },

  // === MISC ===
  {
    id: 'climb_wall', name: 'Climb Wall', category: 'misc',
    tags: ['climb', 'wall', 'parkour', 'scale', 'ascend', 'urban'],
    description: 'Climbing up a wall surface',
    duration: 3.0, fps: 120
  },
  {
    id: 'swim', name: 'Swimming', category: 'misc',
    tags: ['swim', 'swimming', 'water', 'stroke', 'crawl', 'freestyle'],
    description: 'Swimming freestyle strokes',
    duration: 3.0, fps: 120
  },
  {
    id: 'flying', name: 'Flying Pose', category: 'misc',
    tags: ['fly', 'flying', 'superhero', 'soar', 'airborne', 'hover'],
    description: 'A flying superhero pose',
    duration: 2.0, fps: 120
  },
  {
    id: 'typing', name: 'Typing', category: 'misc',
    tags: ['type', 'typing', 'computer', 'keyboard', 'work', 'office'],
    description: 'Typing on a keyboard',
    duration: 3.0, fps: 120
  },
  {
    id: 'drink', name: 'Drinking', category: 'misc',
    tags: ['drink', 'drinking', 'sip', 'cup', 'beverage', 'thirsty'],
    description: 'Drinking from a cup or bottle',
    duration: 2.0, fps: 120
  },
  {
    id: 'wave_dance', name: 'Wave Dance', category: 'dance',
    tags: ['wave', 'dance', 'robot', 'pop', 'lock', 'smooth', 'arms'],
    description: 'A smooth wave dance with arms',
    duration: 3.0, fps: 120
  },
];

// Stop words to filter out
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'to', 'of', 'in',
  'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'between', 'out',
  'off', 'over', 'under', 'again', 'further', 'once', 'here', 'there',
  'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
  'more', 'most', 'other', 'some', 'such', 'no', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'because', 'but', 'or',
  'if', 'while', 'it', 'its', 'they', 'them', 'their', 'he', 'him',
  'his', 'she', 'her', 'we', 'us', 'our', 'my', 'me', 'i', 'you',
  'your', 'this', 'that', 'these', 'those', 'person', 'character'
]);

// Common synonyms / stem mappings
const SYNONYMS = {
  'walking': 'walk', 'walks': 'walk', 'walked': 'walk',
  'running': 'run', 'runs': 'run', 'ran': 'run',
  'jumping': 'jump', 'jumps': 'jump', 'jumped': 'jump', 'leaping': 'jump', 'leaps': 'jump',
  'kicking': 'kick', 'kicks': 'kick', 'kicked': 'kick',
  'punching': 'punch', 'punches': 'punch', 'punched': 'punch',
  'rolling': 'roll', 'rolls': 'roll', 'rolled': 'roll',
  'falling': 'fall', 'falls': 'fall', 'fell': 'fall',
  'dancing': 'dance', 'dances': 'dance', 'danced': 'dance',
  'fighting': 'fight', 'fights': 'fight', 'fought': 'fight',
  'attacking': 'attack', 'attacks': 'attack', 'attacked': 'attack',
  'blocking': 'block', 'blocks': 'block', 'blocked': 'block',
  'climbing': 'climb', 'climbs': 'climb', 'climbed': 'climb',
  'crawling': 'crawl', 'crawls': 'crawl',
  'crouching': 'crouch', 'crouches': 'crouch',
  'sitting': 'sit', 'sits': 'sit', 'sat': 'sit',
  'standing': 'stand', 'stands': 'stand', 'stood': 'stand',
  'throwing': 'throw', 'throws': 'throw', 'threw': 'throw',
  'catching': 'catch', 'catches': 'catch', 'caught': 'catch',
  'swimming': 'swim', 'swims': 'swim',
  'dying': 'die', 'dies': 'die', 'died': 'die', 'dead': 'death',
  'waving': 'wave', 'waves': 'wave', 'waved': 'wave',
  'slashing': 'slash', 'slashes': 'slash',
  'spinning': 'spin', 'spins': 'spin', 'spun': 'spin',
  'flipping': 'flip', 'flips': 'flip', 'flipped': 'flip',
  'dodging': 'dodge', 'dodges': 'dodge', 'dodged': 'dodge',
  'sneaking': 'sneak', 'sneaks': 'sneak',
  'shooting': 'shoot', 'shoots': 'shoot', 'shot': 'shoot',
  'celebrating': 'celebrate', 'celebrates': 'celebrate',
  'laughing': 'laugh', 'laughs': 'laugh',
  'crying': 'cry', 'cries': 'cry', 'cried': 'cry',
};

/**
 * Tokenize and normalize a text string
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP_WORDS.has(w))
    .map(w => SYNONYMS[w] || w);
}

/**
 * Split compound prompts into segments
 * "walking then jumping and rolling" → ["walking", "jumping", "rolling"]
 */
function splitPrompt(text) {
  const separators = /\b(?:then|and then|followed by|next|after that|afterwards|before|,)\b/gi;
  const segments = text.split(separators).map(s => s.trim()).filter(s => s.length > 0);
  return segments.length > 0 ? segments : [text];
}

/**
 * Score a motion against a set of query tokens
 */
function scoreMotion(motion, queryTokens) {
  let score = 0;
  const allMotionText = [
    ...motion.tags,
    ...motion.description.toLowerCase().split(/\s+/),
    ...motion.name.toLowerCase().split(/\s+/),
    motion.category
  ].map(w => SYNONYMS[w] || w);

  for (const token of queryTokens) {
    // Exact tag match (highest weight)
    if (motion.tags.includes(token)) {
      score += 10;
    }
    // Category match
    if (motion.category === token) {
      score += 5;
    }
    // Name contains token
    if (motion.name.toLowerCase().includes(token)) {
      score += 7;
    }
    // Description contains token
    if (motion.description.toLowerCase().includes(token)) {
      score += 3;
    }
    // Partial match in any text
    for (const word of allMotionText) {
      if (word.includes(token) || token.includes(word)) {
        score += 1;
      }
    }
  }

  return score;
}

/**
 * Search for motions matching a text query
 * Returns an array of { motion, score } sorted by relevance
 */
export function searchMotions(query, maxResults = 5) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const scored = MOTION_CATALOG
    .map(motion => ({ motion, score: scoreMotion(motion, tokens) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, maxResults);
}

/**
 * Search for a compound prompt - splits and searches each segment
 * Returns an array of arrays, one per segment
 */
export function searchCompoundPrompt(prompt) {
  const segments = splitPrompt(prompt);
  return segments.map(segment => ({
    query: segment,
    results: searchMotions(segment, 3)
  }));
}

/**
 * Get all available categories
 */
export function getCategories() {
  const cats = new Set(MOTION_CATALOG.map(m => m.category));
  return [...cats];
}

/**
 * Get motions by category
 */
export function getMotionsByCategory(category) {
  return MOTION_CATALOG.filter(m => m.category === category);
}

/**
 * Get a specific motion by ID
 */
export function getMotionById(id) {
  return MOTION_CATALOG.find(m => m.id === id);
}

/**
 * Get all motions
 */
export function getAllMotions() {
  return [...MOTION_CATALOG];
}

export default {
  searchMotions,
  searchCompoundPrompt,
  getCategories,
  getMotionsByCategory,
  getMotionById,
  getAllMotions,
};
