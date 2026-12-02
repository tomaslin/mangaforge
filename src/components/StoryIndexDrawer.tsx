import React from 'react';
import { X } from 'lucide-react';
import type { StoryDefinition } from '../data/stories';

interface StoryIndexDrawerProps {
  story: StoryDefinition;
  isOpen: boolean;
  onClose: () => void;
  activeVolumeFilter: number | 'all';
  onJumpToVolume: (volumeNumber: number) => void;
  onJumpToPage: (pageId: string, volumeNumber: number) => void;
}

export const StoryIndexDrawer: React.FC<StoryIndexDrawerProps> = ({
  story,
  isOpen,
  onClose,
  activeVolumeFilter,
  onJumpToVolume,
  onJumpToPage,
}) => {
  if (!isOpen) return null;
  const volumes = [...new Set(story.pages.map((page) => page.volumeNumber))].sort((a, b) => a - b);
  const selectedVolume = activeVolumeFilter === 'all' ? volumes[0] : activeVolumeFilter;
  const pages = story.pages.filter((page) => page.volumeNumber === selectedVolume);

  return (
    <div role="dialog" aria-label={`${story.title} story index`} className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-stone-800 bg-[#0D0D10] text-[#EDE8DF]">
        <div className="flex items-start justify-between border-b border-stone-800 px-6 py-5">
          <div>
            <div className="font-mono-tabular text-xs uppercase tracking-widest text-[#E89B3C]">Story index</div>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#F4EFE6]">{story.title}</h2>
            <p className="mt-1 text-xs text-stone-400">{story.pages.length} scripted pages · {story.nativeTitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close story index" className="rounded-md p-2 text-stone-400 hover:bg-stone-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {volumes.map((volumeNumber) => (
              <button key={volumeNumber} type="button" onClick={() => onJumpToVolume(volumeNumber)} className={`border px-3 py-2 text-left ${selectedVolume === volumeNumber ? 'border-[#E89B3C] bg-[#191510]' : 'border-stone-800 bg-[#121216]'}`}>
                <div className="font-mono-tabular text-[11px] text-[#E89B3C]">Vol. {volumeNumber}</div>
                <div className="text-xs text-stone-300">{story.pages.filter((page) => page.volumeNumber === volumeNumber).length} pages</div>
              </button>
            ))}
          </div>
          <div className="mt-6 divide-y divide-stone-800/80 border border-stone-800">
            {pages.map((page) => (
              <button key={page.id} type="button" onClick={() => { onJumpToPage(page.id, page.volumeNumber); onClose(); }} className="flex w-full items-start gap-4 px-4 py-3 text-left hover:bg-stone-900/70">
                <span className="font-mono-tabular text-xs text-[#E89B3C]">P{String(page.pageNumber).padStart(2, '0')}</span>
                <span className="min-w-0"><span className="block text-sm text-stone-200">{page.title}</span><span className="mt-0.5 block truncate text-xs text-stone-500">{page.summary}</span></span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

