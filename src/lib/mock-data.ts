export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSeconds: number;
  coverUrl: string;
  requestedBy?: string;
};

export type GuildServer = {
  id: string;
  name: string;
  members: number;
  voiceChannel: string | null;
  isPlaying: boolean;
  iconGradient: string;
};

export const nowPlaying: Track = {
  id: "1",
  title: "Midnight City",
  artist: "M83",
  album: "Hurry Up, We're Dreaming",
  duration: "4:03",
  durationSeconds: 243,
  coverUrl:
    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80",
  requestedBy: "nova",
};

export const queue: Track[] = [
  {
    id: "2",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: "3:20",
    durationSeconds: 200,
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80",
    requestedBy: "kai",
  },
  {
    id: "3",
    title: "Electric Feel",
    artist: "MGMT",
    album: "Oracular Spectacular",
    duration: "3:49",
    durationSeconds: 229,
    coverUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80",
    requestedBy: "mira",
  },
  {
    id: "4",
    title: "Instant Crush",
    artist: "Daft Punk",
    album: "Random Access Memories",
    duration: "5:37",
    durationSeconds: 337,
    coverUrl:
      "https://images.unsplash.com/photo-1459749411175-0475704f4a0c?auto=format&fit=crop&w=400&q=80",
    requestedBy: "leo",
  },
  {
    id: "5",
    title: "Sunset Lover",
    artist: "Petit Biscuit",
    album: "Presence",
    duration: "3:57",
    durationSeconds: 237,
    coverUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80",
    requestedBy: "ada",
  },
];

export const recentTracks: Track[] = [
  nowPlaying,
  ...queue.slice(0, 3),
  {
    id: "6",
    title: "Nightcall",
    artist: "Kavinsky",
    album: "OutRun",
    duration: "4:18",
    durationSeconds: 258,
    coverUrl:
      "https://images.unsplash.com/photo-1516280440614-6697288d5d38?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "7",
    title: "Resonance",
    artist: "HOME",
    album: "Odyssey",
    duration: "3:32",
    durationSeconds: 212,
    coverUrl:
      "https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=400&q=80",
  },
];

export const servers: GuildServer[] = [
  {
    id: "g1",
    name: "Late Night Loops",
    members: 1842,
    voiceChannel: "chill-vibes",
    isPlaying: true,
    iconGradient: "from-rose-500 to-orange-400",
  },
  {
    id: "g2",
    name: "Forge Community",
    members: 926,
    voiceChannel: null,
    isPlaying: false,
    iconGradient: "from-sky-500 to-indigo-500",
  },
  {
    id: "g3",
    name: "Studio Sessions",
    members: 412,
    voiceChannel: "live-mix",
    isPlaying: true,
    iconGradient: "from-emerald-400 to-teal-600",
  },
  {
    id: "g4",
    name: "Weekend Radio",
    members: 2104,
    voiceChannel: null,
    isPlaying: false,
    iconGradient: "from-violet-500 to-fuchsia-500",
  },
];
