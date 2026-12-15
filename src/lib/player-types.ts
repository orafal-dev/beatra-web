export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSeconds: number;
  coverUrl: string;
  requestedBy?: string;
  requesterId?: string | null;
  url?: string | null;
  isLive?: boolean;
};

export type PlayerState = {
  active: boolean;
  guildId: string;
  guildName: string;
  voiceChannelId: string | null;
  voiceChannelName: string | null;
  nowPlaying: Track | null;
  queue: Track[];
  previous: Track[];
  paused: boolean;
  currentTime: number;
  volume: number;
  repeatMode: number;
  autoplay: boolean;
  filter: string | null;
  upcomingDuration: number;
};

export type PlayerAction =
  | "togglePause"
  | "pause"
  | "resume"
  | "skip"
  | "previous"
  | "stop"
  | "shuffle"
  | "loop"
  | "autoplay"
  | "volume"
  | "seek"
  | "remove"
  | "jump"
  | "clear";

export type PlayerActionBody = {
  action: PlayerAction;
  value?: number;
  seconds?: number;
  position?: number;
  from?: number;
  to?: number;
  mode?: number;
  name?: string;
};
