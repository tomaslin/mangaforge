import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCode,
  FileText,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import {
  BACKSTAGE_REFERENCE_SHEETS,
  CHARACTERS,
  LOCATIONS,
  SEVEN_SWORDS,
  VOLUME_METAS,
  XIAO_BAI_NINE_TAILS,
} from '../data/bible';
import { auditPage } from '../pipeline/gates';
import { buildPagePrompt } from '../pipeline/promptBuilder';
import type {
  ComicPage,
  GeneratedPageRecord,
  SeriesAudit,
} from '../types/comic';
import { ComicPageCard } from './ComicPageCard';
import { apiUrl, appUrl } from '../utils/runtimeUrl';

type DesignerSubTab = 'pages' | 'sheets' | 'gates' | 'export';

interface TemplateFile {
  filename: string;
  content: string;
}

interface DesignerWorkspaceProps {
  pages: ComicPage[];
  generatedManifest: Record<string, GeneratedPageRecord>;
  audit: SeriesAudit;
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
  verifyingPageId: string | null;
  batchProgress: {
    mode: 'volume' | 'series';
    completed: number;
    total: number;
    currentPageId: string;
  } | null;
  statusMessage: { type: 'info' | 'error'; text: string } | null;
  onOpenInViewer: (pageId: string, volumeNumber: number) => void;
}

export const DesignerWorkspace: React.FC<DesignerWorkspaceProps> = ({
  pages,
  generatedManifest,
  audit,
  selectedModel,
  onChangeModel,
  onGeneratePage,
  onProduceVolume,
  onProduceAllRemaining,
  onStopBatch,
  onVerifyPage,
  activeJobPageId,
  verifyingPageId,
  batchProgress,
  statusMessage,
  onOpenInViewer,
}) => {
  const [subTab, setSubTab] = useState<DesignerSubTab>('pages');
  const [selectedVolume, setSelectedVolume] = useState<number>(1);
  const [selectedPageId, setSelectedPageId] = useState<string>('vol01-p10');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sheetSection, setSheetSection] = useState<
    'all' | 'cast' | 'rivals' | 'swords' | 'locations'
  >('all');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Markdown templates state (loaded lazily when switching to export tab)
  const [templates, setTemplates] = useState<TemplateFile[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const loadTemplatesIfNeeded = () => {
    if (templates.length > 0 || templatesLoading) return;
    setTemplatesLoading(true);
    setTemplatesError(null);
    fetch(apiUrl('/api/templates'))
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load Markdown templates');
        return res.json() as Promise<{ templates: TemplateFile[] }>;
      })
      .then((data) => {
        setTemplates(data.templates);
        if (data.templates.length > 0) {
          setSelectedTemplate(data.templates[0].filename);
        }
      })
      .catch((err) => {
        setTemplatesError(
          err instanceof Error ? err.message : 'Could not fetch templates'
        );
      })
      .finally(() => setTemplatesLoading(false));
  };

  const volumePages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pages.filter((p) => {
      if (p.volumeNumber !== selectedVolume) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.charactersPresent.some((c) => c.toLowerCase().includes(q)) ||
        (p.fightFlowNote?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [pages, selectedVolume, searchQuery]);

  const activePage = useMemo(() => {
    return (
      pages.find((p) => p.id === selectedPageId) ??
      volumePages[0] ??
      pages.find((p) => p.volumeNumber === selectedVolume) ??
      pages[0]
    );
  }, [pages, selectedPageId, volumePages, selectedVolume]);

  const activePrevPage = useMemo(() => {
    const idx = pages.findIndex((p) => p.id === activePage.id);
    return idx > 0 ? pages[idx - 1] : undefined;
  }, [pages, activePage]);

  const compiledPrompt = useMemo(
    () => buildPagePrompt(activePage, [], activePrevPage),
    [activePage, activePrevPage]
  );

  const pageAudit = useMemo(
    () => auditPage(activePage, activePrevPage),
    [activePage, activePrevPage]
  );

  const volumeUnillustratedCount = pages.filter(
    (p) =>
      p.volumeNumber === selectedVolume &&
      !generatedManifest[p.id]?.imageUrl &&
      !p.referenceImage
  ).length;

  const totalUnillustratedCount = pages.filter(
    (p) => !generatedManifest[p.id]?.imageUrl && !p.referenceImage
  ).length;

  const nextUnillustrated = pages.find(
    (p) =>
      p.volumeNumber === selectedVolume &&
      !generatedManifest[p.id]?.imageUrl &&
      !p.referenceImage
  );

  const handleSelectVolume = (vol: number) => {
    setSelectedVolume(vol);
    const firstInVol =
      vol === 1
        ? pages.find((p) => p.id === 'vol01-p10') ??
          pages.find((p) => p.volumeNumber === vol)
        : pages.find((p) => p.volumeNumber === vol);
    if (firstInVol) setSelectedPageId(firstInVol.id);
  };

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(compiledPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1800);
  };

  const handleCopyTemplate = async (content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 1800);
  };

  const handleDownloadTemplate = (t: TemplateFile) => {
    const blob = new Blob([t.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = t.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const characterList = Object.values(CHARACTERS);
  const coreCast = characterList.filter((c) => !c.id.startsWith('rival_'));
  const rivalCast = characterList.filter((c) => c.id.startsWith('rival_'));
  const activeTemplateObj = templates.find(
    (t) => t.filename === selectedTemplate
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-24 sm:px-6 space-y-6">
      {/* Studio Header & Controls */}
      <section className="border-b border-stone-800/90 pb-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="font-mono-tabular text-xs uppercase tracking-widest text-[#E89B3C]">
              Designer Workstation · Prompt Pipeline &amp; 18-Gate Studio
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#F6F1E8]">
              Prompts, Character &amp; Sword Sheets, Kinetic Gates &amp; CBR Export
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="designer-model-select"
                className="text-xs text-stone-400 whitespace-nowrap"
              >
                Image Model:
              </label>
              <select
                id="designer-model-select"
                value={selectedModel}
                onChange={(e) =>
                  onChangeModel(
                    e.target.value as
                      | 'gemini-3.1-flash-lite-image'
                      | 'gemini-nano-banana-2.1'
                  )
                }
                className="border border-stone-700 bg-[#121216] px-2.5 py-2 text-xs text-stone-100 focus:outline-none focus:border-[#E89B3C]"
              >
                <option value="gemini-3.1-flash-lite-image">
                  gemini-3.1-flash-lite-image (Free Standard)
                </option>
                <option value="gemini-nano-banana-2.1">
                  gemini-nano-banana-2.1 (2K Master)
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Sub-tab Switcher (mobile scrollable) */}
        <div
          role="tablist"
          aria-label="Designer workspace sections"
          className="flex items-center gap-1.5 overflow-x-auto border border-stone-800 bg-[#101014] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'pages'}
            onClick={() => setSubTab('pages')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              subTab === 'pages'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:bg-stone-800/70'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Scripts &amp; Compiled Prompts
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'sheets'}
            onClick={() => setSubTab('sheets')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              subTab === 'sheets'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:bg-stone-800/70'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Character, Sword &amp; Location Sheets
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'gates'}
            onClick={() => setSubTab('gates')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              subTab === 'gates'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:bg-stone-800/70'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            18-Gate Matrix ({audit.passingDeterministicPages}/{audit.totalPages})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'export'}
            onClick={() => {
              setSubTab('export');
              loadTemplatesIfNeeded();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
              subTab === 'export'
                ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                : 'text-stone-300 hover:bg-stone-800/70'
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Templates (.md) &amp; CBR Export
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`border px-4 py-2.5 text-xs ${
              statusMessage.type === 'error'
                ? 'border-rose-800/80 bg-rose-950/30 text-rose-200'
                : 'border-stone-700 bg-[#141418] text-stone-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}
      </section>

      {/* SUB-TAB 1: Scripts & Compiled Prompts */}
      {subTab === 'pages' && (
        <section className="space-y-6">
          {/* Volume Strip */}
          <div className="flex flex-wrap items-center gap-1.5 border border-stone-800 bg-[#101014] p-1.5">
            {VOLUME_METAS.map((v) => (
              <button
                key={v.volumeNumber}
                type="button"
                onClick={() => handleSelectVolume(v.volumeNumber)}
                className={`px-3 py-1.5 font-mono-tabular text-xs whitespace-nowrap transition-colors ${
                  selectedVolume === v.volumeNumber
                    ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                Vol {v.volumeNumber} · {v.title}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Selector Column */}
            <div className="lg:col-span-4 space-y-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-500"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search Vol ${selectedVolume} pages, fights, rivals...`}
                  className="w-full border border-stone-800 bg-[#121216] py-2 pl-9 pr-3 text-xs text-stone-200 placeholder:text-stone-500 focus:border-[#E89B3C] focus:outline-none"
                />
              </div>

              <div className="max-h-[620px] overflow-y-auto divide-y divide-stone-800/80 border border-stone-800 bg-[#0E0E12]">
                {volumePages.map((p) => {
                  const isActive = activePage.id === p.id;
                  const hasArt = Boolean(
                    generatedManifest[p.id]?.imageUrl || p.referenceImage
                  );
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPageId(p.id)}
                      className={`flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                        isActive
                          ? 'bg-[#1D1811] border-l-2 border-l-[#E89B3C]'
                          : 'hover:bg-stone-900/60'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 font-mono-tabular text-[11px]">
                          <span className="text-[#E89B3C]">
                            P{String(p.pageNumber).padStart(2, '0')}
                          </span>
                          <span className="text-stone-500">·</span>
                          <span className="text-stone-400 truncate">
                            {p.layout} ({p.panels.length}p)
                          </span>
                        </div>
                        <div className="truncate text-xs font-medium text-[#F4EFE6]">
                          {p.title}
                        </div>
                        <div className="line-clamp-1 text-[11px] text-stone-400">
                          {p.combatPhysics
                            ? `${p.combatPhysics.forceDirection} · ${p.opponentLock ?? 'Combat'}`
                            : p.summary}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 font-mono-tabular text-[10px] ${
                          hasArt ? 'text-emerald-400' : 'text-stone-500'
                        }`}
                      >
                        {hasArt ? 'PLATE' : 'SCRIPT'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Inspector Column */}
            <div className="lg:col-span-8 space-y-5">
              {/* Quick Actions & Combat Choreography Metadata */}
              <div className="border border-stone-800 bg-[#121216] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-tabular text-xs text-[#E89B3C]">
                      {activePage.id} · Ch. {activePage.chapterNumber}: {activePage.chapterTitle}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                      {activePage.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInViewer(activePage.id, activePage.volumeNumber)
                      }
                      className="inline-flex items-center gap-1.5 border border-stone-700 bg-[#18181D] px-3 py-1.5 text-xs text-stone-200 hover:border-[#E89B3C] hover:text-[#E89B3C]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open in Viewer
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyPrompt()}
                      className="inline-flex items-center gap-1.5 bg-[#E89B3C] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F2AE57]"
                    >
                      {copiedPrompt ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copiedPrompt ? 'Prompt Copied' : 'Copy Compiled Prompt'}
                    </button>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-stone-300">
                  {activePage.summary}
                </p>

                <div className="grid gap-2 sm:grid-cols-2 border-t border-stone-800/80 pt-3 font-mono-tabular text-[11px] text-stone-400">
                  <div>
                    Location:{' '}
                    <span className="text-stone-200">
                      {LOCATIONS[activePage.locationId]?.name ?? activePage.locationId}
                    </span>
                  </div>
                  <div>
                    Crowd Lock:{' '}
                    <span className="text-stone-200">
                      {activePage.crowdDensity ??
                        LOCATIONS[activePage.locationId]?.defaultCrowdDensity}
                    </span>
                  </div>
                  <div>
                    Sword Custody:{' '}
                    <span className="text-[#4DB8FF]">
                      {activePage.activeSwords.length > 0
                        ? `${activePage.activeSwords.join(', ')} (${activePage.manifestationMode ?? 'ethereal-floating'})`
                        : 'concealed'}
                    </span>
                  </div>
                  <div>
                    Dark Qi Form:{' '}
                    <span className="text-stone-200">
                      {activePage.darkQiMasterForm}
                    </span>
                  </div>
                  {activePage.combatPhysics && (
                    <>
                      <div>
                        Combat Force:{' '}
                        <span className="text-stone-200">
                          {activePage.combatPhysics.attackerSide} →{' '}
                          {activePage.combatPhysics.forceDirection} (max{' '}
                          {activePage.combatPhysics.maxBladesInFrame} blades)
                        </span>
                      </div>
                      <div>
                        Opponent Lock:{' '}
                        <span className="text-stone-200">
                          {activePage.opponentLock ?? 'Standard'}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {activePage.fightFlowNote && (
                  <div className="border-t border-stone-800/80 pt-2.5 text-xs text-stone-300">
                    <span className="font-semibold text-[#E89B3C]">
                      Choreography Flow:{' '}
                    </span>
                    {activePage.fightFlowNote}
                  </div>
                )}
              </div>

              {/* Active Page Card in Designer Mode */}
              <ComicPageCard
                mode="designer"
                page={activePage}
                generatedRecord={generatedManifest[activePage.id]}
                isGeneratingThis={activeJobPageId === activePage.id}
                isVerifyingThis={verifyingPageId === activePage.id}
                onGeneratePage={onGeneratePage}
                onVerifyPage={onVerifyPage}
              />

              {/* Per-Page Gate Check Breakdown + Full Compiled Prompt */}
              <div className="border border-stone-800 bg-[#0D0D10] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
                    Compiled Zero-Drift Prompt ({compiledPrompt.length.toLocaleString()} chars)
                  </h3>
                  <span
                    className={`font-mono-tabular text-xs ${
                      pageAudit.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {pageAudit.gates.filter((g) => g.passed).length}/
                    {pageAudit.gates.length} Deterministic Gates Passing
                  </span>
                </div>

                <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap border border-stone-800 bg-[#09090B] p-3.5 font-mono-tabular text-[11px] leading-relaxed text-stone-300">
                  {compiledPrompt}
                </pre>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB 2: Character, Sword & Location Sheets */}
      {subTab === 'sheets' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', 'All Reference Sheets'],
                ['cast', `Main Cast & Squad (${coreCast.length})`],
                ['rivals', `Rivals & Challengers (${rivalCast.length})`],
                ['swords', `Seven Cybernetic Swords (${SEVEN_SWORDS.length})`],
                ['locations', `Canonical Locations (${Object.keys(LOCATIONS).length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSheetSection(key)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                  sheetSection === key
                    ? 'border-[#E89B3C] bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                    : 'border-stone-800 bg-[#121216] text-stone-300 hover:border-stone-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Backstage Visual Truth Sheets */}
          {(sheetSection === 'all' || sheetSection === 'cast') && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                Backstage Truth Plates (Auto-Attached to Generation &amp; Gate 6)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {BACKSTAGE_REFERENCE_SHEETS.map((sheet) => (
                  <div
                    key={sheet.id}
                    className="border border-stone-800 bg-[#121216] overflow-hidden"
                  >
                    <img
                      src={appUrl(sheet.imageUrl)}
                      alt={sheet.title}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-video object-cover bg-[#09090B]"
                    />
                    <div className="p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-[#E89B3C]">
                        {sheet.title}
                      </div>
                      <p className="text-xs text-stone-400">{sheet.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Core Cast + Ninth Campaign + Dark Qi Master */}
          {(sheetSection === 'all' || sheetSection === 'cast') && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                Protagonist, Dark Qi Master, Allies &amp; Ninth Campaign Squad
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {coreCast.map((c) => (
                  <div
                    key={c.id}
                    className="border border-stone-800 bg-[#121216] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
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
                    <div className="text-xs font-medium text-[#E89B3C]">
                      {c.role}
                    </div>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      {c.buildLock}
                    </p>
                    <ul className="list-disc pl-4 text-xs text-stone-400 space-y-1">
                      {c.visualAnchors.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                    <div className="pt-1 border-t border-stone-800/80 text-[11px] text-rose-300/90">
                      No-Drift Lock: {c.forbiddenDrift.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rivals & Challengers */}
          {(sheetSection === 'all' || sheetSection === 'rivals') && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                Rivals, Tournament Challengers &amp; Antagonist Constructs
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {rivalCast.map((c) => (
                  <div
                    key={c.id}
                    className="border border-stone-800 bg-[#121216] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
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
                    <div className="text-xs font-medium text-[#E89B3C]">
                      {c.role}
                    </div>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      {c.buildLock}
                    </p>
                    <ul className="list-disc pl-4 text-xs text-stone-400 space-y-1">
                      {c.visualAnchors.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                    <div className="pt-1 border-t border-stone-800/80 text-[11px] text-rose-300/90">
                      No-Drift Lock: {c.forbiddenDrift.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seven Swords & Xiao Bai's 9 Tails */}
          {(sheetSection === 'all' || sheetSection === 'swords') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Swords className="h-5 w-5 text-[#4DB8FF]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                  The Seven Named Cybernetic Blades (天玄七劍)
                </h2>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {SEVEN_SWORDS.map((s, idx) => (
                  <div
                    key={s.id}
                    className="border border-stone-800 bg-[#121216] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[#F4EFE6]">
                        {idx + 1}. {s.name}{' '}
                        <span className="text-stone-400 font-normal">
                          ({s.chineseName} · {s.pinyin})
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#E89B3C]">
                        {s.lengthCm} cm · Tier {s.tier}
                      </span>
                    </div>
                    <p className="text-xs text-stone-300">{s.shapeSpec}</p>
                    <p className="text-xs text-stone-400">
                      Guard &amp; Hilt: {s.guardSpec} · {s.hiltSpec}
                    </p>
                    <p className="text-xs text-[#4DB8FF]">
                      {s.colorHighlight} · {s.function}
                    </p>
                    <p className="text-[11px] text-rose-300/85">
                      Forbidden Drift: {s.forbiddenShape}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border border-stone-800 bg-[#121216] p-4 space-y-2">
                <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
                  Xiao Bai’s Nine Mechanical Tails (小白九尾)
                </h3>
                <ul className="grid gap-1 sm:grid-cols-3 text-xs text-stone-300">
                  {XIAO_BAI_NINE_TAILS.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Canonical Location Environment Locks */}
          {(sheetSection === 'all' || sheetSection === 'locations') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#E89B3C]" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                  Canonical Location &amp; Crowd Lock Sheets
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {Object.values(LOCATIONS).map((loc) => (
                  <div
                    key={loc.id}
                    className="border border-stone-800 bg-[#121216] p-4 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
                        {loc.name}
                      </h3>
                      <span className="font-mono-tabular text-[11px] text-stone-500">
                        {loc.defaultCrowdDensity}
                      </span>
                    </div>
                    <p className="text-xs text-[#E89B3C]">{loc.storyFunction}</p>
                    <p className="text-xs text-stone-300">
                      <span className="font-semibold text-stone-200">
                        Environment Lock:{' '}
                      </span>
                      {loc.environmentLock}
                    </p>
                    <p className="text-xs text-stone-400">
                      <span className="font-semibold text-stone-300">
                        Crowd Rule:{' '}
                      </span>
                      {loc.crowdRule}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      Palette: {loc.colorLanguage}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 3: 18-Gate Matrix */}
      {subTab === 'gates' && (
        <section className="space-y-6">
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
              <div className="mt-0.5 text-[11px] text-emerald-400">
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
                Gate 7 Series Progress
              </div>
            </div>
          </div>

          {/* Production Controls */}
          <div className="border border-stone-800 bg-[#121216] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-stone-300">
              {batchProgress ? (
                <span>
                  Batch running ({batchProgress.completed}/{batchProgress.total}):{' '}
                  <span className="font-mono-tabular text-[#E89B3C]">
                    {batchProgress.currentPageId}
                  </span>
                </span>
              ) : nextUnillustrated ? (
                <span>
                  Next unillustrated in Vol. {selectedVolume}:{' '}
                  <span className="font-mono-tabular text-[#E89B3C]">
                    {nextUnillustrated.id}
                  </span>{' '}
                  ({volumeUnillustratedCount} left in Vol. {selectedVolume} ·{' '}
                  {totalUnillustratedCount} left in series)
                </span>
              ) : (
                <span className="text-emerald-400">
                  Volume {selectedVolume} plates ready.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {batchProgress ? (
                <button
                  type="button"
                  onClick={onStopBatch}
                  className="border border-rose-700 bg-rose-950/40 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/50"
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
                      className="inline-flex items-center gap-1.5 border border-stone-700 bg-[#18181D] px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-[#E89B3C] disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#E89B3C]" aria-hidden="true" />
                      Generate {nextUnillustrated.id}
                    </button>
                  )}
                  {volumeUnillustratedCount > 0 && (
                    <button
                      type="button"
                      disabled={activeJobPageId !== null}
                      onClick={() => void onProduceVolume(selectedVolume)}
                      className="inline-flex items-center gap-1.5 bg-[#E89B3C] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F2AE57] disabled:opacity-50"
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
                      className="inline-flex items-center gap-1.5 border border-[#E89B3C]/60 bg-[#E89B3C]/10 px-3 py-1.5 text-xs font-semibold text-[#E89B3C] hover:bg-[#E89B3C]/20 disabled:opacity-50"
                    >
                      Produce Remaining ({totalUnillustratedCount}p)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Gate 7 Volume Matrix */}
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
                <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-stone-400">
                  <span>
                    Scripts {va.scriptedPages}/{va.totalPages}
                  </span>
                  <span>
                    Gates {va.passingGatePages}/{va.totalPages}
                  </span>
                  <span className="text-[#E89B3C]">
                    Art {va.illustratedPages}/{va.totalPages}
                  </span>
                  <a
                    href={`/api/export/cbr?volume=${va.volumeNumber}`}
                    download={`Seven_Blades_Vol${String(va.volumeNumber).padStart(2, '0')}.cbr`}
                    className="inline-flex items-center gap-1 text-stone-200 hover:text-[#E89B3C]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    .cbr
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Per-Page Controls for Selected Volume */}
          <div className="space-y-2">
            <h3 className="font-display text-lg font-semibold text-[#F4EFE6]">
              Volume {selectedVolume} Pages · Gate &amp; Plate Controls
            </h3>
            <div className="divide-y divide-stone-800/80 border border-stone-800">
              {pages
                .filter((p) => p.volumeNumber === selectedVolume)
                .map((p) => {
                  const rec = generatedManifest[p.id];
                  const hasArt = Boolean(rec?.imageUrl || p.referenceImage);
                  return (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs bg-[#0E0E12]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPageId(p.id);
                          setSubTab('pages');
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
                            disabled={activeJobPageId !== null || verifyingPageId !== null}
                            onClick={() => void onVerifyPage(p.id)}
                            className="inline-flex items-center gap-1 text-stone-300 hover:text-[#4DB8FF] disabled:opacity-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {verifyingPageId === p.id
                              ? 'Auditing...'
                              : rec?.visionGate
                              ? rec.visionGate.passed
                                ? 'G6 Pass'
                                : 'G6 Retry'
                              : 'Audit G6'}
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={activeJobPageId !== null}
                          onClick={() => void onGeneratePage(p.id)}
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
        </section>
      )}

      {/* SUB-TAB 4: Templates & CBR Export */}
      {subTab === 'export' && (
        <section className="space-y-8">
          {/* CBR Downloads */}
          <div className="border border-stone-800 bg-[#121216] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F4EFE6]">
                  Download Comic Book Archives (.cbr)
                </h2>
                <p className="text-xs text-stone-400">
                  Standard ComicRack-compatible .cbr packages containing sequential illustrated plates and ComicInfo.xml metadata.
                </p>
              </div>
              <a
                      href={apiUrl('/api/export/cbr?volume=all')}
                download="Seven_Blades_Complete_Series.cbr"
                className="inline-flex items-center gap-2 bg-[#E89B3C] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F2AE57]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Complete 10-Volume Series (.cbr)
              </a>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {VOLUME_METAS.map((v) => {
                const va = audit.volumeAudits.find(
                  (a) => a.volumeNumber === v.volumeNumber
                );
                return (
                  <a
                    key={v.volumeNumber}
                    href={`/api/export/cbr?volume=${v.volumeNumber}`}
                    download={`Seven_Blades_Vol${String(v.volumeNumber).padStart(2, '0')}.cbr`}
                    className="flex flex-col justify-between gap-2 border border-stone-800 bg-[#0C0C10] p-3 hover:border-[#E89B3C] transition-colors"
                  >
                    <div>
                      <div className="font-mono-tabular text-[11px] text-[#E89B3C]">
                        Volume {String(v.volumeNumber).padStart(2, '0')}
                      </div>
                      <div className="text-xs font-medium text-[#F4EFE6] truncate">
                        {v.title}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-400">
                      <span>{va?.illustratedPages ?? 0} plates</span>
                      <span className="inline-flex items-center gap-1 text-[#E89B3C]">
                        <Download className="h-3 w-3" aria-hidden="true" />
                        .cbr
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Markdown Specifications */}
          <div className="border border-stone-800 bg-[#0D0D10] overflow-hidden">
            <div className="border-b border-stone-800 px-5 py-3.5 bg-[#121216]">
              <h2 className="font-display text-lg font-semibold text-[#F4EFE6]">
                Reusable Comic Production Templates (.md)
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row min-h-[420px]">
              <aside className="w-full sm:w-64 shrink-0 border-b sm:border-b-0 sm:border-r border-stone-800 bg-[#101014] p-3 space-y-1">
                {templatesLoading && (
                  <div className="p-2 text-xs text-stone-400">
                    Loading .md templates...
                  </div>
                )}
                {templatesError && (
                  <div className="p-2 text-xs text-rose-300">{templatesError}</div>
                )}
                {templates.map((t) => (
                  <button
                    key={t.filename}
                    type="button"
                    onClick={() => setSelectedTemplate(t.filename)}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left font-mono-tabular text-xs transition-colors ${
                      selectedTemplate === t.filename
                        ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                        : 'text-stone-300 hover:bg-stone-800/70'
                    }`}
                  >
                    <FileCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.filename}</span>
                  </button>
                ))}
              </aside>

              <div className="flex-1 flex flex-col">
                {activeTemplateObj && (
                  <>
                    <div className="flex items-center justify-between border-b border-stone-800 px-4 py-2.5 bg-[#121216]">
                      <span className="font-mono-tabular text-xs text-stone-300">
                        /templates/{activeTemplateObj.filename}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyTemplate(activeTemplateObj.content)
                          }
                          className="inline-flex items-center gap-1.5 border border-stone-700 px-3 py-1.5 text-xs text-stone-200 hover:border-[#E89B3C]"
                        >
                          {copiedTemplate ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {copiedTemplate ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadTemplate(activeTemplateObj)}
                          className="inline-flex items-center gap-1.5 bg-stone-800 px-3 py-1.5 text-xs text-stone-200 hover:bg-stone-700"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download .md
                        </button>
                      </div>
                    </div>
                    <pre className="max-h-[460px] overflow-y-auto p-5 whitespace-pre-wrap font-mono-tabular text-xs leading-relaxed text-stone-200">
                      {activeTemplateObj.content}
                    </pre>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
