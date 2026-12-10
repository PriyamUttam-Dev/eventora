import { RADII } from '../../lib/constants';

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isDark = (hex = '#FFFFFF') => luminance(hex) < 0.35;

/** Picks white or near-black text for a coloured background (button labels etc.). */
export const readableOn = (hex) => (luminance(hex) > 0.45 ? '#0F172A' : '#FFFFFF');

/**
 * The organizer's theme becomes CSS custom properties on the page wrapper, so every
 * section just uses var(--ev-primary) etc. The same component therefore renders the
 * live preview in the builder and the real public page.
 */
export function themeVars(theme = {}) {
  const t = {
    primaryColor: '#2F6BFF',
    accentColor: '#FF6B4A',
    backgroundColor: '#FFFFFF',
    textColor: '#0F172A',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Inter',
    radius: 'soft',
    ...theme,
  };
  const dark = isDark(t.backgroundColor);
  const radius = RADII.find((r) => r.value === t.radius)?.px ?? 14;
  return {
    '--ev-primary': t.primaryColor,
    '--ev-primary-soft': `${t.primaryColor}1F`,
    '--ev-on-primary': readableOn(t.primaryColor),
    '--ev-accent': t.accentColor,
    '--ev-accent-soft': `${t.accentColor}24`,
    '--ev-bg': t.backgroundColor,
    '--ev-surface': dark ? '#FFFFFF0D' : '#FFFFFF',
    '--ev-tint': dark ? '#FFFFFF08' : `${t.primaryColor}0A`,
    '--ev-text': t.textColor,
    '--ev-muted': `${t.textColor}B3`,
    '--ev-border': `${t.textColor}1A`,
    '--ev-radius': `${radius}px`,
    '--ev-radius-sm': `${Math.min(radius, 12)}px`,
    '--ev-heading': `"${t.headingFont}", system-ui, sans-serif`,
    '--ev-body': `"${t.bodyFont}", system-ui, sans-serif`,
    backgroundColor: t.backgroundColor,
    color: t.textColor,
    fontFamily: `"${t.bodyFont}", system-ui, sans-serif`,
    colorScheme: dark ? 'dark' : 'light',
  };
}

/** Only allow http(s), mailto, tel and our own /uploads in links and images. */
export function safeUrl(url) {
  if (!url) return '';
  const u = String(url).trim();
  return /^(https?:\/\/|\/uploads\/|mailto:|tel:)/i.test(u) ? u : '';
}

export function youtubeEmbed(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  const v = String(url || '').match(/vimeo\.com\/(\d+)/);
  return v ? `https://player.vimeo.com/video/${v[1]}` : '';
}
