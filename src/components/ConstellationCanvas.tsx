import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, RotateCcw, Play, RefreshCw, HelpCircle, Eye, 
  Trash2, Volume2, VolumeX, Edit3, Send, Info, Gamepad2, Timer,
  ChevronDown, ChevronUp, Compass, Layers, Download
} from 'lucide-react';
import InstallAppModal from './InstallAppModal';
import { Particle, ThemeType, FireworkExplosion } from '../types';
import { AudioEngine } from '../utils/audio';

interface ConstellationCanvasProps {
  onBackToIntro: () => void;
  isMuted: boolean;
  toggleMute: () => void;
  initialLaunch: boolean;
}

const PALETTES: Record<ThemeType, string[]> = {
  rainbow: ['#ff007f', '#00f0ff', '#7000ff', '#ff003c', '#00ffcc', '#ffde00', '#ff00f0'],
  aurora: ['#05f2c7', '#03a696', '#027368', '#0cf25d', '#a4f235', '#025259', '#3ef2d7'],
  cosmic: ['#a855f7', '#d946ef', '#ec4899', '#6366f1', '#3b82f6', '#c084fc', '#f472b6'],
  gold: ['#f59e0b', '#d97706', '#fef08a', '#fbbf24', '#ffffff', '#eab308', '#fef3c7'],
  'neon-blue': ['#06b6d4', '#3b82f6', '#60a5fa', '#a5f3fc', '#1d4ed8', '#0891b2', '#ffffff'],
  'nebula-gold': ['#fbbf24', '#f59e0b', '#ea580c', '#fbbf24', '#fef3c7', '#fff7ed', '#ffffff'],
  'electric-violet': ['#7c3aed', '#a78bfa', '#ec4899', '#f43f5e', '#8b5cf6', '#d946ef', '#ffffff'],
  'deep-sea': ['#0ea5e9', '#0284c7', '#0f766e', '#14b8a6', '#06b6d4', '#e0f2fe', '#ffffff']
};

interface ThemePalette {
  primary: string[];
  secondary: string[];
  tertiary: string[];
  ambientLineColor: string;
  featuredLineColor: string;
  glowColor: string;
  bgGlowStart: string;
  bgGlowEnd: string;
}

const THEME_PALETTES: Record<ThemeType, ThemePalette> = {
  rainbow: {
    primary: ['#ff007f', '#00f0ff', '#7000ff', '#ff003c'],
    secondary: ['#ffde00', '#00ffcc'],
    tertiary: ['#ff5722', '#ff00f0'],
    ambientLineColor: '#7000ff', // Soft glowing purple for ambient connections
    featuredLineColor: '#39ff14', // Extreme neon contrast lime green for featured patterns
    glowColor: '#7000ff',
    bgGlowStart: 'rgba(112, 0, 255, 0.09)',
    bgGlowEnd: 'rgba(255, 0, 240, 0.04)'
  },
  aurora: {
    primary: ['#05f2c7', '#03a696', '#027368'],
    secondary: ['#0cf25d', '#a4f235'],
    tertiary: ['#ff2e93', '#ffd700'],
    ambientLineColor: '#03a696', // Soft deep teal for ambient connections
    featuredLineColor: '#ff2e93', // Vibrant hot pink lines
    glowColor: '#05f2c7',
    bgGlowStart: 'rgba(3, 166, 150, 0.1)',
    bgGlowEnd: 'rgba(12, 242, 93, 0.04)'
  },
  cosmic: {
    primary: ['#a855f7', '#d946ef', '#ec4899', '#6366f1'],
    secondary: ['#3b82f6', '#c084fc'],
    tertiary: ['#ccff00', '#00f0ff'],
    ambientLineColor: '#8b5cf6', // Soft purple for ambient connections
    featuredLineColor: '#ccff00', // Shocking neon lime-yellow links
    glowColor: '#a855f7',
    bgGlowStart: 'rgba(79, 70, 229, 0.1)',
    bgGlowEnd: 'rgba(147, 51, 234, 0.04)'
  },
  gold: {
    primary: ['#f59e0b', '#d97706', '#fbbf24', '#eab308'],
    secondary: ['#ffffff', '#fef08a'],
    tertiary: ['#06b6d4', '#8b5cf6'],
    ambientLineColor: '#d97706', // Soft warm amber-gold for ambient connections
    featuredLineColor: '#00f0ff', // Vivid electric cyan line contrast
    glowColor: '#fbbf24',
    bgGlowStart: 'rgba(217, 119, 6, 0.1)',
    bgGlowEnd: 'rgba(254, 240, 138, 0.04)'
  },
  'neon-blue': {
    primary: ['#06b6d4', '#3b82f6', '#60a5fa'],
    secondary: ['#a5f3fc', '#1d4ed8'],
    tertiary: ['#ff3366', '#fbbf24'],
    ambientLineColor: '#1d4ed8', // Deep blue for ambient connections
    featuredLineColor: '#fbbf24', // Luminous amber-gold line contrast
    glowColor: '#06b6d4',
    bgGlowStart: 'rgba(29, 78, 216, 0.1)',
    bgGlowEnd: 'rgba(6, 182, 212, 0.04)'
  },
  'nebula-gold': {
    primary: ['#f59e0b', '#d97706', '#ea580c', '#fbbf24'],
    secondary: ['#fef3c7', '#fffbeb'],
    tertiary: ['#3b82f6', '#10b981'],
    ambientLineColor: '#ea580c',
    featuredLineColor: '#60a5fa',
    glowColor: '#f59e0b',
    bgGlowStart: 'rgba(234, 88, 12, 0.11)',
    bgGlowEnd: 'rgba(217, 119, 6, 0.05)'
  },
  'electric-violet': {
    primary: ['#8b5cf6', '#a78bfa', '#d946ef', '#ec4899'],
    secondary: ['#f5d0fe', '#fae8ff'],
    tertiary: ['#10b981', '#fbbf24'],
    ambientLineColor: '#7c3aed',
    featuredLineColor: '#10b981',
    glowColor: '#d946ef',
    bgGlowStart: 'rgba(124, 58, 237, 0.12)',
    bgGlowEnd: 'rgba(217, 70, 239, 0.05)'
  },
  'deep-sea': {
    primary: ['#0ea5e9', '#0284c7', '#0369a1', '#14b8a6'],
    secondary: ['#e0f2fe', '#ccfbf1'],
    tertiary: ['#f43f5e', '#eab308'],
    ambientLineColor: '#0369a1',
    featuredLineColor: '#f43f5e',
    glowColor: '#06b6d4',
    bgGlowStart: 'rgba(3, 105, 161, 0.12)',
    bgGlowEnd: 'rgba(20, 184, 166, 0.04)'
  }
};

const getRandomColorFromTheme = (theme: ThemeType): string => {
  const t = THEME_PALETTES[theme] || THEME_PALETTES['cosmic'];
  const rand = Math.random();
  if (rand < 0.70) {
    return t.primary[Math.floor(Math.random() * t.primary.length)];
  } else if (rand < 0.90) {
    return t.secondary[Math.floor(Math.random() * t.secondary.length)];
  } else {
    return t.tertiary[Math.floor(Math.random() * t.tertiary.length)];
  }
};

const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const getAutoContrastingColor = (hex: string): string => {
  if (!hex || !hex.startsWith('#') || hex.length < 7) {
    return '#ffffff';
  }
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  let hue = h * 360;
  // Rotate hue by 180 degrees to get the complementary/contrasting color
  hue = (hue + 180) % 360;
  // Maximize saturation and use high lightness for extreme glow visibility
  const saturation = 100;
  const lightness = 65;
  const hDecimal = hue / 360;
  const sDecimal = saturation / 100;
  const lDecimal = lightness / 100;
  let rOut = lDecimal, gOut = lDecimal, bOut = lDecimal;
  if (sDecimal !== 0) {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = lDecimal < 0.5 ? lDecimal * (1 + sDecimal) : lDecimal + sDecimal - lDecimal * sDecimal;
    const p = 2 * lDecimal - q;
    rOut = hue2rgb(p, q, hDecimal + 1/3);
    gOut = hue2rgb(p, q, hDecimal);
    bOut = hue2rgb(p, q, hDecimal - 1/3);
  }
  const toHex = (x: number) => {
    const component = Math.round(x * 255);
    const hexStr = component.toString(16);
    return hexStr.length === 1 ? '0' + hexStr : hexStr;
  };
  return `#${toHex(rOut)}${toHex(gOut)}${toHex(bOut)}`;
};

interface StarNode {
  x: number; // -0.5 to 0.5
  y: number; // -0.5 to 0.5
  label?: string;
}

interface ConstellationLink {
  from: number;
  to: number;
}

interface ConstellationTemplate {
  name: string;
  latinName: string;
  description: string;
  stars: StarNode[];
  links: ConstellationLink[];
}

const ASTRONOMY_CONSTELLATIONS: ConstellationTemplate[] = [
  {
    name: "Kurt's Family Heart",
    latinName: "Cor Familiae",
    description: "A beautiful, custom-designed celestial heart honoring Kurt's beloved family across generations.",
    stars: [
      { x: -0.18, y: -0.22, label: "Chuck Lawrence" },
      { x: 0.0, y: -0.11, label: "Marti Lawrence" },
      { x: 0.18, y: -0.22, label: "Glenna Lawrence" },
      { x: 0.32, y: -0.02, label: "Greg Lawrence" },
      { x: -0.32, y: -0.02, label: "Guy Lawrence" },
      { x: 0.18, y: 0.22, label: "Myrna Lawrence" },
      { x: 0.0, y: 0.35, label: "Kurt Lawrence" }
    ],
    links: [
      { from: 1, to: 0 },
      { from: 0, to: 4 },
      { from: 4, to: 6 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 5 },
      { from: 5, to: 6 }
    ]
  },
  {
    name: "The Crab",
    latinName: "Cancer",
    description: "The celestial crab of Hercules' myth, housing the gorgeous Beehive star cluster.",
    stars: [
      { x: 0.0, y: -0.1, label: "Tegmine" },
      { x: -0.18, y: -0.3, label: "Acubens" },
      { x: 0.18, y: -0.3 },
      { x: -0.1, y: 0.12, label: "Asellus Borealis" },
      { x: 0.1, y: 0.12, label: "Asellus Australis" },
      { x: 0.0, y: 0.32, label: "Al Tarf" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 0, to: 3 },
      { from: 3, to: 4 },
      { from: 4, to: 5 }
    ]
  },
  {
    name: "Big Dipper",
    latinName: "Ursa Major",
    description: "The legendary celestial ladle, used by navigators for centuries to find Polaris.",
    stars: [
      { x: -0.4, y: -0.1, label: "Alkaid" },
      { x: -0.26, y: -0.12, label: "Mizar" },
      { x: -0.12, y: -0.06, label: "Alioth" },
      { x: 0.02, y: 0.05, label: "Megrez" },
      { x: -0.03, y: 0.22, label: "Phad" },
      { x: 0.18, y: 0.22, label: "Merak" },
      { x: 0.24, y: 0.02, label: "Dubhe" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 4 },
      { from: 4, to: 5 },
      { from: 5, to: 6 },
      { from: 6, to: 3 }
    ]
  },
  {
    name: "Ursa Major (Full Bear)",
    latinName: "The Great Bear",
    description: "The full majestic outline of the Great Bear constellation, containing a dense web of 15 stars.",
    stars: [
      { x: -0.3, y: -0.2, label: "Alkaid" },
      { x: -0.18, y: -0.18, label: "Mizar" },
      { x: -0.06, y: -0.15, label: "Alioth" },
      { x: 0.06, y: -0.08, label: "Megrez" },
      { x: 0.02, y: 0.08, label: "Phad" },
      { x: 0.20, y: 0.08, label: "Merak" },
      { x: 0.25, y: -0.08, label: "Dubhe" },
      { x: 0.38, y: -0.15, label: "Alula Borealis" },
      { x: 0.42, y: -0.02, label: "Alula Australis" },
      { x: 0.32, y: 0.22, label: "Tania Borealis" },
      { x: 0.26, y: 0.28, label: "Tania Australis" },
      { x: -0.12, y: 0.18, label: "Talitha" },
      { x: -0.22, y: 0.25, label: "Muscida" },
      { x: -0.18, y: 0.02 },
      { x: -0.32, y: -0.05 }
    ],
    links: [
      { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
      { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 6 }, { from: 6, to: 3 },
      { from: 6, to: 7 }, { from: 7, to: 8 },
      { from: 4, to: 9 }, { from: 9, to: 10 },
      { from: 5, to: 11 }, { from: 11, to: 12 },
      { from: 2, to: 13 }, { from: 13, to: 14 }
    ]
  },
  {
    name: "Scorpius",
    latinName: "The Scorpion",
    description: "The dramatic curving hooks of the scorpion, centered around the red supergiant heart star Antares.",
    stars: [
      { x: -0.22, y: -0.35, label: "Acrab" },
      { x: -0.1, y: -0.32, label: "Dschubba" },
      { x: -0.02, y: -0.38, label: "Fang" },
      { x: -0.08, y: -0.15, label: "Antares" },
      { x: -0.04, y: -0.02, label: "Alniyat" },
      { x: -0.02, y: 0.08, label: "Larawag" },
      { x: -0.06, y: 0.18, label: "Sargas" },
      { x: -0.15, y: 0.25, label: "Apollyon" },
      { x: -0.26, y: 0.28, label: "Girtab" },
      { x: -0.35, y: 0.22, label: "Shaula" },
      { x: -0.33, y: 0.12, label: "Lesath" },
      { x: -0.32, y: -0.25 },
      { x: 0.12, y: -0.3 }
    ],
    links: [
      { from: 0, to: 1 }, { from: 1, to: 2 },
      { from: 1, to: 3 }, { from: 3, to: 4 },
      { from: 4, to: 5 }, { from: 5, to: 6 },
      { from: 6, to: 7 }, { from: 7, to: 8 },
      { from: 8, to: 9 }, { from: 9, to: 10 },
      { from: 0, to: 11 }, { from: 2, to: 12 }
    ]
  },
  {
    name: "Orion's Belt",
    latinName: "Orion",
    description: "The hunter's belt of three brilliant supergiant stars aligning the winter sky.",
    stars: [
      { x: -0.08, y: 0.0, label: "Alnitak" },
      { x: 0.0, y: 0.0, label: "Alnilam" },
      { x: 0.08, y: 0.0, label: "Mintaka" },
      { x: -0.2, y: -0.25, label: "Betelgeuse" },
      { x: 0.2, y: -0.22, label: "Bellatrix" },
      { x: -0.18, y: 0.25, label: "Saiph" },
      { x: 0.18, y: 0.26, label: "Rigel" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 3, to: 0 },
      { from: 4, to: 2 },
      { from: 0, to: 5 },
      { from: 2, to: 6 },
      { from: 3, to: 4 }
    ]
  },
  {
    name: "Andromeda Galaxy",
    latinName: "Andromeda",
    description: "The sweeping spiral matrix of our nearest neighboring spiral galaxy with 12 dense nodes.",
    stars: [
      { x: -0.35, y: -0.2, label: "Alpheratz" },
      { x: -0.22, y: -0.12, label: "Deltoton" },
      { x: -0.08, y: -0.05, label: "Mirach" },
      { x: 0.06, y: 0.02, label: "Sadalbari" },
      { x: 0.20, y: 0.1, label: "Almach" },
      { x: -0.12, y: -0.22, label: "Mu Andromedae" },
      { x: -0.16, y: -0.35, label: "Nu Andromedae" },
      { x: -0.04, y: 0.18, label: "Adhil" },
      { x: 0.12, y: 0.25 },
      { x: 0.28, y: 0.32 },
      { x: -0.28, y: 0.15 },
      { x: 0.0, y: -0.3 }
    ],
    links: [
      { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 },
      { from: 2, to: 5 }, { from: 5, to: 6 },
      { from: 2, to: 7 }, { from: 7, to: 8 }, { from: 8, to: 9 },
      { from: 1, to: 10 }, { from: 5, to: 11 }
    ]
  },
  {
    name: "Little Dipper",
    latinName: "Ursa Minor",
    description: "Featuring Polaris, the Northern Star directly aligned with Earth's rotational axis.",
    stars: [
      { x: 0.35, y: -0.25, label: "Polaris" },
      { x: 0.22, y: -0.18, label: "Yildun" },
      { x: 0.1, y: -0.08, label: "Urodelus" },
      { x: -0.04, y: -0.02, label: "Ahfa" },
      { x: -0.02, y: 0.14, label: "Anwar" },
      { x: -0.18, y: 0.12, label: "Pherkad" },
      { x: -0.16, y: -0.06, label: "Kochab" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 4 },
      { from: 4, to: 5 },
      { from: 5, to: 6 },
      { from: 6, to: 3 }
    ]
  },
  {
    name: "Cassiopeia",
    latinName: "Cassiopeia",
    description: "A distinctive crown or 'W' shaped constellation named after the beautiful queen.",
    stars: [
      { x: -0.35, y: -0.12, label: "Segin" },
      { x: -0.18, y: 0.12, label: "Ruchbah" },
      { x: 0.0, y: -0.05, label: "Cih" },
      { x: 0.18, y: 0.15, label: "Shedar" },
      { x: 0.35, y: -0.1, label: "Caph" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 4 }
    ]
  },
  {
    name: "Pegasus",
    latinName: "Pegasus",
    description: "The Great Square of Pegasus representing the legendary winged horse.",
    stars: [
      { x: -0.15, y: -0.15, label: "Scheat" },
      { x: 0.15, y: -0.15, label: "Alpheratz" },
      { x: 0.15, y: 0.15, label: "Algenib" },
      { x: -0.15, y: 0.15, label: "Markab" },
      { x: 0.35, y: -0.25, label: "Matar" },
      { x: -0.3, y: 0.3, label: "Homam" },
      { x: -0.35, y: -0.3, label: "Sadalbari" }
    ],
    links: [
      { from: 0, to: 1 },
      { from: 1, to: 2 },
      { from: 2, to: 3 },
      { from: 3, to: 0 },
      { from: 1, to: 4 },
      { from: 3, to: 5 },
      { from: 0, to: 6 }
    ]
  },
  {
    name: "Southern Cross",
    latinName: "Crux",
    description: "The famous diamond cross used by ancient mariners in southern waters to navigate.",
    stars: [
      { x: 0.0, y: 0.28, label: "Acrux" },
      { x: -0.15, y: -0.02, label: "Mimosa" },
      { x: 0.0, y: -0.28, label: "Gacrux" },
      { x: 0.15, y: 0.02, label: "Delta" },
      { x: 0.04, y: 0.06, label: "Ginan" }
    ],
    links: [
      { from: 0, to: 2 },
      { from: 1, to: 3 }
    ]
  }
];

export default function ConstellationCanvas({ 
  onBackToIntro, 
  isMuted, 
  toggleMute,
  initialLaunch 
}: ConstellationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Controls state
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('cosmic');
  const [activePreset, setActivePreset] = useState<number>(0);
  const [gravityStrength, setGravityStrength] = useState<number>(1.2);
  const [particleSize, setParticleSize] = useState<number>(2.2);
  const [customText, setCustomText] = useState<string>('');
  const [isEditingCustom, setIsEditingCustom] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(true);
  const [isAntigravityFloat, setIsAntigravityFloat] = useState<boolean>(false);

  // New States for requested features
  const [activeTab, setActiveTab] = useState<'word' | 'astronomy' | 'contacts'>('word');
  const [astronomyPreset, setAstronomyPreset] = useState<number>(-1);
  const [particleCount, setParticleCount] = useState<number>(1100);
  const [isBlackHoleActive, setIsBlackHoleActive] = useState<boolean>(false);
  const [blackHoleMode, setBlackHoleMode] = useState<'standard' | 'supermassive'>('standard');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'myths' | 'ladles' | 'legacy' | 'galaxies'>('all');
  const [isAstroMenuOpen, setIsAstroMenuOpen] = useState<boolean>(true);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);

  // Pre-populated family contacts list
  const [contacts, setContacts] = useState<Array<{ name: string; info: string; id: number }>>(() => {
    const saved = localStorage.getItem('family_contacts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved family contacts", e);
      }
    }
    return [
      { id: 1, name: "Chuck Lawrence", info: "chuck@lawrence.org" },
      { id: 2, name: "Glenna Lawrence", info: "glenna@lawrence.org" },
      { id: 3, name: "Greg Lawrence", info: "greg@lawrence.org" },
      { id: 4, name: "Guy Lawrence", info: "guy@lawrence.org" },
      { id: 5, name: "Myrna Lawrence", info: "myrna@lawrence.org" },
      { id: 6, name: "Marti Lawrence", info: "marti@lawrence.org" },
      { id: 7, name: "Kurt Lawrence", info: "kurt@lawrence.org" }
    ];
  });

  useEffect(() => {
    localStorage.setItem('family_contacts', JSON.stringify(contacts));
  }, [contacts]);

  const [newContactName, setNewContactName] = useState('');
  const [newContactInfo, setNewContactInfo] = useState('');

  // Sequences
  const presets = useMemo(() => ["HAPPY", "BIRTHDAY", "KURT!"], []);

  // Internal canvas state refs to avoid re-triggering useEffect
  const stateRef = useRef({
    particles: [] as Particle[],
    bgStars: [] as { x: number; y: number; size: number; alpha: number; pulse: number }[],
    fireworks: [] as FireworkExplosion[],
    launchRocket: null as { x: number; y: number; startY: number; targetY: number; vy: number; color: string; particles: any[] } | null,
    shootingStars: [] as {
      x: number;
      y: number;
      dx: number;
      dy: number;
      length: number;
      speed: number;
      size: number;
      alpha: number;
      color: string;
      life: number;
      maxLife: number;
    }[],
    mouse: { x: null as number | null, y: null as number | null, down: false },
    width: 800,
    height: 600,
    theme: 'cosmic' as ThemeType,
    gravityStrength: 1.2,
    particleSize: 2.2,
    text: 'HAPPY',
    isAntigravityFloat: false,
    blackHole: { active: false, x: 400, y: 300, mass: 450, rotation: 0, mode: 'standard' as 'standard' | 'supermassive' },
    activeTab: 'word' as 'word' | 'astronomy' | 'contacts',
    astronomyPreset: -1,
    particleCount: 1100,
    contacts: [] as { id: number; name: string; info: string }[]
  });

  // Track state updates
  useEffect(() => {
    stateRef.current.theme = currentTheme;
    stateRef.current.gravityStrength = gravityStrength;
    stateRef.current.particleSize = particleSize;
    stateRef.current.isAntigravityFloat = isAntigravityFloat;
    stateRef.current.blackHole.active = isBlackHoleActive;
    stateRef.current.blackHole.mode = blackHoleMode;
    stateRef.current.activeTab = activeTab;
    stateRef.current.astronomyPreset = astronomyPreset;
    stateRef.current.particleCount = particleCount;
    stateRef.current.contacts = contacts;
    AudioEngine.updateAmbientIntensity(particleCount);
  }, [currentTheme, gravityStrength, particleSize, isAntigravityFloat, isBlackHoleActive, blackHoleMode, activeTab, astronomyPreset, particleCount, contacts]);

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;

    const newContact = {
      id: Date.now(),
      name: newContactName.trim(),
      info: newContactInfo.trim() || 'No detail'
    };

    setContacts(prev => [...prev, newContact]);
    setNewContactName('');
    setNewContactInfo('');

    AudioEngine.playChime(750);
    // Celebrate by launching a manual firework
    triggerManualFirework(
      stateRef.current.width / 2 + (Math.random() - 0.5) * 200,
      stateRef.current.height / 2.3 + (Math.random() - 0.5) * 150
    );
  };

  const handleRemoveContact = (id: number) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    AudioEngine.playChime(350);
  };

  const updateContactsNebulaTargets = () => {
    const { width, height } = stateRef.current;
    const particles = stateRef.current.particles;
    const palette = PALETTES[stateRef.current.theme];

    // 1. Reset all particles' keyNode properties
    particles.forEach(p => {
      p.isKeyNode = false;
      p.keyNodeSize = undefined;
      p.label = undefined;
    });

    // 2. Position particles in a beautiful spiraling galaxy shape in the center
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const angle = (i * 0.04) + Math.random() * 0.2;
      const radius = Math.pow(Math.random(), 1.5) * (width * 0.35) + 15;
      
      const cx = width / 2 + Math.cos(angle) * radius;
      const cy = height / 2.3 + Math.sin(angle) * radius * 0.7;

      p.targetX = cx;
      p.targetY = cy;
      p.color = getRandomColorFromTheme(stateRef.current.theme);
    }
  };

  // Translate text into 2D coordinates on offscreen canvas
  const updateTargets = (text: string) => {
    stateRef.current.text = text;
    const { width, height } = stateRef.current;
    
    // Create offscreen canvas with wider horizontal boundary to support high-spacing letters
    const offscreen = document.createElement('canvas');
    const scanWidth = 800;
    const scanHeight = 110;
    offscreen.width = scanWidth;
    offscreen.height = scanHeight;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    octx.clearRect(0, 0, scanWidth, scanHeight);
    octx.fillStyle = '#ffffff';
    
    // Set a very generous letterSpacing to ensure clear and readable gaps
    try {
      (octx as any).letterSpacing = '26px';
    } catch (e) {}

    // Match beautiful modern Display font, slightly adjusted size for optimal spacing fit
    octx.font = '900 32px "Space Grotesk", "Inter", "Arial Black", sans-serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    
    // Spreading the characters even further with explicit blank spaces for ultimate legibility
    let processedText = text;
    if (text.length <= 8) {
      processedText = text.split('').join('   '); // Triple spacing for short presets like "HAPPY", "KURT!"
    } else if (text.length <= 15) {
      processedText = text.split('').join('  ');  // Double spacing for medium words like "BIRTHDAY"
    } else {
      processedText = text.split('').join(' ');   // Single spacing for very long custom texts
    }
    
    // Draw the text
    octx.fillText(processedText, scanWidth / 2, scanHeight / 2);

    const imgData = octx.getImageData(0, 0, scanWidth, scanHeight);
    const data = imgData.data;
    const scannedPoints: { x: number; y: number }[] = [];
    const step = 4; // Scan density

    for (let y = 0; y < scanHeight; y += step) {
      for (let x = 0; x < scanWidth; x += step) {
        const index = (y * scanWidth + x) * 4;
        const alpha = data[index + 3];
        if (alpha > 120) {
          // Normalize coordinates to screen space with responsive scaling adjusted for scanWidth 800
          const rx = (x / scanWidth - 0.5) * (width * 0.92) + width / 2;
          const ry = (y / scanHeight - 0.5) * (height * 0.43) + height / 2.3;
          scannedPoints.push({ x: rx, y: ry });
        }
      }
    }

    if (scannedPoints.length === 0) return;

    // Apply scanned targets to particle pool
    const particles = stateRef.current.particles;
    const palette = PALETTES[stateRef.current.theme];

    // Reset key node properties of particles
    particles.forEach(p => {
      p.isKeyNode = false;
      p.keyNodeSize = undefined;
      p.label = undefined;
    });

    // Play celestial bell chime
    AudioEngine.playChime(500 + Math.random() * 800);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const targetIdx = i % scannedPoints.length;
      const target = scannedPoints[targetIdx];

      // Add small offset variance to give the letters a fluffy, dimensional starry dust outline
      p.targetX = target.x + (Math.random() - 0.5) * 6;
      p.targetY = target.y + (Math.random() - 0.5) * 6;
      p.color = getRandomColorFromTheme(stateRef.current.theme);
    }

    // Particles successfully positioned to scanned text
  };

  const updateAstronomyTargets = (index: number) => {
    setAstronomyPreset(index);
    setActivePreset(-1); // Deselect word preset
    
    const template = ASTRONOMY_CONSTELLATIONS[index];
    if (!template) return;

    const { width, height } = stateRef.current;
    const particles = stateRef.current.particles;
    const palette = PALETTES[stateRef.current.theme];

    // Play celestial sound
    AudioEngine.playChime(600 + Math.random() * 500);

    // 1. Reset all particles' keyNode properties
    particles.forEach(p => {
      p.isKeyNode = false;
      p.keyNodeSize = undefined;
      p.label = undefined;
    });

    // 2. Map key stars of the constellation
    const keyStarsCount = template.stars.length;
    const mappedKeyStars: { x: number; y: number }[] = [];

    for (let i = 0; i < keyStarsCount; i++) {
      const star = template.stars[i];
      // Map relative (-0.5 to 0.5) coordinates to screen space centered around the center
      const cx = star.x * (width * 0.72) + width / 2;
      const cy = star.y * (height * 0.58) + height / 2.3;
      mappedKeyStars.push({ x: cx, y: cy });

      // Assign to a particle in our pool to become this bright key node star!
      if (i < particles.length) {
        const p = particles[i];
        p.targetX = cx;
        p.targetY = cy;
        p.isKeyNode = true;
        p.keyNodeSize = star.label ? 4.5 : 3.5; // Bigger shining star size
        p.color = '#ffffff'; // White bright hot stars!
        p.label = star.label;
      }
    }

    // 3. Map the remaining particles to form glowing celestial corridors/nebulae along the connection links!
    const links = template.links;
    if (links.length > 0) {
      for (let i = keyStarsCount; i < particles.length; i++) {
        const p = particles[i];
        
        // Pick a random connection link
        const link = links[Math.floor(Math.random() * links.length)];
        const fromStar = mappedKeyStars[link.from];
        const toStar = mappedKeyStars[link.to];

        if (fromStar && toStar) {
          const t = Math.random();
          // Base coordinate along the segment line
          const bx = fromStar.x + (toStar.x - fromStar.x) * t;
          const by = fromStar.y + (toStar.y - fromStar.y) * t;

          // Apply a beautiful glowing dispersion (bell curve fuzzy offset) to look like a real gaseous star cluster
          const r = Math.random();
          const angle = Math.random() * Math.PI * 2;
          const spread = Math.pow(Math.random(), 1.5) * 32 + 3; 
          
          p.targetX = bx + Math.cos(angle) * spread * r;
          p.targetY = by + Math.sin(angle) * spread * r;
          p.color = getRandomColorFromTheme(stateRef.current.theme);
        } else {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * (width * 0.25) + 20;
          p.targetX = width / 2 + Math.cos(angle) * radius;
          p.targetY = height / 2.3 + Math.sin(angle) * radius;
          p.color = getRandomColorFromTheme(stateRef.current.theme);
        }
      }
    } else {
      for (let i = keyStarsCount; i < particles.length; i++) {
        const p = particles[i];
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.pow(Math.random(), 1.2) * (width * 0.3) + 10;
        p.targetX = width / 2 + Math.cos(angle) * radius;
        p.targetY = height / 2.2 + Math.sin(angle) * radius * 0.7;
        p.color = getRandomColorFromTheme(stateRef.current.theme);
      }
    }
  };

  const adjustParticlePool = (newCount: number) => {
    setParticleCount(newCount);
    const currentParticles = stateRef.current.particles;
    const currentLength = currentParticles.length;
    const w = stateRef.current.width || 800;
    const h = stateRef.current.height || 600;
    const palette = PALETTES[stateRef.current.theme];

    if (newCount < currentLength) {
      // Truncate pool
      stateRef.current.particles = currentParticles.slice(0, newCount);
    } else if (newCount > currentLength) {
      // Add more particles
      const added = [];
      for (let i = currentLength; i < newCount; i++) {
        added.push({
          id: i,
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          targetX: null as number | null,
          targetY: null as number | null,
          color: getRandomColorFromTheme(stateRef.current.theme),
          size: Math.random() * 2 + 1,
          alpha: Math.random() * 0.8 + 0.2,
          baseAlpha: Math.random() * 0.8 + 0.2,
          brightness: Math.random() * 40 + 60,
          angle: Math.random() * Math.PI * 2,
          speed: Math.random() * 1.5 + 0.5,
          decay: Math.random() * 0.015 + 0.005,
          life: Math.random() * 100,
          maxLife: 100,
          isSpark: false,
          pulseSpeed: Math.random() * 0.05 + 0.01
        });
      }
      stateRef.current.particles = [...currentParticles, ...added];
    }

    // Immediately trigger a recalculation of targets for all particles
    if (stateRef.current.activeTab === 'astronomy' && stateRef.current.astronomyPreset >= 0) {
      updateAstronomyTargets(stateRef.current.astronomyPreset);
    } else if (stateRef.current.activeTab === 'contacts') {
      updateContactsNebulaTargets();
    } else {
      updateTargets(stateRef.current.text);
    }
  };

  // Switch between presets or custom text
  const applyPreset = (index: number) => {
    setActivePreset(index);
    setAstronomyPreset(-1); // Deselect astronomy preset
    setCustomText('');
    updateTargets(presets[index]);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    setIsEditingCustom(false);
    setActivePreset(-1); // Deselect presets
    setAstronomyPreset(-1); // Deselect astronomy preset
    updateTargets(customText.toUpperCase().trim());
  };

  // Launch a manual firework
  const triggerManualFirework = (x: number, y: number) => {
    const color = getRandomColorFromTheme(stateRef.current.theme);
    
    // Create firework rocket shooting up to clicked coordinates
    stateRef.current.launchRocket = {
      x,
      startY: stateRef.current.height + 20,
      y: stateRef.current.height + 20,
      targetY: y,
      vy: -14,
      color,
      particles: []
    };
    AudioEngine.playLaunch();
  };

  // Real antigravity particle blast
  const triggerParticleBlast = () => {
    AudioEngine.playLaunch();
    setTimeout(() => {
      AudioEngine.playExplosion();
    }, 120);

    // Blast all particles with high random velocity vectors
    const particles = stateRef.current.particles;
    particles.forEach(p => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 6;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
    });

    setIsAntigravityFloat(true);
  };

  // Initialize Canvas and Particle Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let time = 0;

    // Handle Resize
    const resizeCanvas = () => {
      const parent = containerRef.current;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      canvas.width = w;
      canvas.height = h;
      stateRef.current.width = w;
      stateRef.current.height = h;

      // Re-fill ambient background stars
      const bgStars = [];
      for (let i = 0; i < 120; i++) {
        bgStars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 1.5 + 0.5,
          alpha: Math.random() * 0.7 + 0.1,
          pulse: Math.random() * 0.04 + 0.01
        });
      }
      stateRef.current.bgStars = bgStars;

      // Create main particle pool if empty
      if (stateRef.current.particles.length === 0) {
        const particles = [];
        const count = stateRef.current.particleCount;
        for (let i = 0; i < count; i++) {
          particles.push({
            id: i,
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            targetX: null as number | null,
            targetY: null as number | null,
            color: getRandomColorFromTheme(stateRef.current.theme),
            size: Math.random() * 2 + 1,
            alpha: Math.random() * 0.8 + 0.2,
            baseAlpha: Math.random() * 0.8 + 0.2,
            brightness: Math.random() * 40 + 60,
            angle: Math.random() * Math.PI * 2,
            speed: Math.random() * 1.5 + 0.5,
            decay: Math.random() * 0.015 + 0.005,
            life: Math.random() * 100,
            maxLife: 100,
            isSpark: false,
            pulseSpeed: Math.random() * 0.05 + 0.01
          });
        }
        stateRef.current.particles = particles;
      }

      // Initial target setup depending on mode
      if (stateRef.current.activeTab === 'astronomy' && stateRef.current.astronomyPreset >= 0) {
        updateAstronomyTargets(stateRef.current.astronomyPreset);
      } else {
        updateTargets(stateRef.current.text);
      }
    };

    // Use ResizeObserver for responsive fluidity
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Main animation loop
    const render = () => {
      time += 0.05;
      const w = stateRef.current.width;
      const h = stateRef.current.height;

      const currentThemePalette = THEME_PALETTES[stateRef.current.theme] || THEME_PALETTES['cosmic'];

      // Dark cosmos space background with subtle fade for star trails
      ctx.fillStyle = 'rgba(8, 7, 16, 0.25)'; // slight trail
      ctx.fillRect(0, 0, w, h);

      // Draw faint, dreamy space nebula/vignette glow in the center
      const centerGrad = ctx.createRadialGradient(w/2, h/2.3, 50, w/2, h/2.3, Math.max(w, h) * 0.6);
      centerGrad.addColorStop(0, currentThemePalette.bgGlowStart || 'rgba(49, 46, 129, 0.08)');
      centerGrad.addColorStop(0.5, currentThemePalette.bgGlowEnd || 'rgba(88, 28, 135, 0.03)');
      centerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = centerGrad;
      ctx.fillRect(0, 0, w, h);

      // Draw Ambient Twinkling Stars
      stateRef.current.bgStars.forEach(s => {
        s.alpha += Math.sin(time * s.pulse) * 0.01;
        if (s.alpha < 0.1) s.alpha = 0.1;
        if (s.alpha > 0.8) s.alpha = 0.8;
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Periodically generate and draw random shooting star animations
      if (Math.random() < 0.006 && stateRef.current.shootingStars.length < 4) {
        const startX = Math.random() * w;
        const startY = Math.random() * (h * 0.4); // Spawn in top 40%
        // Angle pointing downward: random angle from 25 to 65 degrees down-right or down-left
        const angle = (Math.random() * 40 + 25) * Math.PI / 180;
        // 75% of shooting stars go left-to-right (normal), 25% go right-to-left
        const directionX = Math.random() < 0.75 ? 1 : -1;
        const speed = Math.random() * 10 + 8; // fast motion
        const paletteColors = currentThemePalette.primary.concat(currentThemePalette.secondary);
        const color = paletteColors[Math.floor(Math.random() * paletteColors.length)] || '#ffffff';
        
        stateRef.current.shootingStars.push({
          x: startX,
          y: startY,
          dx: directionX * Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          length: Math.random() * 90 + 50,
          speed: speed,
          size: Math.random() * 1.5 + 1.2,
          alpha: 1.0,
          color: color,
          life: 0,
          maxLife: Math.random() * 40 + 25
        });
      }

      // Update and draw active shooting stars
      stateRef.current.shootingStars = stateRef.current.shootingStars.filter(ss => {
        ss.x += ss.dx;
        ss.y += ss.dy;
        ss.life += 1;

        const progress = ss.life / ss.maxLife;
        ss.alpha = 1.0 - progress;

        if (ss.life >= ss.maxLife || ss.x < -100 || ss.x > w + 100 || ss.y > h + 100) {
          return false;
        }

        // Fading gradient line for the trail
        ctx.beginPath();
        // Point from the tail to the head
        const tailX = ss.x - ss.dx * (ss.length / ss.speed);
        const tailY = ss.y - ss.dy * (ss.length / ss.speed);
        
        const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        // Blend theme color with a hint of white glow for maximum brightness
        grad.addColorStop(0.7, `rgba(${parseInt(ss.color.slice(1, 3), 16) || 255}, ${parseInt(ss.color.slice(3, 5), 16) || 255}, ${parseInt(ss.color.slice(5, 7), 16) || 255}, ${ss.alpha * 0.6})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${ss.alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = ss.size;
        ctx.lineCap = 'round';
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(ss.x, ss.y);
        ctx.stroke();

        // Glowing white nucleus head
        ctx.shadowBlur = 8;
        ctx.shadowColor = ss.color;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = ss.alpha;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, ss.size * 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0; // reset glow

        return true;
      });

      // Handle Manual Rocket Launching
      const rocket = stateRef.current.launchRocket;
      if (rocket) {
        rocket.y += rocket.vy;
        
        // Render rocket body
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
        ctx.fill();

        // Render sparkling flame trail
        rocket.particles.push({
          x: rocket.x,
          y: rocket.y + 4,
          vx: (Math.random() - 0.5) * 2,
          vy: Math.random() * 2 + 1,
          size: Math.random() * 2 + 1,
          alpha: 1,
          color: rocket.color
        });

        rocket.particles.forEach((p, idx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.05;
          if (p.alpha <= 0) {
            rocket.particles.splice(idx, 1);
          } else {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
          }
        });

        // Trigger Explosion at target point
        if (rocket.y <= rocket.targetY) {
          AudioEngine.playExplosion();
          
          // Explode! Spawn local particles
          const numSparkles = 60;
          const sparks = [];
          for (let i = 0; i < numSparkles; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 7 + 2;
            sparks.push({
              x: rocket.x,
              y: rocket.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              alpha: 1.0,
              color: rocket.color,
              size: Math.random() * 2.5 + 1.2,
              decay: Math.random() * 0.02 + 0.015
            });
          }
          stateRef.current.fireworks.push({
            x: rocket.x,
            y: rocket.y,
            color: rocket.color,
            particles: sparks
          });

          // Disperse main letter particles a little bit for a dynamic collision effect!
          stateRef.current.particles.forEach(p => {
            const dx = p.x - rocket.x;
            const dy = p.y - rocket.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
              const push = (1 - dist / 150) * 6;
              p.vx += (dx / dist) * push;
              p.vy += (dy / dist) * push;
            }
          });

          stateRef.current.launchRocket = null;
        }
      }

      // Draw Firework Explosion Particles
      stateRef.current.fireworks.forEach((fw, fIdx) => {
        fw.particles.forEach((p, pIdx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08; // Gravity pulling fireworks down
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            fw.particles.splice(pIdx, 1);
          } else {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
          }
        });

        if (fw.particles.length === 0) {
          stateRef.current.fireworks.splice(fIdx, 1);
        }
      });

      // Draw thin glowing constellation lines connecting clusters of close particles
      const isAntigravity = stateRef.current.isAntigravityFloat;
      // Connect denser nodes when in float mode so they spell out clearly
      const lineDist = isAntigravity ? 56 : 40;
      const stepFilter = isAntigravity ? 4 : 6;
      const selectedParticles = stateRef.current.particles.filter((_, idx) => idx % stepFilter === 0);
      
      for (let i = 0; i < selectedParticles.length; i++) {
        const p1 = selectedParticles[i];
        for (let j = i + 1; j < selectedParticles.length; j++) {
          const p2 = selectedParticles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < lineDist) {
            const alpha = (1 - dist / lineDist) * (isAntigravity ? 0.38 : 0.16);
            const currentThemePalette = THEME_PALETTES[stateRef.current.theme] || THEME_PALETTES['cosmic'];
            ctx.strokeStyle = hexToRgba(currentThemePalette.ambientLineColor, alpha);
            ctx.lineWidth = isAntigravity ? 0.95 : 0.6;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw explicit Astronomical Constellation structural lines
      if (stateRef.current.activeTab === 'astronomy' && stateRef.current.astronomyPreset >= 0) {
        const template = ASTRONOMY_CONSTELLATIONS[stateRef.current.astronomyPreset];
        if (template) {
          const particles = stateRef.current.particles;
          const currentThemePalette = THEME_PALETTES[stateRef.current.theme] || THEME_PALETTES['cosmic'];
          const dynamicContrastColor = getAutoContrastingColor(currentThemePalette.primary[0]);
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2.0;
          template.links.forEach(link => {
            const p1 = particles[link.from];
            const p2 = particles[link.to];
            if (p1 && p2 && p1.isKeyNode && p2.isKeyNode) {
              ctx.strokeStyle = dynamicContrastColor;
              ctx.shadowColor = dynamicContrastColor;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          });
          ctx.shadowBlur = 0; // Reset canvas shadow
        }
      }

      // Render Black Hole / Gravity Singularity if active!
      if (stateRef.current.blackHole.active) {
        const bh = stateRef.current.blackHole;
        bh.rotation += bh.mode === 'supermassive' ? 0.05 : 0.035;

        if (bh.mode === 'supermassive') {
          // --- SUPERMASSIVE GARGANTUA MODE ---
          // 1. Extreme background space warping lensing aura (large radius)
          const lensGlow = ctx.createRadialGradient(bh.x, bh.y, 25, bh.x, bh.y, 140);
          lensGlow.addColorStop(0, 'rgba(0, 0, 0, 1.0)'); // Pitch black core boundary
          lensGlow.addColorStop(0.15, 'rgba(0, 0, 0, 0.95)');
          lensGlow.addColorStop(0.24, 'rgba(236, 72, 153, 0.42)'); // Magenta lensed ring edge
          lensGlow.addColorStop(0.35, 'rgba(99, 102, 241, 0.28)'); // Intense Indigo warping
          lensGlow.addColorStop(0.55, 'rgba(30, 27, 75, 0.12)'); // Soft deep purple bend
          lensGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          
          ctx.fillStyle = lensGlow;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 140, 0, Math.PI * 2);
          ctx.fill();

          // 2. Einstein Ring: "An arch of bending-light"
          // Outer high-contrast lensing arch 1 (vertical looping)
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#d946ef'; // Vibrant pink/magenta
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 44, 48, bh.rotation * 0.1, 0, Math.PI * 2);
          ctx.stroke();

          // Outer high-contrast lensing arch 2 (secondary outer orange halo)
          ctx.shadowColor = '#f59e0b'; // Gold
          ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 55, 58, -bh.rotation * 0.15, 0, Math.PI * 2);
          ctx.stroke();

          // Horizontal equatorial disk (passes directly through / in front)
          ctx.shadowColor = '#6366f1'; // Indigo
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 75, 12, bh.rotation * 0.2, 0, Math.PI * 2);
          ctx.stroke();

          // Warm dust lanes in the horizontal disk
          ctx.shadowBlur = 0; // turn off shadow
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.5)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 85, 14, bh.rotation * 0.2, 0, Math.PI * 2);
          ctx.stroke();

          // 3. Photon Sphere (Intense, brilliant white-gold border immediately hugging the void)
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#ffffff';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 25.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.shadowBlur = 0; // reset

          // 4. Pure pitch-black Event Horizon void
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // --- STANDARD VORTEX MODE ---
          // Draw outer lens distortion ring (gravitational lensing)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 15;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 80, 0, Math.PI * 2);
          ctx.stroke();

          // Accretion disk glow
          const diskGrad = ctx.createRadialGradient(bh.x, bh.y, 12, bh.x, bh.y, 90);
          diskGrad.addColorStop(0, 'rgba(2, 1, 8, 1.0)'); // Dark void
          diskGrad.addColorStop(0.18, 'rgba(255, 95, 0, 0.82)'); // Orange hot ring
          diskGrad.addColorStop(0.35, 'rgba(124, 58, 237, 0.38)'); // Glowing purple dust aura
          diskGrad.addColorStop(0.70, 'rgba(49, 46, 129, 0.06)'); // Deep indigo space bend
          diskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = diskGrad;
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 90, 0, Math.PI * 2);
          ctx.fill();

          // Singular dark void core
          ctx.fillStyle = '#010006';
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Accretion light rings spinning (gives depth and movement)
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 38, 11, bh.rotation, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(244, 63, 94, 0.25)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(bh.x, bh.y, 48, 15, -bh.rotation * 0.7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw Core Antigravity Constellation Particles
      const mouse = stateRef.current.mouse;
      const rippleRadius = 140;
      const rippleStrength = 1.8;

      stateRef.current.particles.forEach(p => {
        // 1. Spring-like gravity towards mapped text target coordinates
        if (p.targetX !== null && p.targetY !== null) {
          let tx = p.targetX;
          let ty = p.targetY;

          // If float mode is active, orbital floating offsets keep them connected but drifting in clouds
          if (stateRef.current.isAntigravityFloat) {
            const floatRadius = 24;
            const speedScale = 0.5;
            tx += Math.sin(time * speedScale + p.id * 0.12) * floatRadius;
            ty += Math.cos(time * (speedScale * 0.95) + p.id * 0.12) * floatRadius;
          }

          const dx = tx - p.x;
          const dy = ty - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 0.1) {
            // Lighter strength when floating to allow beautiful loose fluid constellations
            const strength = (stateRef.current.isAntigravityFloat ? 0.005 : 0.018) * stateRef.current.gravityStrength;
            p.vx += dx * strength;
            p.vy += dy * strength;
          }
        }

        // 2. Antigravity Mouse Ripple / Push away
        if (mouse.x !== null && mouse.y !== null) {
          const pdx = p.x - mouse.x;
          const pdy = p.y - mouse.y;
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy);

          if (pdist < rippleRadius) {
            const force = (1 - pdist / rippleRadius) * rippleStrength;
            // Push away instantly
            p.vx += (pdx / (pdist || 1)) * force * 1.5;
            p.vy += (pdy / (pdist || 1)) * force * 1.5;
          }

          // Strict reverse magnetic field of 0.6 inches (approx 48px radius) to keep space perfectly clean
          const magneticRadius = 48;
          if (pdist < magneticRadius) {
            const pushFactor = (magneticRadius - pdist) / magneticRadius;
            p.vx += (pdx / (pdist || 1)) * pushFactor * 14;
            p.vy += (pdy / (pdist || 1)) * pushFactor * 14;
            // Shift position directly to enforce pristine clearing
            p.x += (pdx / (pdist || 1)) * (magneticRadius - pdist) * 0.9;
            p.y += (pdy / (pdist || 1)) * (magneticRadius - pdist) * 0.9;
          }
        }

        // 2.5. Cosmic Black Hole Gravitational singularity pull!
        if (stateRef.current.blackHole.active) {
          const bh = stateRef.current.blackHole;
          const dx = bh.x - p.x;
          const dy = bh.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const horizonDist = bh.mode === 'supermassive' ? 27 : 20;

          if (dist < horizonDist) {
            // Sucked into the singularity event horizon! Re-spawns at a random border
            if (Math.random() < 0.12) {
              const angle = Math.random() * Math.PI * 2;
              const borderDist = Math.max(w, h) * 0.7;
              p.x = bh.x + Math.cos(angle) * borderDist;
              p.y = bh.y + Math.sin(angle) * borderDist;
              p.vx = (Math.random() - 0.5) * 4;
              p.vy = (Math.random() - 0.5) * 4;
            }
          } else {
            // Gravity pull towards center
            const pullMultiplier = bh.mode === 'supermassive' ? 1.35 : 0.58;
            const pullRange = bh.mode === 'supermassive' ? 150 : 100;
            const pullForce = pullMultiplier * (pullRange / dist);
            p.vx += (dx / dist) * pullForce;
            p.vy += (dy / dist) * pullForce;

            // Orbital spin around center
            const spinMultiplier = bh.mode === 'supermassive' ? 1.85 : 0.82;
            const spinRange = bh.mode === 'supermassive' ? 85 : 60;
            const spinForce = spinMultiplier * (spinRange / dist);
            p.vx += (-dy / dist) * spinForce;
            p.vy += (dx / dist) * spinForce;
          }
        }

        // 3. Orbital Drift/Zero-Gravity Wobble
        // Makes the stars float organically like a real constellation in a nebula
        const wobbleSpeed = stateRef.current.isAntigravityFloat ? 0.20 : 0.03;
        p.vx += Math.sin(time * p.pulseSpeed + p.id) * wobbleSpeed;
        p.vy += Math.cos(time * p.pulseSpeed * 0.9 + p.id) * wobbleSpeed;

        // Apply friction/drag so they settle into nice positions
        // In antigravity float mode, drag is much less (0.985) to allow beautiful perpetual floating drift!
        const drag = stateRef.current.isAntigravityFloat ? 0.985 : 0.88;
        p.vx *= drag;
        p.vy *= drag;

        // Apply velocities
        p.x += p.vx;
        p.y += p.vy;

        // Constrain to boundaries with soft bounce
        if (p.x < 0) { p.x = 0; p.vx *= -0.5; }
        if (p.x > w) { p.x = w; p.vx *= -0.5; }
        if (p.y < 0) { p.y = 0; p.vy *= -0.5; }
        if (p.y > h) { p.y = h; p.vy *= -0.5; }

        // Twinkle particle alpha slightly for cinematic stellar glow
        const alphaPulse = Math.sin(time * 0.5 + p.id) * 0.12;
        const currentAlpha = Math.max(0.2, Math.min(1.0, p.baseAlpha + alphaPulse));

        // Draw glowing particle star
        ctx.globalAlpha = currentAlpha;
        
        if (p.isKeyNode) {
          const size = p.keyNodeSize || 4.0;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
          ctx.fill();

          // Shining white star halo glow
          ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, size * 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Elegant label next to the key star
          if (p.label) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.font = '700 9px "JetBrains Mono", "Fira Code", monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.label, p.x + size + 5, p.y);
          }
        } else {
          // Double-layered particle shader glow
          const pSize = stateRef.current.particleSize;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, pSize, 0, Math.PI * 2);
          ctx.fill();

          // Outer shader-glow aura (slightly larger, translucent)
          ctx.fillStyle = p.color;
          ctx.globalAlpha = currentAlpha * 0.35;
          ctx.beginPath();
          ctx.arc(p.x, p.y, pSize * 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = currentAlpha;
        }

        // High-end sparkler flare glow for a subset of particles
        if (p.id % 24 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = currentAlpha * 0.6;
          ctx.fillRect(p.x - 2, p.y - 0.5, 4, 1);
          ctx.fillRect(p.x - 0.5, p.y - 2, 1, 4);
        }
      });

      // A. Draw Dynamic Family Contact Stars (Only in Contacts tab)
      if (stateRef.current.activeTab === 'contacts') {
        const contactsList = stateRef.current.contacts || [];
        const cx = w / 2;
        const cy = h / 2.3;

        // Draw glowing Family central Hub Anchor
        if (contactsList.length > 0) {
          const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 32);
          coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
          coreGrad.addColorStop(0.3, 'rgba(236, 72, 153, 0.22)'); // Pink hub glow
          coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, 32, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = '700 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText("FAMILY CORE", cx, cy);
        }

        contactsList.forEach((contact, idx) => {
          // Each contact gets its own concentric orbital track
          const orbitalRadius = 75 + idx * 24;
          const orbitalSpeed = 0.08 / (1 + idx * 0.15); // Outer rings orbit slower
          const angle = time * orbitalSpeed + idx * (Math.PI * 2 / Math.max(1, contactsList.length));

          const starX = cx + Math.cos(angle) * orbitalRadius;
          const starY = cy + Math.sin(angle) * orbitalRadius;

          // Draw orbital track ring
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(cx, cy, orbitalRadius, 0, Math.PI * 2);
          ctx.stroke();

          // Draw delicate pink binding thread from center to orbiting star
          ctx.strokeStyle = 'rgba(236, 72, 153, 0.2)';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(starX, starY);
          ctx.stroke();

          // Draw orbiting stardust glow sphere
          const pulseGlow = 7 + Math.sin(time * 3 + idx) * 3;
          const nodeGrad = ctx.createRadialGradient(starX, starY, 0, starX, starY, pulseGlow);
          nodeGrad.addColorStop(0, '#ffffff');
          nodeGrad.addColorStop(0.25, '#f43f5e'); // Beautiful rose stardust
          nodeGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
          ctx.fillStyle = nodeGrad;
          ctx.beginPath();
          ctx.arc(starX, starY, pulseGlow, 0, Math.PI * 2);
          ctx.fill();

          // Bright hot white core star
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(starX, starY, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Labels
          ctx.shadowBlur = 4;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';

          ctx.fillStyle = '#ffffff';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(contact.name, starX, starY - 8);

          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.font = '500 7px "JetBrains Mono", monospace';
          ctx.textBaseline = 'top';
          ctx.fillText(contact.info, starX, starY + 8);

          ctx.shadowBlur = 0; // Reset shadow
        });
      }

      // B. Draw Reverse Magnetic Field HUD at cursor location (Centering stacked text)
      if (mouse.x !== null && mouse.y !== null) {
        const mx = mouse.x;
        const my = mouse.y;
        const radius = 48; // 0.6 inch radius ~ 1.2 inch diameter

        // 1. Draw dashed interactive magnetic field ring
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = stateRef.current.theme === 'gold'
          ? 'rgba(251, 191, 36, 0.5)'
          : stateRef.current.theme === 'aurora'
          ? 'rgba(5, 242, 199, 0.5)'
          : 'rgba(139, 92, 246, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]); // Dashed style
        ctx.beginPath();
        ctx.arc(mx, my, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]); // Reset line dash

        // Central crosshairs target
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // 2. Render stacked centered text "Kurt's Orbit"
        ctx.globalAlpha = 0.95;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.shadowBlur = 6;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';

        // Roboto Serif, weight 100, Italic style
        ctx.font = 'italic 100 13px "Roboto Serif", serif';

        // Top line: Kurt's
        ctx.fillStyle = '#ffffff';
        ctx.fillText("Kurt's", mx, my - 7);

        // Bottom line: Orbit (deep pink/gold theme accent)
        ctx.fillStyle = stateRef.current.theme === 'gold' ? '#fbbf24' : '#f43f5e';
        ctx.fillText("Orbit", mx, my + 7);

        ctx.shadowBlur = 0; // Reset shadow
      }

      ctx.globalAlpha = 1.0;
      animFrameId = requestAnimationFrame(render);
    };

    render();

    // Cleanup
    return () => {
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  // Track Mouse Move & Touches for Ripple Interaction
  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    stateRef.current.mouse.x = x;
    stateRef.current.mouse.y = y;

    // Move black hole if active and user is clicking/dragging
    if (stateRef.current.blackHole.active && (e.buttons === 1 || stateRef.current.mouse.down)) {
      stateRef.current.blackHole.x = x;
      stateRef.current.blackHole.y = y;
    }
  };

  const handleMouseLeave = () => {
    stateRef.current.mouse.x = null;
    stateRef.current.mouse.y = null;
    stateRef.current.mouse.down = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas || e.touches.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;
    stateRef.current.mouse.x = x;
    stateRef.current.mouse.y = y;

    // Move black hole if active on touch drag
    if (stateRef.current.blackHole.active) {
      stateRef.current.blackHole.x = x;
      stateRef.current.blackHole.y = y;
    }
  };

  const handleTouchEnd = () => {
    stateRef.current.mouse.x = null;
    stateRef.current.mouse.y = null;
  };

  // Launch initial rocket if we just transitioned
  useEffect(() => {
    if (initialLaunch) {
      setTimeout(() => {
        // Blast off in the center
        triggerManualFirework(stateRef.current.width / 2, stateRef.current.height * 0.42);
      }, 500);
    }
  }, [initialLaunch]);

  return (
    <div className="relative w-full h-full flex flex-col md:flex-row bg-[#080710] font-sans overflow-hidden text-white">
      
      {/* 1. Main Interaction Canvas Sandbox */}
      <div 
        ref={containerRef}
        className="relative flex-1 h-[60%] md:h-full cursor-crosshair group overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={() => { stateRef.current.mouse.down = true; }}
        onMouseUp={() => { stateRef.current.mouse.down = false; }}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => {
          // Launch a firework where the user clicked, or move the Black Hole if active!
          const rect = canvasRef.current?.getBoundingClientRect();
          if (rect) {
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            if (isBlackHoleActive) {
              stateRef.current.blackHole.x = clickX;
              stateRef.current.blackHole.y = clickY;
            } else {
              triggerManualFirework(clickX, clickY);
            }
          }
        }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

        {/* Elegant drifting serif background text overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center z-0">
          <motion.div
            animate={{
              x: [-40, 40, -40],
              y: [-20, 20, -20],
              rotate: [-2, 2, -2],
            }}
            transition={{
              duration: 32,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="text-center select-none px-4"
          >
            <h2 className="font-serif italic font-extralight text-2xl sm:text-3xl md:text-5xl lg:text-6xl text-white/[0.04] tracking-[0.22em] leading-relaxed uppercase">
              Happy Birthday Kurt
            </h2>
            <div className="flex justify-center items-center gap-3 mt-2 sm:mt-3">
              <span className="w-8 sm:w-12 h-[1px] bg-amber-500/[0.04]" />
              <p className="font-serif italic font-light text-[9px] sm:text-[11px] text-amber-500/[0.07] tracking-[0.32em] uppercase">
                With Love & Honor
              </p>
              <span className="w-8 sm:w-12 h-[1px] bg-amber-500/[0.04]" />
            </div>
          </motion.div>
        </div>



        {/* Interactive Floating Sparkle Hint */}
        <AnimatePresence>
          {showInstructions && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 bg-black/75 backdrop-blur-lg border border-indigo-500/20 px-4 py-2.5 rounded-full flex items-center gap-2 max-w-sm pointer-events-auto"
            >
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              <p className="text-xs text-gray-200 leading-none">
                Hover/drag near text to scatter stars! They reform like magic.
              </p>
              <button 
                onClick={(e) => { e.stopPropagation(); setShowInstructions(false); }} 
                className="text-[10px] text-indigo-300 hover:text-white font-bold ml-2 underline cursor-pointer"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>


      </div>

      {/* 2. Control Dashboard Sidebar */}
      <div className="w-full md:w-[350px] bg-[#0c0a18]/90 border-t md:border-t-0 md:border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto shrink-0 z-20 backdrop-blur-xl">
        
        {/* Header / Brand */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-lg font-serif tracking-wide text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                Kurt's Starry Sky
              </h1>
              <p className="text-[11px] text-gray-400 font-mono mt-0.5">Antigravity Star Simulation</p>
            </div>
            
            <div className="flex gap-1">
              {/* Install App */}
              <button
                onClick={() => {
                  AudioEngine.playChime(500);
                  setIsInstallModalOpen(true);
                }}
                className="p-2 bg-indigo-500/10 border border-indigo-500/25 hover:border-indigo-500/50 hover:bg-indigo-500/20 rounded-lg text-indigo-300 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                title="Install App Mode"
              >
                <Download className="w-4 h-4" />
              </button>
              {/* Sound Toggle */}
              <button
                onClick={toggleMute}
                className="p-2 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-gray-300 hover:text-white transition-all"
                title={isMuted ? "Unmute sound" : "Mute sound"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-green-400" />}
              </button>
              {/* Restart */}
              <button
                onClick={onBackToIntro}
                className="p-2 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-gray-300 hover:text-white transition-all"
                title="Back to Cincinnati street"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <hr className="border-white/10 my-1" />

          {/* Mode Tabs: Words vs Real Stars vs Contacts */}
          <div className="flex bg-white/5 p-1 rounded-xl gap-1 mt-1 border border-white/5">
            <button
              onClick={() => {
                setActiveTab('word');
                stateRef.current.activeTab = 'word';
                applyPreset(0);
                AudioEngine.playChime(450);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                activeTab === 'word'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              ✍️ Words
            </button>
            <button
              onClick={() => {
                setActiveTab('astronomy');
                stateRef.current.activeTab = 'astronomy';
                updateAstronomyTargets(0);
                AudioEngine.playChime(650);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                activeTab === 'astronomy'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              ✨ Astro
            </button>
            <button
              onClick={() => {
                setActiveTab('contacts');
                stateRef.current.activeTab = 'contacts';
                updateContactsNebulaTargets();
                AudioEngine.playChime(800);
              }}
              className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${
                activeTab === 'contacts'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              📞 Contacts
            </button>
          </div>

          {/* Conditional Presets Display */}
          {activeTab === 'word' ? (
            <div className="flex flex-col gap-3">
              {/* Preset Words Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-300 font-bold">Preset Words</span>
                <div className="grid grid-cols-2 gap-2">
                  {presets.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => applyPreset(idx)}
                      className={`py-2 px-3 text-xs rounded-xl border font-medium text-left transition-all ${
                        activePreset === idx
                          ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                          : 'bg-white/5 border-white/10 hover:border-white/20 text-gray-300 hover:text-white'
                      }`}
                    >
                      <span className="block font-sans font-bold">{p}</span>
                      <span className="text-[9px] text-gray-400 font-mono">Word #{idx+1}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Custom Spell Caster */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-300 font-bold">Cast Custom Star Word</span>
                {isEditingCustom ? (
                  <form onSubmit={handleCustomSubmit} className="flex gap-2">
                    <input
                      type="text"
                      maxLength={12}
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Type e.g. UNCLE"
                      className="flex-1 bg-white/5 border border-indigo-500/30 focus:border-indigo-400 rounded-lg px-3 py-2 text-xs text-white focus:outline-none uppercase font-bold"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-lg transition-all"
                      title="Send word to sky"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setIsEditingCustom(true)}
                    className="w-full py-2 px-3 bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/40 rounded-xl flex items-center justify-between text-xs text-indigo-200 transition-all cursor-pointer font-bold"
                  >
                    <span className="flex items-center gap-1.5"><Edit3 className="w-3.5 h-3.5" /> Spell your own message...</span>
                    <span className="text-[9px] font-mono bg-indigo-500/20 px-1.5 py-0.5 rounded text-indigo-300">Try it!</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeTab === 'astronomy' ? (
            <div className="flex flex-col gap-3">
              {/* Toggle Selector Title Bar */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-300 font-bold flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-indigo-400 animate-spin-slow" />
                  Select Star Pattern
                </span>
                
                <button
                  onClick={() => setIsAstroMenuOpen(!isAstroMenuOpen)}
                  className="text-[10px] font-mono text-indigo-300 hover:text-white flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg transition-all cursor-pointer"
                >
                  {isAstroMenuOpen ? "Collapse Menu" : "Expand Menu"}
                  {isAstroMenuOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {isAstroMenuOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="overflow-hidden flex flex-col gap-2.5"
                  >
                    {/* Category Tabs inside Toggle Menu */}
                    <div className="flex flex-wrap gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                      {(['all', 'myths', 'ladles', 'galaxies', 'legacy'] as const).map((cat) => {
                        const labels: Record<string, string> = {
                          all: 'All',
                          myths: 'Myths',
                          ladles: 'Ladles',
                          galaxies: 'Galaxies',
                          legacy: 'Legacy'
                        };
                        return (
                          <button
                            key={cat}
                            onClick={() => {
                              setSelectedCategory(cat);
                              AudioEngine.playChime(500);
                            }}
                            className={`px-2 py-1 text-[9px] font-mono font-bold rounded-lg transition-all capitalize cursor-pointer ${
                              selectedCategory === cat
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            {labels[cat]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Filtered Grid of Patterns */}
                    <div className="grid grid-cols-1 gap-1.5 max-h-[185px] overflow-y-auto pr-1">
                      {ASTRONOMY_CONSTELLATIONS.map((c, idx) => {
                        // Categorize
                        let itemCat: 'myths' | 'ladles' | 'legacy' | 'galaxies' = 'myths';
                        if (c.name.includes("Heart")) itemCat = 'legacy';
                        else if (c.name.includes("Dipper") || c.name.includes("Bear") || c.name.includes("Ursa")) itemCat = 'ladles';
                        else if (c.name.includes("Galaxy") || c.name.includes("Andromeda")) itemCat = 'galaxies';

                        // Filter check
                        if (selectedCategory !== 'all' && selectedCategory !== itemCat) return null;

                        const isSelected = astronomyPreset === idx;
                        return (
                          <button
                            key={idx}
                            onClick={() => updateAstronomyTargets(idx)}
                            className={`py-2 px-2.5 text-xs rounded-xl border font-medium text-left flex items-center gap-3 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                                : 'bg-white/5 border-white/10 hover:border-white/20 text-gray-300 hover:text-white'
                            }`}
                          >
                            {/* SVG Mini Blueprint Preview */}
                            <svg className="w-10 h-10 bg-black/50 border border-white/10 rounded-lg shrink-0 overflow-visible p-1" viewBox="-0.5 -0.5 1 1">
                              {/* Links */}
                              {c.links.map((link, lidx) => {
                                const from = c.stars[link.from];
                                const to = c.stars[link.to];
                                if (!from || !to) return null;
                                return (
                                  <line
                                    key={`l-${lidx}`}
                                    x1={from.x}
                                    y1={from.y}
                                    x2={to.x}
                                    y2={to.y}
                                    stroke="rgba(129, 140, 248, 0.45)"
                                    strokeWidth="0.04"
                                  />
                                );
                              })}
                              {/* Stars */}
                              {c.stars.map((star, sidx) => (
                                <circle
                                  key={`s-${sidx}`}
                                  cx={star.x}
                                  cy={star.y}
                                  r={star.label ? 0.05 : 0.03}
                                  fill={star.label ? "#ffffff" : "#94a3b8"}
                                />
                              ))}
                            </svg>

                            <div className="flex-1 flex flex-col min-w-0">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-sans font-bold truncate text-gray-200">{c.name}</span>
                                {idx === 0 && <span className="text-[7.5px] bg-pink-500/20 border border-pink-500/30 text-pink-300 px-1 py-0.2 rounded font-mono shrink-0">FAMILY</span>}
                              </div>
                              <span className="text-[9px] text-gray-400 font-mono truncate">{c.latinName || 'Constellation'} • {c.stars.length} stars</span>
                            </div>

                            <span className={`text-[12px] shrink-0 transition-all ${isSelected ? 'scale-125 rotate-12 text-yellow-400' : 'text-gray-600 opacity-60'}`}>⭐</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Selected Pattern Blueprint Panel */}
              {astronomyPreset >= 0 && ASTRONOMY_CONSTELLATIONS[astronomyPreset] && (
                <div className="bg-indigo-950/20 border border-indigo-500/15 p-3 rounded-xl flex flex-col gap-2 relative mt-0.5">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col text-left">
                      <span className="text-[12px] font-sans font-bold text-white flex items-center gap-1">
                        🚀 {ASTRONOMY_CONSTELLATIONS[astronomyPreset].name}
                      </span>
                      <span className="text-[9px] text-indigo-300 font-mono uppercase tracking-wider">
                        {ASTRONOMY_CONSTELLATIONS[astronomyPreset].latinName}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => updateAstronomyTargets(astronomyPreset)}
                      className="text-[8px] uppercase tracking-wider font-bold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white px-2 py-1 rounded transition-all cursor-pointer shadow-sm"
                      title="Regenerate this specific pattern now"
                    >
                      ⚡ Re-generate
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-gray-300 leading-normal text-left">
                    {ASTRONOMY_CONSTELLATIONS[astronomyPreset].description}
                  </p>
                  
                  <div className="flex gap-2 border-t border-white/5 pt-2 mt-1 justify-between text-[9px] font-mono text-gray-400">
                    <span>Stars Count: <strong className="text-white">{ASTRONOMY_CONSTELLATIONS[astronomyPreset].stars.length}</strong></span>
                    <span>Corridors: <strong className="text-white">{ASTRONOMY_CONSTELLATIONS[astronomyPreset].links.length}</strong></span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-pink-400 font-bold">Family Contacts Network</span>
              
              {/* Dynamic Add Contact Form */}
              <form onSubmit={handleAddContact} className="flex flex-col gap-2 bg-pink-950/15 p-3 rounded-xl border border-pink-500/20">
                <span className="text-[8px] uppercase tracking-wider text-pink-300 font-bold font-mono">Create Orbital Star Node</span>
                <div className="flex flex-col gap-1.5">
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="Name e.g. Greg L."
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 font-bold"
                  />
                  <input
                    type="text"
                    maxLength={25}
                    value={newContactInfo}
                    onChange={(e) => setNewContactInfo(e.target.value)}
                    placeholder="Email/Phone e.g. greg@l.com"
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] text-white placeholder-gray-500 focus:outline-none focus:border-pink-500 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-pink-600 hover:bg-pink-500 active:bg-pink-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1 shadow-md shadow-pink-600/15 cursor-pointer"
                >
                  ✨ Launch Contact Node
                </button>
              </form>

              {/* Contacts Ring List with dynamic deletes */}
              <div className="flex flex-col gap-1.5 max-h-[145px] overflow-y-auto pr-1">
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex justify-between items-center bg-white/5 border border-white/5 px-2.5 py-1.5 rounded-lg text-xs hover:border-pink-500/20 transition-all"
                  >
                    <div className="flex flex-col text-left">
                      <span className="font-sans font-bold text-gray-200">{c.name}</span>
                      <span className="text-[9px] text-gray-400 font-mono">{c.info}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveContact(c.id)}
                      className="p-1 text-gray-400 hover:text-red-400 hover:scale-110 transition-all cursor-pointer font-bold text-[10px]"
                      title="De-orbit Node"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Antigravity Controls Card */}
          <div className="bg-indigo-500/5 border border-indigo-500/10 p-3 rounded-2xl flex flex-col gap-2 mt-1">
            <div className="flex flex-col text-left">
              <span className="text-[9px] uppercase font-mono tracking-widest text-indigo-400 font-extrabold flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Antigravity Drift Engine
              </span>
              <span className="text-[10px] text-gray-400 leading-tight">
                Allow star particles to drift weightlessly while staying bonded to their constellation paths.
              </span>
            </div>
            
            <div className="flex gap-1.5 mt-1">
              <button
                onClick={triggerParticleBlast}
                className="flex-1 py-1.5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-[9px] flex items-center justify-center gap-1 uppercase transition-all cursor-pointer shadow-md"
              >
                💥 Particle Blast
              </button>
              
              <button
                onClick={() => {
                  AudioEngine.playChime(400);
                  setIsAntigravityFloat(!isAntigravityFloat);
                }}
                className={`flex-1 py-1.5 px-2 font-bold rounded-lg text-[9px] flex items-center justify-center gap-1 uppercase transition-all cursor-pointer border ${
                  isAntigravityFloat 
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200 shadow-inner' 
                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                }`}
              >
                🌀 {isAntigravityFloat ? "Float ACTIVE" : "Float Mode"}
              </button>
            </div>
          </div>

          {/* Color Nebula Theme Selection */}
          <div className="flex flex-col gap-2 mt-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-300 font-bold">Nebula Color Theme</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(Object.keys(PALETTES) as ThemeType[]).map((themeName) => {
                const paletteDef = THEME_PALETTES[themeName];
                return (
                  <button
                    key={themeName}
                    onClick={() => {
                      setCurrentTheme(themeName);
                      // Update active particles to immediately take new colors
                      const particles = stateRef.current.particles;
                      particles.forEach(p => {
                        // Key nodes remain bright white
                        if (!p.isKeyNode) {
                          p.color = getRandomColorFromTheme(themeName);
                        }
                      });
                    }}
                    className={`py-2 px-1 rounded-lg border flex flex-col items-center gap-1.5 transition-all text-[9px] font-mono capitalize cursor-pointer ${
                      currentTheme === themeName
                        ? 'bg-white/10 border-indigo-400 text-white shadow-[0_0_8px_rgba(129,140,248,0.2)]'
                        : 'bg-white/5 border-white/5 hover:border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {/* Visual Preview Dots featuring Primary, Secondary, and Tertiary contrasting colors */}
                    <div className="flex gap-1">
                      <div className="w-2.5 h-2.5 rounded-full shadow-inner border border-white/10" style={{ backgroundColor: paletteDef.primary[0] }} title="Primary Color" />
                      <div className="w-2.5 h-2.5 rounded-full shadow-inner border border-white/10" style={{ backgroundColor: paletteDef.secondary[0] }} title="Secondary Color" />
                      <div className="w-2.5 h-2.5 rounded-full shadow-inner border border-yellow-400/40" style={{ backgroundColor: paletteDef.tertiary[0] }} title="Contrasting Accent Color" />
                    </div>
                    {themeName.replace('-', ' ')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sliders / Advanced Physics Parameters */}
        <div className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[10px] uppercase font-mono tracking-wider text-gray-400">
              <span>Gravity Pull (Settling)</span>
              <span className="text-indigo-400 font-bold">{gravityStrength.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={gravityStrength}
              onChange={(e) => setGravityStrength(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[10px] uppercase font-mono tracking-wider text-gray-400">
              <span>Star Particle Size</span>
              <span className="text-indigo-400 font-bold">{particleSize.toFixed(1)}px</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="4.0"
              step="0.2"
              value={particleSize}
              onChange={(e) => setParticleSize(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-[10px] uppercase font-mono tracking-wider text-gray-400">
              <span>Star Particle Density</span>
              <span className="text-indigo-400 font-bold">{particleCount} stars</span>
            </div>
            <input
              type="range"
              min="400"
              max="2200"
              step="100"
              value={particleCount}
              onChange={(e) => adjustParticlePool(parseInt(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Cosmic Upgrade: Black Hole Singularity */}
          <div className="flex flex-col gap-3 bg-gradient-to-r from-purple-950/25 to-black/40 border border-purple-500/20 p-3 rounded-xl mt-1">
            <div className="flex justify-between items-center">
              <div className="flex flex-col text-left">
                <span className="text-[10px] uppercase font-mono tracking-wider text-purple-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                  🌀 Cosmic Singularity
                </span>
                <span className="text-[9px] text-gray-400 leading-tight">
                  Drag/click the black hole to swallow stars in a gravitational vortex!
                </span>
              </div>
              <button
                onClick={() => {
                  AudioEngine.playChime(350);
                  setIsBlackHoleActive(!isBlackHoleActive);
                }}
                className={`py-1.5 px-3 rounded-lg text-[10px] font-bold uppercase transition-all ${
                  isBlackHoleActive
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400'
                    : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                }`}
              >
                {isBlackHoleActive ? 'ACTIVE' : 'VOID'}
              </button>
            </div>

            {/* Variety / Stage Selector */}
            {isBlackHoleActive && (
              <div className="flex flex-col gap-1.5 pt-1.5 border-t border-purple-500/10 text-left">
                <span className="text-[8.5px] uppercase font-mono text-purple-300/70 tracking-wider font-bold">
                  Variety / Gravity Stage:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      AudioEngine.playChime(250);
                      setBlackHoleMode('standard');
                    }}
                    className={`py-1 px-2 rounded font-mono text-[9px] font-bold border transition-all ${
                      blackHoleMode === 'standard'
                        ? 'bg-amber-600/30 text-amber-300 border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
                        : 'bg-black/40 text-gray-500 border-transparent hover:text-gray-300'
                    }`}
                  >
                    🪐 Vortex Void
                  </button>
                  <button
                    onClick={() => {
                      AudioEngine.playChime(500);
                      setBlackHoleMode('supermassive');
                    }}
                    className={`py-1 px-2 rounded font-mono text-[9px] font-bold border transition-all ${
                      blackHoleMode === 'supermassive'
                        ? 'bg-purple-600/30 text-purple-300 border-purple-500/50 shadow-[0_0_8px_rgba(168,85,247,0.15)]'
                        : 'bg-black/40 text-gray-500 border-transparent hover:text-gray-300'
                    }`}
                  >
                    🕳️ Gargantua Lens
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="text-center text-[10px] text-gray-500 font-mono leading-relaxed mt-2 bg-black/20 p-2.5 border border-white/5 rounded-lg">
            Created for **Kurt's Birthday** 🎂
            <br />
            Particles float with active orbital physics. Double-tap/click anywhere to blast fireworks!
          </div>
        </div>
      </div>

      {/* PWA Installation & Access Modal */}
      <InstallAppModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
    </div>
  );
}
