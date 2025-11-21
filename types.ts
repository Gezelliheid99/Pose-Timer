
export enum AppStatus {
  SETUP = 'SETUP',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED'
}

export enum ImageSourceType {
  BUILTIN = 'BUILTIN',
  LOCAL = 'LOCAL',
  AI_GENERATED = 'AI_GENERATED',
  EXTERNAL_URL = 'EXTERNAL_URL'
}

export interface BuiltInCategory {
  id: string;
  name: string;
  keywords: string[];
}

export interface ImageItem {
  id: string;
  url: string;
  isLocal?: boolean;
}

export interface SessionConfig {
  durationPerPose: number; // in seconds
  totalDuration: number; // in minutes
  isWarmupEnabled: boolean;
  showGrid: boolean;
  sourceType: ImageSourceType;
  selectedCategory?: string;
  localFiles?: File[];
  externalUrls?: string[];
  aiPrompt?: string;
}

export interface PlaylistItem {
  image: ImageItem;
  duration: number; // seconds specific to this slide
}
