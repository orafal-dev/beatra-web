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
  | "clear"
  | "play"
  | "join";

export type PlayerActionBody = {
  action: PlayerAction;
  value?: number;
  seconds?: number;
  position?: number;
  from?: number;
  to?: number;
  mode?: number;
  name?: string;
  query?: string;
  next?: boolean;
  channelId?: string;
};

export type VoiceChannelInfo = {
  id: string;
  name: string;
  type: number;
  userLimit: number;
  memberCount: number;
  full: boolean;
  joinable: boolean;
  connected: boolean;
  parentId: string | null;
  parentName: string | null;
};

export type GuildChannels = {
  guildId: string;
  guildName: string;
  voiceChannelId: string | null;
  botUserId: string;
  channels: VoiceChannelInfo[];
};
