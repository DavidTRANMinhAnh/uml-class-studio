import type { Theme } from '../types/uml';

/** Couleurs utilisées dans le SVG (valeurs concrètes pour que l'export image soit fidèle). */
export const CANVAS_COLORS: Record<Theme, { bg: string; stroke: string; text: string; selected: string; halo: string }> = {
  light: { bg: '#f8fafc', stroke: '#334155', text: '#334155', selected: '#6366f1', halo: '#f8fafc' },
  dark: { bg: '#0b1120', stroke: '#cbd5e1', text: '#e2e8f0', selected: '#818cf8', halo: '#0b1120' },
};
