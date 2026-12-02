import React from 'react';
import { BookOpen, Download, ListFilter, SlidersHorizontal } from 'lucide-react';
import { apiUrl, STATIC_ONLY } from '../utils/runtimeUrl';

export type AppMode = 'viewer' | 'designer';
export type ActiveDrawer = 'none' | 'volumes' | 'gates' | 'templates';

interface TopBarProps {
  activeMode: AppMode;
  storyTitle: string;
  onSelectMode: (mode: AppMode) => void;
  storyId: string;
  stories: Array<{ id: string; title: string; nativeTitle: string }>;
  onStoryChange: (storyId: string) => void;
  activeVolumeFilter: number | 'all';
  onOpenViewerIndex: () => void;
  onScrollToTop: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeMode,
  storyTitle,
  onSelectMode,
  storyId,
  stories,
  onStoryChange,
  activeVolumeFilter,
  onOpenViewerIndex,
  onScrollToTop,
}) => {
  const cbrHref =
    activeVolumeFilter === 'all'
      ? apiUrl('/api/export/cbr?volume=all')
      : apiUrl(`/api/export/cbr?volume=${activeVolumeFilter}`);
  const cbrFilename =
    activeVolumeFilter === 'all'
      ? 'Seven_Blades_Complete_Series.cbr'
      : `Seven_Blades_Vol${String(activeVolumeFilter).padStart(2, '0')}.cbr`;
  const cbrLabel =
    activeVolumeFilter === 'all'
      ? 'Download .cbr'
      : `Vol ${activeVolumeFilter} .cbr`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-800/90 bg-[#0B0B0D]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Zone 1: Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectMode('viewer');
            onScrollToTop();
          }}
          className="min-w-0 truncate font-display text-sm sm:text-lg font-semibold tracking-tight text-[#F3EDE2] hover:text-[#E89B3C] transition-colors focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
        >
          {storyTitle}
        </a>

        {/* Zone 2: Story + Mode Switcher */}
        <nav
          role="tablist"
          aria-label="Primary application mode"
          className="hidden sm:flex items-center border border-stone-800 bg-[#121216] p-1 shrink-0"
        >
          {activeMode === 'viewer' && (
            <label className="hidden lg:flex items-center gap-2 border-r border-stone-800 pr-3 text-xs text-stone-400">
              <span className="sr-only">Choose story</span>
              <select value={storyId} onChange={(event) => onStoryChange(event.target.value)} className="max-w-[220px] bg-transparent py-1 text-xs text-stone-200 outline-none">
                {stories.map((story) => <option key={story.id} value={story.id} className="bg-[#121216]">{story.title}</option>)}
              </select>
            </label>
          )}
          {!STATIC_ONLY && <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'viewer'}
            onClick={() => onSelectMode('viewer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeMode === 'viewer'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Viewer
          </button>}
          {!STATIC_ONLY && <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'designer'}
            onClick={() => onSelectMode('designer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeMode === 'designer'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Designer
          </button>}
        </nav>

        {/* Zone 3: Quick Index (Viewer) + Direct CBR Download */}
        <div className="flex items-center gap-2 shrink-0">
          {activeMode === 'viewer' && (
            <button
              type="button"
              onClick={onOpenViewerIndex}
              className="hidden sm:inline-flex items-center gap-1.5 border border-stone-700 bg-[#141418] px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-[#E89B3C] hover:text-[#E89B3C] whitespace-nowrap"
            >
              <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
              Index
            </button>
          )}
          {!STATIC_ONLY && <a
            href={cbrHref}
            download={cbrFilename}
            className="inline-flex items-center gap-1.5 bg-[#E89B3C] px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#F2AE57] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E89B3C]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {cbrLabel}
          </a>}
        </div>
      </div>

      {/* Mobile-friendly Mode Switcher Bar (< sm) */}
      <div
        role="tablist"
        aria-label="Mobile mode switcher"
        className="flex sm:hidden items-center border-t border-stone-800/80 bg-[#0D0D10]"
      >
        {activeMode === 'viewer' && (
          <div className="border-b border-stone-800/80 px-4 py-2 sm:hidden">
            <label className="flex items-center gap-2 text-xs text-stone-400">
              <span>Story</span>
              <select value={storyId} onChange={(event) => onStoryChange(event.target.value)} className="min-w-0 flex-1 bg-[#121216] px-2 py-1.5 text-xs text-stone-200 outline-none">
                {stories.map((story) => <option key={story.id} value={story.id} className="bg-[#121216]">{story.title}</option>)}
              </select>
            </label>
          </div>
        )}
        {!STATIC_ONLY && <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'viewer'}
          onClick={() => onSelectMode('viewer')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeMode === 'viewer'
              ? 'text-[#E89B3C] border-b-2 border-[#E89B3C] bg-[#151310]'
              : 'text-stone-400'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Viewer
        </button>}
        {!STATIC_ONLY && <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'designer'}
          onClick={() => onSelectMode('designer')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeMode === 'designer'
              ? 'text-[#E89B3C] border-b-2 border-[#E89B3C] bg-[#151310]'
              : 'text-stone-400'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          Designer
        </button>}
        {activeMode === 'viewer' && !STATIC_ONLY && (
          <button
            type="button"
            onClick={onOpenViewerIndex}
            className="inline-flex items-center justify-center gap-1 px-4 py-2.5 text-xs font-medium text-stone-300 border-l border-stone-800/80"
          >
            <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
            Index
          </button>
        )}
      </div>
    </header>
  );
};
