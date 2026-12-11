import { useRef } from 'react';
import usePortfolioFrame from '../hooks/usePortfolioFrame.js';

/**
 * Loads the original portfolio document without rewriting its animation code.
 * Keeping the original page in its own document preserves its styles, canvas,
 * scroll observers, modal interactions, and responsive process animation.
 */
export default function PortfolioFrame() {
  const frameRef = useRef(null);
  usePortfolioFrame(frameRef);

  // Preserve a shared project hash when a visitor opens a direct portfolio URL.
  const initialHash = typeof window === 'undefined' ? '' : window.location.hash;

  return (
    <iframe
      ref={frameRef}
      className="portfolio-frame"
      src={`/portfolio/index.html${initialHash}`}
      title="John Philip de la Gente portfolio"
      allow="fullscreen"
    />
  );
}
