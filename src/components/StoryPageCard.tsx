import React, { useState } from 'react';
import type { StoryPageLike } from '../data/stories';
import { appUrl } from '../utils/runtimeUrl';

interface StoryPageCardProps {
  page: StoryPageLike;
}

export const StoryPageCard: React.FC<StoryPageCardProps> = ({ page }) => {
  const [showScript, setShowScript] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = appUrl(page.referenceImage);

  return (
    <article id={page.id} className="comic-page-slot scroll-mt-24 border border-stone-800/90 bg-[#111114]">
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`Volume ${page.volumeNumber}, Page ${page.pageNumber}: ${page.title} — ${page.summary}`}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="block h-auto w-full object-contain"
        />
      ) : (
        <div className="bg-[#14151A] p-5 sm:p-7">
          <div className="mb-4 border-b border-stone-700/70 pb-3">
            <div className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#E89B3C]">
              Vol. {String(page.volumeNumber).padStart(2, '0')} · Ch. {page.chapterNumber} · Page {String(page.pageNumber).padStart(2, '0')}
            </div>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#F4EFE6]">{page.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-300">{page.summary}</p>
          </div>
          <div className="grid gap-2.5 bg-[#08080A] p-2.5 sm:grid-cols-2">
            {page.panels.map((panel) => (
              <section key={panel.panelNumber} className="min-h-[170px] border border-stone-700/80 bg-[#171820] p-4">
                <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-stone-500">
                  Panel {panel.panelNumber} · {panel.shotType}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-200">{panel.visualDirection}</p>
                {panel.dialogue?.map((line, index) => (
                  <p key={`${line.speaker}-${index}`} className="mt-3 text-xs italic text-[#E89B3C]">
                    {line.speaker}: “{line.line}”
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center justify-between gap-3 border-t border-stone-800/90 px-4 py-2.5 text-xs text-stone-500">
        <span>{page.chapterTitle}</span>
        <button type="button" onClick={() => setShowScript((value) => !value)} className="text-stone-300 hover:text-[#E89B3C]">
          {showScript ? 'Hide script' : 'Show script'}
        </button>
      </div>
      {showScript && (
        <pre className="overflow-x-auto border-t border-stone-800/90 bg-[#0D0D10] p-4 text-xs leading-relaxed text-stone-300 whitespace-pre-wrap">
          {JSON.stringify(page, null, 2)}
        </pre>
      )}
    </article>
  );
};

