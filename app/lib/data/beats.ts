export const categories = [
  "mellow",
  "trap",
  "acoustic",
  "spacey",
  "synth",
] as const;

export type Beat = {
  name: string;
  file: string;
  category: (typeof categories)[number];
  tempo: number;
  description?: string;
  seed?: number;
};

export const beats: Beat[] = [
  {
    name: "ASCENSION.WAV",
    file: "/beats/ascension.mp3",
    category: "trap",
    tempo: 160,
    // description: "High-energy trap beat with fast hi-hats and booming 808s",
  },
  {
    name: "BOUNCE_BACK.WAV",
    file: "/beats/bounce_back.mp3",
    category: "synth",
    tempo: 110,
    description: "Layered synths, a rhythmic bass, and a bouncy drum pattern",
  },
  {
    name: "FEELINGS.WAV",
    file: "/beats/feelings.mp3",
    category: "mellow",
    tempo: 84,
    description: "Slower beat with soft keys and a simple drum pattern",
  },
  {
    name: "CLOUD.WAV",
    file: "/beats/cloud.mp3",
    category: "spacey",
    tempo: 134,
    description:
      "Emotional synths and airy pads with a trap-inspired drum pattern",
  },
  {
    name: "ALIEN_TRAP.WAV",
    file: "/beats/alien_trap_3.mp3",
    category: "trap",
    tempo: 134,
    description: "Punchy trap drums combined with eerie, spacey synths",
  },
  {
    name: "BREAKING_POINT.WAV",
    file: "/beats/breaking_point.mp3",
    category: "trap",
    tempo: 99,
  },
  {
    name: "LOOKING_BACK.WAV",
    file: "/beats/looking_back.mp3",
    category: "mellow",
    tempo: 88,
  },
  {
    name: "LOOKING_FORWARD.WAV",
    file: "/beats/looking_forward.mp3",
    category: "acoustic",
    tempo: 125,
  },
  {
    name: "BACK_HOME.WAV",
    file: "/beats/music_final_back_home.mp3",
    category: "acoustic",
    tempo: 115,
  },
  {
    name: "REFLECTION.WAV",
    file: "/beats/reflection.mp3",
    category: "spacey",
    tempo: 93,
  },
  {
    name: "VIBE.WAV",
    file: "/beats/vibe_rnb.mp3",
    category: "synth",
    tempo: 132,
  },
];

export const beatSlug = (beat: Beat) =>
  beat.name.replace(/\.WAV$/, "").toLowerCase();

export const catalog: Beat[] = beats.map((beat, index) => ({
  seed: index,
  ...beat,
}));
