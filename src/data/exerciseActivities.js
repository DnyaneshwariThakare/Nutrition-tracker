/**
 * Centralized MET (Metabolic Equivalent of Task) Dataset for NutriSattva Exercise Tracking.
 *
 * Source:
 *  2011 & 2024 Adult Compendium of Physical Activities (Ainsworth BE et al.,
 *  Medicine & Science in Sports & Exercise).
 *
 * Notes:
 *  - Every activity is assigned to exactly one category (no duplicates across categories).
 *  - Each activity defines scientifically grounded MET values for light, moderate, and vigorous
 *    intensity levels where applicable.
 *  - Calculated calories are estimates and not exact physiological measurements.
 */

export const EXERCISE_CATEGORIES = [
  { id: 'walking-running', label: 'Walking & Running' },
  { id: 'yoga-meditation', label: 'Yoga & Meditation' },
  { id: 'gym-strength', label: 'Gym & Strength Training' },
  { id: 'sports-games', label: 'Sports & Games' },
  { id: 'cycling-outdoor', label: 'Cycling & Outdoor Activities' },
  { id: 'household', label: 'Household Activities' }
]

export const INTENSITY_LEVELS = [
  { id: 'light', label: 'Light' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'vigorous', label: 'Vigorous' }
]

export const EXERCISE_ACTIVITIES = [
  // A. Walking & Running
  {
    id: 'walking',
    name: 'Walking',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.8, moderate: 3.5, vigorous: 4.5 },
    aliases: ['walk', 'morning walk', 'evening walk', 'stroll'],
    description: 'Casual to steady outdoor or indoor walking.'
  },
  {
    id: 'brisk-walking',
    name: 'Brisk Walking',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.8, moderate: 4.3, vigorous: 5.0 },
    aliases: ['fast walk', 'power walk', 'brisk walk'],
    description: 'Purposeful brisk-pace walking for fitness.'
  },
  {
    id: 'slow-jogging',
    name: 'Slow Jogging',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 5.0, moderate: 6.0, vigorous: 7.0 },
    aliases: ['jog', 'jogging', 'light run'],
    description: 'Easy-paced recreational jogging.'
  },
  {
    id: 'running',
    name: 'Running',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 6.5, moderate: 8.0, vigorous: 10.5 },
    aliases: ['run', 'sprint', 'cardio run'],
    description: 'Continuous road or track running.'
  },
  {
    id: 'treadmill-walking',
    name: 'Treadmill Walking',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.8, moderate: 3.8, vigorous: 5.0 },
    aliases: ['treadmill walk', 'incline walk'],
    description: 'Walking on a motorized treadmill.'
  },
  {
    id: 'treadmill-running',
    name: 'Treadmill Running',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 7.0, moderate: 8.5, vigorous: 11.0 },
    aliases: ['treadmill run', 'indoor run'],
    description: 'Running on a treadmill at steady or fast pace.'
  },
  {
    id: 'hiking',
    name: 'Hiking',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 4.5, moderate: 6.0, vigorous: 7.8 },
    aliases: ['trail walk', 'hill walk', 'nature walk'],
    description: 'Cross-country or hill trail hiking.'
  },
  {
    id: 'stair-climbing',
    name: 'Stair Climbing',
    category: 'walking-running',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 4.0, moderate: 6.0, vigorous: 8.8 },
    aliases: ['stairs', 'steps', 'stepper'],
    description: 'Climbing stairs or using a stair stepper.'
  },
  {
    id: 'race-walking',
    name: 'Race Walking',
    category: 'walking-running',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.0, moderate: 6.5, vigorous: 8.0 },
    aliases: ['speed walk', 'athletic walk'],
    description: 'High-tempo athletic race walking.'
  },

  // B. Yoga & Meditation
  {
    id: 'general-yoga',
    name: 'General Yoga',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.5, moderate: 3.0, vigorous: 4.0 },
    aliases: ['yoga', 'asanas', 'morning yoga'],
    description: 'Standard yoga postures and breathing flow.'
  },
  {
    id: 'hatha-yoga',
    name: 'Hatha Yoga',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.3, moderate: 2.8, vigorous: 3.5 },
    aliases: ['hatha', 'gentle yoga'],
    description: 'Foundational posture holds and alignment.'
  },
  {
    id: 'vinyasa-yoga',
    name: 'Vinyasa Yoga',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.0, vigorous: 5.0 },
    aliases: ['vinyasa', 'flow yoga'],
    description: 'Breath-synchronized flowing yoga sequences.'
  },
  {
    id: 'power-yoga',
    name: 'Power Yoga',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 3.5, moderate: 4.5, vigorous: 5.5 },
    aliases: ['ashtanga', 'intense yoga'],
    description: 'Dynamic, strength-oriented yoga session.'
  },
  {
    id: 'surya-namaskar',
    name: 'Surya Namaskar',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 4.5, vigorous: 6.0 },
    aliases: ['sun salutation', 'suryanamaskar'],
    description: 'Traditional 12-pose Sun Salutation rounds.'
  },
  {
    id: 'pranayama',
    name: 'Pranayama',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 1.5, moderate: 2.0, vigorous: 2.5 },
    aliases: ['breathing', 'kapalbhati', 'anulom vilom'],
    description: 'Yogic breathwork and respiratory practice.'
  },
  {
    id: 'meditation',
    name: 'Meditation',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 1.0, moderate: 1.3, vigorous: 1.5 },
    aliases: ['dhyana', 'mindfulness'],
    description: 'Seated mindfulness or guided meditation.'
  },
  {
    id: 'stretching',
    name: 'Stretching',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.0, moderate: 2.5, vigorous: 3.0 },
    aliases: ['mobility', 'flexibility', 'cooldown'],
    description: 'Full-body flexibility and mobility stretching.'
  },
  {
    id: 'pilates',
    name: 'Pilates',
    category: 'yoga-meditation',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.8, moderate: 3.5, vigorous: 4.5 },
    aliases: ['mat pilates', 'core pilates'],
    description: 'Core control, posture, and mat/reformer Pilates.'
  },

  // C. Gym & Strength Training
  {
    id: 'weight-lifting',
    name: 'Weight Lifting',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.5, vigorous: 6.0 },
    aliases: ['weights', 'dumbbells', 'barbell', 'gym'],
    description: 'Free weights or gym machine resistance training.'
  },
  {
    id: 'strength-training',
    name: 'Strength Training',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.5 },
    aliases: ['resistance training', 'hypertrophy'],
    description: 'Structured muscular strength & resistance workout.'
  },
  {
    id: 'bodyweight-training',
    name: 'Bodyweight Training',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.5, vigorous: 6.5 },
    aliases: ['calisthenics', 'home workout'],
    description: 'Equipment-free calisthenics and bodyweight exercises.'
  },
  {
    id: 'push-ups',
    name: 'Push-ups',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 8.0 },
    aliases: ['pushups', 'dand'],
    description: 'Upper-body and core push-up sets.'
  },
  {
    id: 'pull-ups',
    name: 'Pull-ups',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.0, moderate: 6.0, vigorous: 8.0 },
    aliases: ['pullups', 'chin ups'],
    description: 'Bar pull-ups and chin-ups.'
  },
  {
    id: 'squats',
    name: 'Squats',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.8, moderate: 5.5, vigorous: 7.5 },
    aliases: ['baithak', 'leg workout'],
    description: 'Bodyweight or weighted squat sets.'
  },
  {
    id: 'plank',
    name: 'Plank',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.8, moderate: 3.8, vigorous: 5.0 },
    aliases: ['core hold', 'abs'],
    description: 'Isometric core plank holds.'
  },
  {
    id: 'lunges',
    name: 'Lunges',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.8 },
    aliases: ['leg lunges', 'lower body'],
    description: 'Forward, reverse, or walking lunge sets.'
  },
  {
    id: 'circuit-training',
    name: 'Circuit Training',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.5, moderate: 6.5, vigorous: 8.0 },
    aliases: ['hiit', 'interval training'],
    description: 'Multi-station resistance and cardio circuits.'
  },
  {
    id: 'crossfit',
    name: 'CrossFit',
    category: 'gym-strength',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.5, moderate: 7.5, vigorous: 9.5 },
    aliases: ['wod', 'functional fitness'],
    description: 'High-intensity functional conditioning.'
  },

  // D. Sports & Games
  {
    id: 'cricket',
    name: 'Cricket',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 4.8, vigorous: 6.5 },
    aliases: ['gully cricket', 'batting', 'bowling'],
    description: 'Cricket match or net practice.'
  },
  {
    id: 'football',
    name: 'Football',
    category: 'sports-games',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.0, moderate: 7.0, vigorous: 10.0 },
    aliases: ['soccer', 'futsal'],
    description: 'Recreational or competitive football/soccer.'
  },
  {
    id: 'basketball',
    name: 'Basketball',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.5, moderate: 6.5, vigorous: 8.0 },
    aliases: ['hoops', 'court game'],
    description: 'Half-court or full-court basketball.'
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.0, vigorous: 6.0 },
    aliases: ['beach volleyball'],
    description: 'Indoor or outdoor volleyball.'
  },
  {
    id: 'badminton',
    name: 'Badminton',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 4.0, moderate: 5.5, vigorous: 7.0 },
    aliases: ['shuttle', 'shuttlecock'],
    description: 'Singles or doubles badminton rallies.'
  },
  {
    id: 'tennis',
    name: 'Tennis',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.5, moderate: 6.0, vigorous: 8.0 },
    aliases: ['lawn tennis'],
    description: 'Singles or doubles lawn tennis.'
  },
  {
    id: 'table-tennis',
    name: 'Table Tennis',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.0, vigorous: 5.2 },
    aliases: ['ping pong', 'tt'],
    description: 'Indoor table tennis match play.'
  },
  {
    id: 'swimming',
    name: 'Swimming',
    category: 'sports-games',
    supportsDistance: true,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 4.5, moderate: 6.0, vigorous: 9.8 },
    aliases: ['swim', 'pool laps', 'freestyle'],
    description: 'Pool laps or recreational swimming.'
  },
  {
    id: 'boxing',
    name: 'Boxing',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.5, moderate: 7.8, vigorous: 10.5 },
    aliases: ['punching bag', 'sparring'],
    description: 'Heavy bag work, shadow boxing, or sparring.'
  },
  {
    id: 'martial-arts',
    name: 'Martial Arts',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.5, moderate: 7.0, vigorous: 10.3 },
    aliases: ['karate', 'taekwondo', 'judo', 'mma'],
    description: 'Karate, judo, taekwondo, or kickboxing practice.'
  },
  {
    id: 'dancing',
    name: 'Dancing',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.0, moderate: 4.8, vigorous: 6.8 },
    aliases: ['dance', 'bollywood dance', 'bhangra', 'garba'],
    description: 'Social, classical, Bollywood, or aerobic dance.'
  },
  {
    id: 'zumba',
    name: 'Zumba',
    category: 'sports-games',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 4.5, moderate: 6.0, vigorous: 7.5 },
    aliases: ['dance fitness', 'aerobics'],
    description: 'High-energy dance fitness workout.'
  },

  // E. Cycling & Outdoor Activities (Hiking & Swimming kept unique in A & D)
  {
    id: 'cycling',
    name: 'Cycling',
    category: 'cycling-outdoor',
    supportsDistance: true,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 4.0, moderate: 6.8, vigorous: 10.0 },
    aliases: ['bicycle', 'biking', 'stationary bike'],
    description: 'Road, neighborhood, or stationary cycling.'
  },
  {
    id: 'mountain-biking',
    name: 'Mountain Biking',
    category: 'cycling-outdoor',
    supportsDistance: true,
    supportsSteps: false,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.5, moderate: 7.5, vigorous: 9.5 },
    aliases: ['mtb', 'trail biking'],
    description: 'Off-road and hill cycling.'
  },
  {
    id: 'skipping-rope',
    name: 'Skipping Rope',
    category: 'cycling-outdoor',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 6.5, moderate: 8.8, vigorous: 11.8 },
    aliases: ['jump rope', 'skipping'],
    description: 'Jump rope cardio intervals or steady skipping.'
  },
  {
    id: 'trekking',
    name: 'Trekking',
    category: 'cycling-outdoor',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'vigorous',
    metByIntensity: { light: 5.0, moderate: 6.5, vigorous: 8.5 },
    aliases: ['fort trek', 'mountain trek', 'backpacking'],
    description: 'Steep hill or mountain trekking with pack.'
  },
  {
    id: 'outdoor-games',
    name: 'Outdoor Games',
    category: 'cycling-outdoor',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 3.5, moderate: 5.0, vigorous: 6.5 },
    aliases: ['kho kho', 'kabaddi', 'frisbee', 'park play'],
    description: 'Active outdoor group games (kho-kho, frisbee, catch).'
  },

  // F. Household Activities
  {
    id: 'sweeping',
    name: 'Sweeping',
    category: 'household',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.3, moderate: 3.3, vigorous: 3.8 },
    aliases: ['jhadu', 'brooming'],
    description: 'Sweeping floors around the house.'
  },
  {
    id: 'mopping',
    name: 'Mopping',
    category: 'household',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.5, moderate: 3.5, vigorous: 4.5 },
    aliases: ['pocha', 'floor mopping'],
    description: 'Mopping or scrubbing floors.'
  },
  {
    id: 'house-cleaning',
    name: 'House Cleaning',
    category: 'household',
    supportsDistance: false,
    supportsSteps: true,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.5, moderate: 3.3, vigorous: 4.3 },
    aliases: ['cleaning', 'dusting', 'tidying'],
    description: 'General home cleaning, dusting, and organizing.'
  },
  {
    id: 'gardening',
    name: 'Gardening',
    category: 'household',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'moderate',
    metByIntensity: { light: 2.5, moderate: 3.8, vigorous: 5.0 },
    aliases: ['planting', 'yard work', 'watering'],
    description: 'Planting, weeding, digging, or tending plants.'
  },
  {
    id: 'washing-clothes',
    name: 'Washing Clothes',
    category: 'household',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.0, moderate: 2.8, vigorous: 4.0 },
    aliases: ['laundry', 'hand wash', 'hanging clothes'],
    description: 'Hand-washing, wringing, or hanging laundry.'
  },
  {
    id: 'cooking',
    name: 'Cooking',
    category: 'household',
    supportsDistance: false,
    supportsSteps: false,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.0, moderate: 2.5, vigorous: 3.3 },
    aliases: ['meal prep', 'kitchen', 'roti making'],
    description: 'Standing meal preparation and kitchen cooking.'
  },
  {
    id: 'walking-the-dog',
    name: 'Walking the Dog',
    category: 'household',
    supportsDistance: true,
    supportsSteps: true,
    defaultIntensity: 'light',
    metByIntensity: { light: 2.5, moderate: 3.0, vigorous: 4.0 },
    aliases: ['dog walk', 'pet walk'],
    description: 'Walking outdoors with a pet dog.'
  }
]
