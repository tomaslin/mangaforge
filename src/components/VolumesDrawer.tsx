import React, { useState } from 'react';
import { X, BookOpen, Users, Swords, MapPin } from 'lucide-react';
import {
  BACKSTAGE_REFERENCE_SHEETS,
  CHARACTERS,
  LOCATIONS,
  SEVEN_SWORDS,
  VOLUME_METAS,
  XIAO_BAI_NINE_TAILS,
} from '../data/bible';
import type { ComicPage } from '../types/comic';
import { appUrl } from '../utils/runtimeUrl';

interface VolumesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pages: ComicPage[];
  activeVolumeFilter: number | 'all';
  readerIndexOnly?: boolean;
  onJumpToVolume: (volumeNumber: number) => void;
  onJumpToPage: (pageId: string, volumeNumber: number) => void;
}

export const VolumesDrawer: React.FC<VolumesDrawerProps> = ({
  isOpen,
  onClose,
  pages,
  activeVolumeFilter,
  readerIndexOnly = false,
  onJumpToVolume,
  onJumpToPage,
}) => {
  const [tab, setTab] = useState<'volumes' | 'characters' | 'swords' | 'locations'>(
    'volumes'
  );
  const [selectedVol, setSelectedVol] = useState<number>(
    activeVolumeFilter === 'all' ? 1 : activeVolumeFilter
  );

  if (!isOpen) return null;

  const volPages = pages.filter((p) => p.volumeNumber === selectedVol);
  const volMeta = VOLUME_METAS.find((v) => v.volumeNumber === selectedVol);

  return (
    <div
      role="dialog"
      aria-label={readerIndexOnly ? 'Volume and Chapter Index' : 'Volumes and Story Bible'}
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-stone-800 bg-[#0D0D10] text-[#EDE8DF]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F4EFE6]">
              {readerIndexOnly
                ? '10-Volume Chapter Index'
                : 'Story Bible & 10-Volume Index'}
            </h2>
            <p className="text-xs text-stone-400">
              {pages.length} canonical pages across 10 volumes · Tap any page to jump in the reader
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Volume Index drawer"
            className="rounded-md p-2 text-stone-400 hover:bg-stone-800 hover:text-white focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-tabs (hidden in pure Viewer Index mode) */}
        {!readerIndexOnly && (
          <div className="flex items-center gap-2 overflow-x-auto border-b border-stone-800 px-6 py-2.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTab('volumes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 whitespace-nowrap ${
                tab === 'volumes'
                  ? 'bg-[#E89B3C] text-[#0B0B0D]'
                  : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              10 Volumes ({pages.length}p)
            </button>
            <button
              type="button"
              onClick={() => setTab('characters')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 whitespace-nowrap ${
                tab === 'characters'
                  ? 'bg-[#E89B3C] text-[#0B0B0D]'
                  : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Characters &amp; Locks
            </button>
            <button
              type="button"
              onClick={() => setTab('swords')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 whitespace-nowrap ${
                tab === 'swords'
                  ? 'bg-[#E89B3C] text-[#0B0B0D]'
                  : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              Seven Swords &amp; Fox
            </button>
            <button
              type="button"
              onClick={() => setTab('locations')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 whitespace-nowrap ${
                tab === 'locations'
                  ? 'bg-[#E89B3C] text-[#0B0B0D]'
                  : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Recurring Locations
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'volumes' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {VOLUME_METAS.map((v) => (
                  <button
                    key={v.volumeNumber}
                    type="button"
                    onClick={() => setSelectedVol(v.volumeNumber)}
                    className={`border px-3 py-2 text-left transition-colors ${
                      selectedVol === v.volumeNumber
                        ? 'border-[#E89B3C] bg-[#191510] text-[#F4EFE6]'
                        : 'border-stone-800 bg-[#121216] text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="font-mono-tabular text-[11px] text-[#E89B3C]">
                      Vol. {v.volumeNumber}
                    </div>
                    <div className="truncate text-xs font-medium">{v.title}</div>
                  </button>
                ))}
              </div>

              {volMeta && (
                <div className="border border-stone-800 bg-[#121216] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                        Volume {volMeta.volumeNumber}: {volMeta.title}{' '}
                        <span className="text-stone-400 font-normal">
                          ({volMeta.chineseTitle})
                        </span>
                      </h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {volMeta.tone} · {volMeta.heartConditionLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToVolume(volMeta.volumeNumber);
                        onClose();
                      }}
                      className="rounded-md bg-[#E89B3C] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F2AE57] whitespace-nowrap"
                    >
                      Read Volume {volMeta.volumeNumber}
                    </button>
                  </div>
                  <p className="text-sm text-stone-300 leading-relaxed">
                    {volMeta.purpose}
                  </p>
                </div>
              )}

              <div className="divide-y divide-stone-800/80 border border-stone-800">
                {volPages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onJumpToPage(p.id, p.volumeNumber);
                      onClose();
                    }}
                    className="flex w-full items-start justify-between gap-4 px-4 py-3 text-left hover:bg-stone-900/70 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-tabular text-[#E89B3C]">
                          P{String(p.pageNumber).padStart(2, '0')}
                        </span>
                        <span className="text-stone-500">·</span>
                        <span className="text-stone-400">
                          Ch. {p.chapterNumber}: {p.chapterTitle}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-[#F3EDE2]">
                        {p.title}
                      </div>
                      <div className="text-xs text-stone-400 line-clamp-1">
                        {p.summary}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-stone-500 shrink-0">
                      {p.referenceImage ? 'Illustrated' : `${p.panels.length}p script`}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'characters' && (
            <div className="space-y-4">
              <div className="border border-stone-800 bg-[#121216] p-4 space-y-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
                    Backstage Character &amp; Look Truth Sheets
                  </h3>
                  <p className="text-xs text-stone-400">
                    Sent automatically to image generation and Gate 9 Look Cohesiveness checks (strictly excluded from reader scroll by Gate 4).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BACKSTAGE_REFERENCE_SHEETS.filter((s) => s.id !== 'seven_swords_sheet').map((sheet) => (
                    <div key={sheet.id} className="border border-stone-800 bg-[#0B0B0D] overflow-hidden">
                      <img
                        src={appUrl(sheet.imageUrl)}
                        alt={sheet.title}
                        className="w-full aspect-video object-cover"
                      />
                      <div className="p-2.5 space-y-1">
                        <div className="text-xs font-medium text-[#E89B3C]">{sheet.title}</div>
                        <div className="text-[11px] text-stone-400">{sheet.purpose}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {Object.values(CHARACTERS).map((c) => (
                <div
                  key={c.id}
                  className="border border-stone-800 bg-[#121216] p-4 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                      {c.name}{' '}
                      {c.chineseName && (
                        <span className="text-stone-400 font-normal">
                          · {c.chineseName}
                        </span>
                      )}
                    </h3>
                    <span className="font-mono-tabular text-xs text-stone-400">
                      Age: {c.age}
                    </span>
                  </div>
                  <div className="text-xs text-[#E89B3C]">{c.role}</div>
                  <p className="text-sm text-stone-300">{c.buildLock}</p>
                  <ul className="list-disc pl-5 text-xs text-stone-400 space-y-0.5">
                    {c.visualAnchors.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                  <div className="pt-1 text-xs text-rose-300/90">
                    No-Drift Lock: {c.forbiddenDrift.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'swords' && (
            <div className="space-y-6">
              {BACKSTAGE_REFERENCE_SHEETS.filter((s) => s.id === 'seven_swords_sheet').map((sheet) => (
                <div key={sheet.id} className="border border-stone-800 bg-[#121216] overflow-hidden">
                  <img
                        src={appUrl(sheet.imageUrl)}
                    alt={sheet.title}
                    className="w-full aspect-video object-cover"
                  />
                  <div className="p-3 space-y-1">
                    <div className="text-xs font-semibold text-[#E89B3C]">{sheet.title}</div>
                    <div className="text-[11px] text-stone-400">{sheet.purpose}</div>
                  </div>
                </div>
              ))}

              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                  The Seven Named Blades (天玄七劍 · Tier Progression)
                </h3>
                <div className="divide-y divide-stone-800 border border-stone-800">
                  {SEVEN_SWORDS.map((s, idx) => (
                    <div key={s.id} className="p-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-[#F4EFE6]">
                          {idx + 1}. {s.name}{' '}
                          <span className="text-stone-400 font-normal">
                            ({s.chineseName} · {s.pinyin})
                          </span>
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#E89B3C]">
                          {s.tierLabel} · {s.lengthCm}cm
                        </span>
                      </div>
                      <p className="text-xs text-stone-300">
                        <span className="text-stone-400">Shape:</span> {s.shapeSpec}
                      </p>
                      <p className="text-xs text-stone-400">
                        <span>Guard &amp; Hilt:</span> {s.guardSpec} · {s.hiltSpec}
                      </p>
                      <p className="text-xs text-[#4DB8FF]">
                        {s.colorHighlight} · Role: {s.function}
                      </p>
                      <p className="text-[11px] text-rose-300/80">
                        Forbidden Drift: {s.forbiddenShape}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-stone-800 bg-[#121216] p-4 space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                  Xiao Bai’s Nine Mechanical Tails
                </h3>
                <ul className="space-y-1 text-sm text-stone-300">
                  {XIAO_BAI_NINE_TAILS.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'locations' && (
            <div className="space-y-4">
              {Object.values(LOCATIONS).map((loc) => (
                <div
                  key={loc.id}
                  className="border border-stone-800 bg-[#121216] p-4 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                      {loc.name}
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-stone-500">
                      {loc.id}
                    </span>
                  </div>
                  <p className="text-xs text-[#E89B3C]">{loc.storyFunction}</p>
                  <p className="text-xs text-stone-400">
                    Palette: {loc.colorLanguage}
                  </p>
                  <ul className="list-disc pl-5 text-xs text-stone-300 space-y-0.5">
                    {loc.landmarks.map((l, idx) => (
                      <li key={idx}>{l}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
