export type ClassicTheme = 'light-orange' | 'dark-orange' | 'light-green';

export interface ThemePalette {
  canvasBg: string;
  gridMinor: string;
  gridMajor: string;
  rulerText: string;
  headerBg: string;
  headerText: string;
  toolbarBg: string;
  toolbarText: string;
  accent: string;
  accentText: string;
  stroke: string;
  wireOff: string;
  wireOn: string;
  selectedTeal: string;
  surfaceCard: string;
  borderSubtle: string;
  labelText: string;
}

export const THEME_PALETTES: Record<ClassicTheme, ThemePalette> = {
  'light-orange': {
    canvasBg: '#FAF7F0',
    gridMinor: '#ECE8DF',
    gridMajor: '#DDD7CB',
    rulerText: '#7D7970',
    headerBg: '#F4F1EA',
    headerText: '#1F1F1F',
    toolbarBg: '#FAF7F0',
    toolbarText: '#333333',
    accent: '#E25331',
    accentText: '#FFFFFF',
    stroke: '#1F1F1F',
    wireOff: '#1F1F1F',
    wireOn: '#DF2C14',
    selectedTeal: '#00897B',
    surfaceCard: '#FFFFFF',
    borderSubtle: '#DCD6C8',
    labelText: '#2A2A2A',
  },
  'dark-orange': {
    canvasBg: '#212121',
    gridMinor: '#2B2B2B',
    gridMajor: '#383838',
    rulerText: '#8E8E8E',
    headerBg: '#2A2A2A',
    headerText: '#F2EFE9',
    toolbarBg: '#262626',
    toolbarText: '#DFDCD5',
    accent: '#E25331',
    accentText: '#FFFFFF',
    stroke: '#EDEBE4',
    wireOff: '#EDEBE4',
    wireOn: '#FF3B1F',
    selectedTeal: '#26A69A',
    surfaceCard: '#2E2E2E',
    borderSubtle: '#424242',
    labelText: '#D6D3CB',
  },
  'light-green': {
    canvasBg: '#FFFFFF',
    gridMinor: '#F0F0F0',
    gridMajor: '#E2E2E2',
    rulerText: '#757575',
    headerBg: '#F7F7F7',
    headerText: '#1E1E1E',
    toolbarBg: '#FFFFFF',
    toolbarText: '#2E2E2E',
    accent: '#567E44',
    accentText: '#FFFFFF',
    stroke: '#1E1E1E',
    wireOff: '#1E1E1E',
    wireOn: '#DF2C14',
    selectedTeal: '#00897B',
    surfaceCard: '#FFFFFF',
    borderSubtle: '#DFDFDF',
    labelText: '#262626',
  },
};
