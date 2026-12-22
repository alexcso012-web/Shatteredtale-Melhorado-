/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef } from 'react';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const query = typeof window !== 'undefined' ? window.location.search : '';
  const src = `/shatteredtale-refined.html${query}`;

  useEffect(() => {
    const focusGame = () => {
      iframeRef.current?.contentWindow?.focus();
    };
    const timer = window.setTimeout(focusGame, 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="h-screen w-screen overflow-hidden bg-[#07050c]">
      <iframe
        ref={iframeRef}
        src={src}
        title="Shatteredtale V4.2 — Edição Visual Refinada"
        className="block h-full w-full border-0"
        allow="autoplay; fullscreen"
      />
    </main>
  );
}
