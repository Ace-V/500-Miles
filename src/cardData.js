/**
 * cardData.js — 19-card data array
 * 
 * Categories: moments, love-notes, music, places
 * Types: photo, text, audio, video, memory
 * Colors: lilac, teal, pink, blue (border glow)
 * 
 * ⚠️ PLACEHOLDER DATA — confirm with user before final build
 */

export const CARDS = [
  {
    id: 0,
    type: 'photo',
    category: 'moments',
    title: 'The First <em>Hello</em>',
    subtitle: 'WHERE IT ALL BEGAN',
    description: 'Some moments rewrite everything that came before them. This was ours.',
    color: 'lilac',
    media: null
  },
  {
    id: 1,
    type: 'text',
    category: 'love-notes',
    title: 'A Letter <em>Unsent</em>',
    subtitle: 'LOVE NOTE #1',
    description: 'I started writing this a hundred times. Every version felt too small for what I wanted to say. So here it is — imperfect, overflowing, and entirely yours.',
    color: 'pink',
    media: null
  },
  {
    id: 2,
    type: 'audio',
    category: 'music',
    title: 'Our <em>Song</em>',
    subtitle: 'PRESS PLAY',
    description: 'Every melody holds a memory. This one holds a thousand.',
    color: 'teal',
    media: null
  },
  {
    id: 3,
    type: 'photo',
    category: 'places',
    title: 'That Café on <em>the Corner</em>',
    subtitle: 'OUR FAVORITE SPOT',
    description: 'Two coffees, one shared silence, and the whole world outside the window.',
    color: 'blue',
    media: null
  },
  {
    id: 4,
    type: 'text',
    category: 'love-notes',
    title: 'Things I <em>Never</em> Said',
    subtitle: 'LOVE NOTE #2',
    description: 'You make ordinary days feel like they matter. You make me feel like I matter.',
    color: 'pink',
    media: null
  },
  {
    id: 5,
    type: 'photo',
    category: 'moments',
    title: 'Golden <em>Hour</em>',
    subtitle: 'SUMMER 2024',
    description: 'The sun was setting, you were laughing, and I thought — this is it. This is everything.',
    color: 'lilac',
    media: null
  },
  {
    id: 6,
    type: 'audio',
    category: 'music',
    title: 'Late Night <em>Playlist</em>',
    subtitle: '2:00 AM VIBES',
    description: 'The songs that played when the world was quiet and it was just us.',
    color: 'teal',
    media: null
  },
  {
    id: 7,
    type: 'video',
    category: 'moments',
    title: 'Dancing in <em>the Kitchen</em>',
    subtitle: 'UNSCRIPTED',
    description: 'No music needed. Just us, the terrible singing, and a burnt dinner.',
    color: 'lilac',
    media: null
  },
  {
    id: 8,
    type: 'text',
    category: 'love-notes',
    title: 'Why <em>You</em>',
    subtitle: 'LOVE NOTE #3',
    description: 'Because you see the parts of me I try to hide, and you stay anyway. Because your laugh is my favorite sound in any language.',
    color: 'pink',
    media: null
  },
  {
    id: 9,
    type: 'photo',
    category: 'places',
    title: 'Under the <em>Stars</em>',
    subtitle: 'THAT ROOFTOP NIGHT',
    description: 'We counted constellations and made up names for the ones we couldn\'t find.',
    color: 'blue',
    media: null
  },
  {
    id: 10,
    type: 'memory',
    category: 'moments',
    title: 'The Rainy <em>Day</em>',
    subtitle: 'NOVEMBER 12',
    description: 'We forgot the umbrella. We didn\'t care. We ran and the whole street watched and we didn\'t care about that either.',
    color: 'lilac',
    media: null
  },
  {
    id: 11,
    type: 'audio',
    category: 'music',
    title: 'Your <em>Voice</em>',
    subtitle: 'A RECORDING',
    description: 'Sometimes I replay it just to feel you close when you\'re far away.',
    color: 'teal',
    media: null
  },
  {
    id: 12,
    type: 'text',
    category: 'love-notes',
    title: 'Promise <em>Me</em>',
    subtitle: 'LOVE NOTE #4',
    description: 'Promise me we\'ll keep choosing each other — on the easy days, the hard days, and every messy beautiful day in between.',
    color: 'pink',
    media: null
  },
  {
    id: 13,
    type: 'photo',
    category: 'places',
    title: 'The Bridge at <em>Midnight</em>',
    subtitle: 'CITY LIGHTS',
    description: 'The city sprawled out beneath us like a love letter written in neon.',
    color: 'blue',
    media: null
  },
  {
    id: 14,
    type: 'memory',
    category: 'moments',
    title: 'First <em>Road Trip</em>',
    subtitle: 'WINDOWS DOWN',
    description: 'Wrong turns, gas station snacks, your feet on the dashboard, and the most perfect imperfect adventure.',
    color: 'lilac',
    media: null
  },
  {
    id: 15,
    type: 'audio',
    category: 'music',
    title: 'Morning <em>Melody</em>',
    subtitle: 'WAKE UP SONG',
    description: 'The first thing I want you to hear when you open your eyes.',
    color: 'teal',
    media: null
  },
  {
    id: 16,
    type: 'text',
    category: 'love-notes',
    title: 'In Every <em>Universe</em>',
    subtitle: 'LOVE NOTE #5',
    description: 'If there are infinite timelines, I like to think we find each other in every single one.',
    color: 'pink',
    media: null
  },
  {
    id: 17,
    type: 'photo',
    category: 'places',
    title: 'Home Is <em>You</em>',
    subtitle: 'WHEREVER WE ARE',
    description: 'Four walls don\'t make a home. You do.',
    color: 'blue',
    media: null
  },
  {
    id: 18,
    type: 'memory',
    category: 'moments',
    title: 'To Be <em>Continued</em>',
    subtitle: 'THE BEST IS AHEAD',
    description: 'This isn\'t the end of our story. It\'s barely the beginning.',
    color: 'lilac',
    media: null
  }
];

/** Map color names to hex values for CSS borders */
export const COLOR_HEX = {
  lilac: '#c4a0d8',
  teal:  '#4de8d4',
  pink:  '#f088c8',
  blue:  '#6088f0'
};

/** Map color names to RGB for shader uniforms (particles) */
export const COLOR_MAP = {
  lilac: [0.769, 0.627, 0.847],  // #c4a0d8
  teal: [0.302, 0.910, 0.831],   // #4de8d4
  pink: [0.941, 0.533, 0.784],   // #f088c8
  blue: [0.376, 0.533, 0.941]    // #6088f0
};

export const CATEGORY_LABELS = {
  moments: 'MOMENTS',
  'love-notes': 'LOVE NOTES',
  music: 'MUSIC',
  places: 'PLACES'
};
