
import { LocationOption, PosterStyle, AspectRatio } from './types';

export const LOCATIONS: LocationOption[] = [
  {
    id: 'times-square',
    name: 'Times Square Billboard',
    prompt: 'a massive high-resolution digital billboard in the middle of a busy night in Times Square NYC, glowing with bright neon city lights, 4k realism',
    icon: '🏙️'
  },
  {
    id: 'london-bus',
    name: 'London Bus Stop',
    prompt: 'a sleek modern glass bus stop shelter on a rainy evening in London, reflections of red buses on the pavement, urban street photography style',
    icon: '🚌'
  },
  {
    id: 'tokyo-metro',
    name: 'Tokyo Metro Ad',
    prompt: 'a high-contrast digital advertising screen inside a clean minimalist Tokyo subway station, commuters in motion blur in the background',
    icon: '🚇'
  },
  {
    id: 'brick-wall',
    name: 'Urban Brick Wall',
    prompt: 'a wheat-pasted marketing poster on a rustic weathered red brick wall in a trendy Brooklyn alleyway, natural morning sunlight and soft shadows',
    icon: '🧱'
  },
  {
    id: 'mall-sign',
    name: 'Mall Digital Signage',
    prompt: 'a premium vertical digital totem in a luxury minimalist shopping mall corridor, soft warm overhead lighting, reflective marble floors',
    icon: '🛍️'
  }
];

export const STYLES = [
  { id: PosterStyle.MINIMAL, label: 'Minimalist', description: 'Clean lines, lots of whitespace, elegant typography.' },
  { id: PosterStyle.BOLD, label: 'Bold & Loud', description: 'High contrast, vibrant colors, massive impact.' },
  { id: PosterStyle.CINEMATIC, label: 'Cinematic', description: 'Dramatic lighting, atmospheric depth, moody vibes.' }
];

export const RATIOS = [
  { id: AspectRatio.SQUARE, label: '1:1 (Social)' },
  { id: AspectRatio.PORTRAIT, label: '9:16 (Story)' },
  { id: AspectRatio.LANDSCAPE, label: '16:9 (Display)' },
  { id: AspectRatio.CLASSIC, label: '3:4 (Classic)' }
];
