/**
 * @license
 * Akhanei (এখানেই) — Scroll-to-Top Floating Arrow Button
 */

import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="উপরে যান"
      title="উপরে যান"
      className="fixed bottom-16 right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-orange-600 text-white shadow-xl hover:bg-orange-700 active:scale-95 dark:border-slate-800 transition-all"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};
