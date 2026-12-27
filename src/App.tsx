/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const query = typeof window !== 'undefined' ? window.location.search : '';
  const src = `/shatteredtale-refined.html${query}`;

  useEffect(() => {
    const focusGame = () => {
      iframeRef.current?.contentWindow?.focus();
    };
    const timer = window.setTimeout(focusGame, 120);
    return () => window.clearTimeout(timer);
  }, []);

  const handleDownloadV58 = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await fetch('/shatteredtale-refined.html', { cache: 'no-store' });
      if (!res.ok) throw new Error('Falha ao obter o arquivo HTML');
      const htmlText = await res.text();
      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'shatteredtale-refined V7.0.1.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setDownloadError('Erro ao baixar. Tente novamente.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#07050c]">
      <iframe
        ref={iframeRef}
        src={src}
        title="Shatteredtale V7.0.1 — Integridade de Sprites e Instâncias"
        className="block h-full w-full border-0"
        allow="autoplay; fullscreen"
      />
      <div className="fixed right-3 top-3 z-50 flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={handleDownloadV58}
          disabled={downloading}
          title="Baixar shatteredtale-refined V7.0.1.html completo"
          className="flex items-center gap-1.5 rounded-md border border-[#5f3b86]/70 bg-[#140b21]/85 px-2.5 py-1.5 text-[11px] font-medium text-[#e9ddff] opacity-75 shadow-lg backdrop-blur-sm transition hover:border-[#9e71d4] hover:opacity-100 focus:outline-none focus-visible:opacity-100 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{downloading ? 'Preparando...' : 'Baixar V7.0.1.html'}</span>
        </button>
        {downloadError && (
          <span className="rounded bg-[#3b0f1b]/95 px-2 py-0.5 text-[10px] text-[#ffd4de] shadow">
            {downloadError}
          </span>
        )}
      </div>
    </main>
  );
}
