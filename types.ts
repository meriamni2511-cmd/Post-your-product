
export enum PosterStyle {
  MINIMAL = 'minimal',
  BOLD = 'bold',
  CINEMATIC = 'cinematic',
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
  CLASSIC = '3:4',
}

export interface LocationOption {
  id: string;
  name: string;
  prompt: string;
  icon: string;
}

export interface GeneratedPoster {
  id: string;
  url?: string;
  location: string;
  timestamp: number;
  status: 'loading' | 'completed' | 'error';
  error?: string;
}

export interface AppState {
  step: number;
  productImage: string | null;
  selectedStyle: PosterStyle;
  selectedRatio: AspectRatio;
  selectedLocations: string[];
  isGenerating: boolean;
  results: GeneratedPoster[];
}
