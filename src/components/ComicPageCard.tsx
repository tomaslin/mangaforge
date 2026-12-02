import React, { useState } from 'react';
import { Eye, Sparkles, FileText, ShieldCheck, AlertTriangle } from 'lucide-react';
import { LOCATIONS, SEVEN_SWORDS } from '../data/bible';
import { buildPagePrompt } from '../pipeline/promptBuilder';
import type { ComicPage, GeneratedPageRecord } from '../types/comic';
import { appUrl } from '../utils/runtimeUrl';

interface ComicPageCardProps {
  page: ComicPage;
  mode?: 'viewer' | 'designer';
  generatedRecord?: GeneratedPageRecord;
  isGeneratingThis: boolean;
  isVerifyingThis: boolean;
  onGeneratePage: (pageId: string) => void;
  onVerifyPage: (pageId: string) => void;
}

function getLocationBackdropClass(locationId: string): string {
  switch (locationId) {
    case 'loc_rain_bell':
      return 'from-[#1B1712] via-[#12161E] to-[#0B0C10]';
    case 'loc_jade_phoenix':
      return 'from-[#281113] via-[#170C0E] to-[#0B0A0C]';
    case 'loc_tournament_hall':
      return 'from-[#131C28] via-[#10151F] to-[#0B0C10]';
    case 'loc_ninth_campaign':
      return 'from-[#161B22] via-[#0F1318] to-[#08090B]';
    case 'loc_heavenly_meridian':
      return 'from-[#1D2126] via-[#12151B] to-[#090A0D]';
    default:
      return 'from-[#181716] via-[#121318] to-[#0B0B0D]';
  }
}

export const ComicPageCard: React.FC<ComicPageCardProps> = ({
  page,
  mode = 'viewer',
  generatedRecord,
  isGeneratingThis,
  isVerifyingThis,
  onGeneratePage,
  onVerifyPage,
}) => {
  const [showScript, setShowScript] = useState(false);
  const [imgError, setImgError] = useState(false);

  const imageUrl = appUrl(generatedRecord?.imageUrl ?? page.referenceImage);
  const location = LOCATIONS[page.locationId];
  const swordNames = page.activeSwords
    .map((sid) => SEVEN_SWORDS.find((s) => s.id === sid)?.name ?? sid)
    .join(', ');

  const gridClass =
    page.layout === 'splash' || page.layout === 'split-wide'
      ? 'grid-cols-1'
      : page.layout === 'strip-4'
      ? 'grid-cols-1'
      : page.layout === 'grid-4'
      ? 'grid-cols-1 sm:grid-cols-2'
      : page.layout === 'grid-5'
      ? 'grid-cols-1 sm:grid-cols-6'
      : 'grid-cols-1 sm:grid-cols-2';

  return (
    <article
      id={page.id}
      data-testid={`comic-page-${page.id}`}
      className="comic-page-slot scroll-mt-24 border border-stone-800/90 bg-[#111114]"
    >
      {/* Illustrated Reference or Generated Comic Plate */}
      {imageUrl && !imgError ? (
        <div className="relative bg-[#09090B]">
          <img
            src={imageUrl}
            alt={`Volume ${page.volumeNumber}, Page ${page.pageNumber}: ${page.title} — ${page.summary}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="block w-full h-auto object-contain"
          />
        </div>
      ) : (
        /* Structured Multi-Panel Storyboard Plate matching exact panel geometry */
        <div
          className={`bg-gradient-to-b ${getLocationBackdropClass(
            page.locationId
          )} p-3 sm:p-4`}
        >
          {/* Page Header inside Ink Frame */}
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-700/60 pb-2">
            <div>
              <span className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#E89B3C]">
                Vol. {String(page.volumeNumber).padStart(2, '0')} · Ch. {page.chapterNumber} · Page {String(page.pageNumber).padStart(2, '0')}
              </span>
              <h3 className="font-display text-xl font-semibold text-[#F4EFE6]">
                {page.title}
              </h3>
            </div>
            {mode === 'designer' && (
              <span className="font-mono-tabular text-[11px] text-stone-400">
                {location?.name ?? page.locationId} · {page.layout}
              </span>
            )}
          </div>

          {/* Sequential Ink-Guttered Panels */}
          <div className={`grid gap-2.5 bg-[#08080A] p-2.5 border border-stone-800 ${gridClass}`}>
            {page.panels.map((panel, index) => {
              const spanClass =
                page.layout === 'grid-5'
                  ? index === 0
                    ? 'sm:col-span-6'
                    : 'sm:col-span-3'
                  : page.layout === 'grid-3' && index === 0
                  ? 'sm:col-span-2'
                  : page.layout === 'cinematic-3' && index === 0
                  ? 'sm:col-span-2'
                  : '';

              return (
                <div
                  key={panel.panelNumber}
                  className={`relative flex flex-col justify-between gap-3 border border-stone-700/80 bg-[#14151A]/90 p-3.5 min-h-[160px] ${spanClass}`}
                >
                  {/* Top Row: Panel Shot + Narration Box */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[10px] tracking-wider uppercase text-stone-400">
                        Panel {panel.panelNumber}
                        {mode === 'designer' ? ` · ${panel.shotType}` : ''}
                      </span>
                      {panel.sfx && (
                        <span className="font-display text-lg font-bold tracking-wider text-[#E89B3C]">
                          {panel.sfx}
                        </span>
                      )}
                    </div>

                    {panel.narration && (
                      <div className="narration-parchment self-start px-3 py-1.5 text-sm font-medium leading-snug max-w-[92%]">
                        {panel.narration}
                      </div>
                    )}
                  </div>

                  {/* Visual Choreography Direction */}
                  <p className="text-sm leading-relaxed text-stone-300">
                    {panel.visualDirection}
                  </p>

                  {/* Speech Bubbles */}
                  {panel.dialogue.length > 0 && (
                    <div className="flex flex-col gap-2 pt-1">
                      {panel.dialogue.map((d, dIdx) => (
                        <div
                          key={dIdx}
                          className="speech-bubble self-start rounded-xl px-3.5 py-2 text-xs sm:text-sm leading-snug max-w-[92%]"
                        >
                          <span className="mr-1.5 font-semibold text-stone-700">
                            {d.speaker}:
                          </span>
                          <span className="font-medium text-stone-950">
                            {d.line}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer: Distraction-Free in Viewer Mode vs. Full Production Bar in Designer Mode */}
      {mode === 'viewer' ? (
        <footer className="flex items-center justify-between gap-3 border-t border-stone-800/90 bg-[#0E0E11] px-4 py-2 text-xs text-stone-400">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-tabular font-medium text-[#E89B3C] shrink-0">
              V{String(page.volumeNumber).padStart(2, '0')}·P{String(page.pageNumber).padStart(2, '0')}
            </span>
            <span aria-hidden="true">/</span>
            <span className="truncate text-stone-200">{page.title}</span>
          </div>
          <span className="font-mono-tabular text-[11px] text-stone-500 shrink-0">
            {page.spreadLabel ?? `Ch. ${page.chapterNumber}`}
          </span>
        </footer>
      ) : (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800/90 bg-[#0E0E11] px-4 py-2.5 text-xs text-stone-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono-tabular font-medium text-[#EDE8DF]">
              V{String(page.volumeNumber).padStart(2, '0')}·P{String(page.pageNumber).padStart(2, '0')}
            </span>
            <span aria-hidden="true">/</span>
            <span className="text-stone-200">{page.title}</span>
            <span aria-hidden="true">·</span>
            <span>Heart Stage {page.heartStage}/10</span>
            {swordNames && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#4DB8FF]">Blades: {swordNames}</span>
              </>
            )}
            {page.spreadLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#E89B3C]">{page.spreadLabel}</span>
              </>
            )}
            {generatedRecord?.visionGate && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    generatedRecord.visionGate.passed
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {generatedRecord.visionGate.passed ? (
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Gate 6 {generatedRecord.visionGate.passed ? 'Passed' : 'Needs Review'}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowScript((v) => !v)}
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-[#F3EDE2] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {showScript ? 'Hide Script' : 'Script & Prompt'}
            </button>

            {imageUrl && !imgError && (
              <button
                type="button"
                onClick={() => onVerifyPage(page.id)}
                disabled={isVerifyingThis}
                className="inline-flex items-center gap-1.5 text-stone-300 hover:text-[#4DB8FF] disabled:opacity-50 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {isVerifyingThis ? 'Auditing...' : 'Audit Gate 6'}
              </button>
            )}

            <button
              type="button"
              onClick={() => onGeneratePage(page.id)}
              disabled={isGeneratingThis}
              className="inline-flex items-center gap-1.5 font-medium text-[#E89B3C] hover:text-[#F2AE57] disabled:opacity-50 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isGeneratingThis
                ? 'Generating...'
                : imageUrl && !imgError
                ? 'Regenerate Plate'
                : 'Generate Art'}
            </button>
          </div>
        </footer>
      )}

      {/* Expandable Script, Continuity & Prompt Drawer (Designer Mode Only) */}
      {mode === 'designer' && showScript && (
        <div className="border-t border-stone-800/80 bg-[#09090B] px-4 py-4 text-xs text-stone-300 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h4 className="font-semibold text-[#F3EDE2] mb-1">
                Story Beat Summary
              </h4>
              <p className="leading-relaxed text-stone-400">{page.summary}</p>
            </div>
            <div className="space-y-1 font-mono-tabular text-[11px] text-stone-400">
              <p>Location: {location?.name ?? page.locationId}</p>
              <p>Crowd Density: {page.crowdDensity ?? location?.defaultCrowdDensity ?? 'sparse-patrons'}</p>
              <p>Sword Mode: {page.manifestationMode ?? (page.activeSwords.length > 0 ? 'ethereal-floating' : 'concealed')}</p>
              <p>Xiao Bai Tails Active: {page.xiaoBaiTailsActive}/9</p>
              <p>Dark Qi Master Form: {page.darkQiMasterForm}</p>
              <p>Characters: {page.charactersPresent.join(', ')}</p>
            </div>
          </div>

          {generatedRecord?.visionGate && (
            <div className="border border-stone-800 bg-[#111114] p-3 space-y-1.5">
              <div className="font-semibold text-[#F3EDE2]">
                Gate 6 Vision Critic Verdict: {generatedRecord.visionGate.verdictSummary}
              </div>
              <div className="font-mono-tabular text-[11px] text-stone-400">
                Style {generatedRecord.visionGate.scores.styleAlignment}/100 · Character{' '}
                {generatedRecord.visionGate.scores.characterFidelity}/100 · Text{' '}
                {generatedRecord.visionGate.scores.textLegibility}/100 · Panels{' '}
                {generatedRecord.visionGate.scores.panelStructure}/100 · Zero-Drift{' '}
                {generatedRecord.visionGate.scores.zeroDrift}/100
                {generatedRecord.visionGate.scores.weaponPhysics !== undefined
                  ? ` · Weapon Physics ${generatedRecord.visionGate.scores.weaponPhysics}/100`
                  : ''}
                {generatedRecord.visionGate.scores.environmentConsistency !== undefined
                  ? ` · Env Lock ${generatedRecord.visionGate.scores.environmentConsistency}/100`
                  : ''}
                {generatedRecord.visionGate.scores.frameAndAnatomy !== undefined
                  ? ` · 2-Arm/Frame ${generatedRecord.visionGate.scores.frameAndAnatomy}/100`
                  : ''}
                {generatedRecord.visionGate.scores.crowdCountConsistency !== undefined
                  ? ` · Crowd ${generatedRecord.visionGate.scores.crowdCountConsistency}/100`
                  : ''}
                {generatedRecord.visionGate.scores.etherealSwordPresentation !== undefined
                  ? ` · Ethereal ${generatedRecord.visionGate.scores.etherealSwordPresentation}/100`
                  : ''}
                {generatedRecord.visionGate.scores.worldToolsConsistency !== undefined
                  ? ` · Tools ${generatedRecord.visionGate.scores.worldToolsConsistency}/100`
                  : ''}
                {generatedRecord.visionGate.scores.combatantSeparation !== undefined
                  ? ` · Separation ${generatedRecord.visionGate.scores.combatantSeparation}/100`
                  : ''}
                {generatedRecord.visionGate.scores.facialLandmarkStability !== undefined
                  ? ` · Faces ${generatedRecord.visionGate.scores.facialLandmarkStability}/100`
                  : ''}
                {generatedRecord.visionGate.scores.heavySwordErgonomics !== undefined
                  ? ` · Greatsword ${generatedRecord.visionGate.scores.heavySwordErgonomics}/100`
                  : ''}
              </div>
            </div>
          )}

          <details className="border border-stone-800/80 bg-[#0D0D10] p-3">
            <summary className="cursor-pointer font-medium text-stone-200">
              Compiled Zero-Drift Image Prompt
            </summary>
            <pre className="mt-2 whitespace-pre-wrap font-mono-tabular text-[11px] leading-relaxed text-stone-400">
              {buildPagePrompt(page)}
            </pre>
          </details>
        </div>
      )}
    </article>
  );
};
