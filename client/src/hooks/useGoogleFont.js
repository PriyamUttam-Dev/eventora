import { useEffect } from 'react';

const loaded = new Set(['Plus Jakarta Sans']);

/** Injects a Google Fonts <link> the first time a font is used on a landing page. */
export function useGoogleFonts(fonts) {
  const key = fonts.filter(Boolean).join('|');
  useEffect(() => {
    for (const font of key.split('|')) {
      if (!font || loaded.has(font)) continue;
      loaded.add(font);
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font).replace(/%20/g, '+')}:wght@400;500;600;700;800&display=swap`;
      document.head.appendChild(link);
    }
  }, [key]);
}
