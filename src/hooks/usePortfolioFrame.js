import { useEffect } from 'react';

/** Keep a hash supplied to the Vite app in sync with the portfolio document. */
export default function usePortfolioFrame(frameRef) {
  useEffect(() => {
    const syncHashToPortfolio = () => {
      const frameWindow = frameRef.current?.contentWindow;
      if (!frameWindow) return;

      try {
        const nextHash = window.location.hash;
        if (frameWindow.location.hash === nextHash) return;

        if (nextHash) {
          frameWindow.location.hash = nextHash;
        } else {
          frameWindow.history.replaceState(
            frameWindow.history.state,
            '',
            `${frameWindow.location.pathname}${frameWindow.location.search}`,
          );
        }
      } catch (error) {
        // The portfolio remains usable even if a browser blocks frame access.
        console.warn('Unable to synchronize the portfolio URL hash.', error);
      }
    };

    window.addEventListener('hashchange', syncHashToPortfolio);
    return () => window.removeEventListener('hashchange', syncHashToPortfolio);
  }, [frameRef]);
}
