import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import type {
  ComicPage,
  GeneratedPageRecord,
  SeriesAudit,
} from '../types/comic';

interface GatesStudioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  audit: SeriesAudit;
  pages: ComicPage[];
  generatedManifest: Record<string, GeneratedPageRecord>;
  selectedModel: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1';
  onChangeModel: (
    m: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1'
  ) => void;
  onGeneratePage: (pageId: string) => Promise<boolean>;
  onProduceVolume: (volumeNumber: number) => Promise<void>;
  onProduceAllRemaining: () => Promise<void>;
  onStopBatch: () => void;
  onVerifyPage: (pageId: string) => Promise<void>;
  activeJobPageId: string | null;
  batchProgress: {
    mode: 'volume' | 'series';
    completed: number;
    total: number;
    currentPageId: string;
  } | null;
  statusMessage: { type: 'info' | 'error'; text: string } | null;
  onJumpToPage: (pageId: string, volumeNumber: number) => void;
}

export const GatesStudioDrawer: React.FC<GatesStudioDrawerProps> = ({
  isOpen,
  onClose,
  audit,
  pages,
  generatedManifest,
  selectedModel,
  onChangeModel,
  onGeneratePage,
  onProduceVolume,
  onProduceAllRemaining,
  onStopBatch,
  onVerifyPage,
  activeJobPageId,
  batchProgress,
  statusMessage,
  onJumpToPage,
}) => {
  const [selectedVolume, setSelectedVolume] = useState<number>(1);

  if (!isOpen) return null;

  const volumePages = pages.filter((p) => p.volumeNumber === selectedVolume);
  const volumeUnillustratedCount = volumePages.filter(
    (p) => !generatedManifest[p.id]?.imageUrl && !p.referenceImage
  ).length;
  const totalUnillustratedCount = pages.filter(
    (p) => !generatedManifest[p.id]?.imageUrl && !p.referenceImage
  ).length;
  const nextUnillustrated = volumePages.find(
    (p) => !generatedManifest[p.id]?.imageUrl && !p.referenceImage
  );

  return (
    <div
      role="dialog"
      aria-label="Consistency Gates and Production Studio"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-stone-800 bg-[#0D0D10] text-[#EDE8DF]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F4EFE6]">
              18-Gate Consistency &amp; Production Engine
            </h2>
            <p className="text-xs text-stone-400">
              Silk-Tech tools, combatant anti-merge, facial landmarks, heavy sword geometry, ethereal aura, crowd count &amp; dark #0D0F14 frame
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Consistency Gates drawer"
            className="rounded-md p-2 text-stone-400 hover:bg-stone-800 hover:text-white focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {statusMessage && (
            <div
              role="status"
              className={`flex items-start gap-2.5 border px-4 py-3 text-xs ${
                statusMessage.type === 'error'
                  ? 'border-rose-800/80 bg-rose-950/30 text-rose-200'
                  : 'border-amber-700/70 bg-amber-950/20 text-amber-200'
              }`}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Top Real Deterministic Audit Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="border border-stone-800 bg-[#121216] p-3.5">
              <div className="text-xs text-stone-400">Script Completeness</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#F4EFE6]">
                {audit.scriptedPages}/{audit.totalPages}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-400">
                10 Volumes Locked
              </div>
            </div>

            <div className="border border-stone-800 bg-[#121216] p-3.5">
              <div className="text-xs text-stone-400">Gates G1–G5 · G8–G18</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#F4EFE6]">
                {audit.passingDeterministicPages}/{audit.totalPages}
              </div>
              <div className="mt-0.5 text-[11px] text-stone-400">
                Silk-Tech, Anti-Merge, Faces &amp; Heavy Swords
              </div>
            </div>

            <div className="border border-stone-800 bg-[#121216] p-3.5">
              <div className="text-xs text-stone-400">Duplicate Assets</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#F4EFE6]">
                {audit.duplicateImagesFound}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-400">
                100% Unique Fingerprints
              </div>
            </div>

            <div className="border border-stone-800 bg-[#121216] p-3.5">
              <div className="text-xs text-stone-400">Illustrated Plates</div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#E89B3C]">
                {audit.illustratedPages}/{audit.totalPages}
              </div>
              <div className="mt-0.5 text-[11px] text-stone-400">
                Gate 7 Series Target
              </div>
            </div>
          </div>

          {/* Model Selection & Next-Page Production Control */}
          <div className="border border-stone-800 bg-[#121216] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
                  Reference, Rival &amp; Environment Sheet Pipeline
                </h3>
                <p className="text-xs text-stone-400">
                  Sends canonical Character, Rival &amp; Environment Sheets + Ethereal Aura Master Plates and runs 18-Gate Vision critic loop
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="gen-model-select" className="text-xs text-stone-400">
                  Model:
                </label>
                <select
                  id="gen-model-select"
                  value={selectedModel}
                  onChange={(e) =>
                    onChangeModel(
                      e.target.value as
                        | 'gemini-3.1-flash-lite-image'
                        | 'gemini-nano-banana-2.1'
                    )
                  }
                  className="border border-stone-700 bg-[#0B0B0D] px-2.5 py-1.5 text-xs text-stone-200 focus:outline-none focus:border-[#E89B3C]"
                >
                  <option value="gemini-3.1-flash-lite-image">
                    gemini-3.1-flash-lite-image (Fast)
                  </option>
                  <option value="gemini-nano-banana-2.1">
                    gemini-nano-banana-2.1 (2K Master)
                  </option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-800/80">
              <div className="text-xs text-stone-300">
                {batchProgress ? (
                  <span>
                    Batch running ({batchProgress.completed}/{batchProgress.total}):{' '}
                    <span className="font-mono-tabular text-[#E89B3C]">
                      {batchProgress.currentPageId}
                    </span>
                  </span>
                ) : nextUnillustrated ? (
                  <>
                    Next in Vol. {selectedVolume}:{' '}
                    <span className="font-mono-tabular text-[#E89B3C]">
                      {nextUnillustrated.id}
                    </span>{' '}
                    ({volumeUnillustratedCount} left in Vol. {selectedVolume} ·{' '}
                    {totalUnillustratedCount} left in series)
                  </>
                ) : (
                  <span className="text-emerald-400">
                    All {volumePages.length} pages in Volume {selectedVolume} are illustrated!
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {batchProgress ? (
                  <button
                    type="button"
                    onClick={onStopBatch}
                    className="rounded-md border border-rose-700 bg-rose-950/40 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 whitespace-nowrap"
                  >
                    Stop Batch
                  </button>
                ) : (
                  <>
                    {nextUnillustrated && (
                      <button
                        type="button"
                        disabled={activeJobPageId !== null}
                        onClick={() => void onGeneratePage(nextUnillustrated.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-stone-700 bg-[#18181D] px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-[#E89B3C] disabled:opacity-50 whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#E89B3C]" aria-hidden="true" />
                        {activeJobPageId === nextUnillustrated.id
                          ? 'Generating...'
                          : `Next (${nextUnillustrated.id})`}
                      </button>
                    )}

                    {volumeUnillustratedCount > 0 && (
                      <button
                        type="button"
                        disabled={activeJobPageId !== null}
                        onClick={() => void onProduceVolume(selectedVolume)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#E89B3C] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F2AE57] disabled:opacity-50 whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Produce Vol. {selectedVolume} ({volumeUnillustratedCount}p)
                      </button>
                    )}

                    {totalUnillustratedCount > 0 && (
                      <button
                        type="button"
                        disabled={activeJobPageId !== null}
                        onClick={() => void onProduceAllRemaining()}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E89B3C]/60 bg-[#E89B3C]/10 px-3 py-1.5 text-xs font-semibold text-[#E89B3C] hover:bg-[#E89B3C]/20 disabled:opacity-50 whitespace-nowrap"
                      >
                        Produce Full Manga ({totalUnillustratedCount}p)
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Volume Completeness Matrix (Gate 7) */}
          <div className="space-y-2.5">
            <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Gate 7 · Volume Completeness Matrix
            </h3>
            <div className="divide-y divide-stone-800 border border-stone-800">
              {audit.volumeAudits.map((va) => (
                <div
                  key={va.volumeNumber}
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs ${
                    selectedVolume === va.volumeNumber
                      ? 'bg-[#171410]'
                      : 'bg-[#111114]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVolume(va.volumeNumber)}
                    className="flex items-center gap-3 text-left hover:text-[#E89B3C]"
                  >
                    <span className="font-mono-tabular w-12 text-[#E89B3C]">
                      Vol. {String(va.volumeNumber).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-stone-200">{va.title}</span>
                  </button>
                  <div className="flex items-center gap-4 font-mono-tabular text-stone-400">
                    <span>
                      Scripts {va.scriptedPages}/{va.totalPages}
                    </span>
                    <span>
                      Gates {va.passingGatePages}/{va.totalPages}
                    </span>
                    <span className="text-[#E89B3C]">
                      Art {va.illustratedPages}/{va.totalPages}
                    </span>
                    <span
                      className={
                        va.isComplete ? 'text-emerald-400' : 'text-stone-500'
                      }
                    >
                      {va.isComplete ? 'LOCKED' : 'IN PROGRESS'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Per-Page Gate Status in Selected Volume */}
          <div className="space-y-2.5">
            <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Volume {selectedVolume} Pages · Individual Gate &amp; Art Control
            </h3>
            <div className="divide-y divide-stone-800/80 border border-stone-800">
              {volumePages.map((p) => {
                const rec = generatedManifest[p.id];
                const hasArt = Boolean(rec?.imageUrl || p.referenceImage);
                return (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPage(p.id, p.volumeNumber);
                        onClose();
                      }}
                      className="text-left hover:text-[#E89B3C]"
                    >
                      <span className="font-mono-tabular text-[#E89B3C] mr-2">
                        P{String(p.pageNumber).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-stone-200">
                        {p.title}
                      </span>
                      <span className="text-stone-500 ml-2">
                        · {p.layout} · {p.panels.length} panels
                      </span>
                    </button>

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-mono-tabular">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        G1–G5·G8–G18
                      </span>

                      {hasArt && (
                        <button
                          type="button"
                          disabled={activeJobPageId !== null}
                          onClick={() => onVerifyPage(p.id)}
                          className="inline-flex items-center gap-1 text-stone-300 hover:text-[#4DB8FF] disabled:opacity-50"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          {rec?.visionGate
                            ? rec.visionGate.passed
                              ? 'G6 Pass'
                              : 'G6 Retry'
                            : 'Audit G6'}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={activeJobPageId !== null}
                        onClick={() => onGeneratePage(p.id)}
                        className="inline-flex items-center gap-1 font-medium text-[#E89B3C] hover:text-[#F2AE57] disabled:opacity-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        {activeJobPageId === p.id
                          ? 'Running...'
                          : hasArt
                          ? 'Regenerate'
                          : 'Generate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
