import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const DESKTOP_WIDTH = 1280;

/**
 * Renders children inside an <iframe> so Tailwind's responsive breakpoints react to
 * the PREVIEW width (390px phone / 1280px desktop), not the organizer's browser width.
 * The app's stylesheets are cloned into the iframe (and kept in sync), then React
 * renders into it through a portal — so the preview updates live as you type.
 */
export function FramePreview({ device = 'desktop', children }) {
  const frameRef = useRef(null);
  const boxRef = useRef(null);
  const [mountNode, setMountNode] = useState(null);
  const [box, setBox] = useState({ w: 800, h: 600 });

  useEffect(() => {
    const doc = frameRef.current.contentDocument;
    doc.open();
    doc.write('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"></body></html>');
    doc.close();

    const clone = (node) => {
      if (node.tagName === 'STYLE' || (node.tagName === 'LINK' && node.rel === 'stylesheet')) doc.head.appendChild(node.cloneNode(true));
    };
    document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach(clone);
    // Fonts chosen in the builder and Vite HMR add new <link>/<style> tags later.
    const observer = new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach(clone)));
    observer.observe(document.head, { childList: true });

    setMountNode(doc.body);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, []);

  const mobile = device === 'mobile';
  const width = mobile ? 390 : DESKTOP_WIDTH;
  const scale = Math.min(1, (box.w - (mobile ? 0 : 0)) / width);
  const height = mobile ? Math.min(box.h - 24, 844) : box.h / scale;

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-hidden">
      <div
        className={mobile ? 'mx-auto mt-3 overflow-hidden rounded-[2.2rem] shadow-2xl ring-[10px] ring-neutral-800' : 'origin-top-left'}
        style={mobile ? { width, height } : { width, height, transform: `scale(${scale})` }}
      >
        <iframe ref={frameRef} title="Live preview" className="h-full w-full border-0 bg-white" style={{ width, height }} />
      </div>
      {mountNode && createPortal(children, mountNode)}
    </div>
  );
}
