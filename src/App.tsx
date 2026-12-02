import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { VOLUME_METAS } from './data/bible';
import { ALL_PAGES } from './data/volumes/index';
import { STORY_DEFINITIONS, STORY_MAP } from './data/stories';
import { auditFullSeries } from './pipeline/gates';
import type { GeneratedPageRecord, SeriesAudit } from './types/comic';
import { TopBar, type AppMode } from './components/TopBar';
import { ComicPageCard } from './components/ComicPageCard';
import { VolumesDrawer } from './components/VolumesDrawer';
import { DesignerWorkspace } from './components/DesignerWorkspace';
import { StoryPageCard } from './components/StoryPageCard';
import { StoryIndexDrawer } from './components/StoryIndexDrawer';
import { apiUrl, STATIC_ONLY } from './utils/runtimeUrl';

export default function App() {
  const [activeMode, setActiveMode] = useState<AppMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'designer' && !STATIC_ONLY) return 'designer';
    }
    return 'viewer';
  });
  const [viewerIndexOpen, setViewerIndexOpen] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('story') ?? 'seven-blades';
    }
    return 'seven-blades';
  });
  const [activeVolumeFilter, setActiveVolumeFilter] = useState<number | 'all'>('all');
  const [generatedManifest, setGeneratedManifest] = useState<
    Record<string, GeneratedPageRecord>
  >({});
  const [serverAudit, setServerAudit] = useState<SeriesAudit | null>(null);
  const [selectedModel, setSelectedModel] = useState<
    'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1'
  >('gemini-3.1-flash-lite-image');
  const [activeJobPageId, setActiveJobPageId] = useState<string | null>(null);
  const [verifyingPageId, setVerifyingPageId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{
    mode: 'volume' | 'series';
    completed: number;
    total: number;
    currentPageId: string;
  } | null>(null);
  const stopBatchRef = useRef(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);

  const clientAudit = useMemo(
    () => serverAudit ?? auditFullSeries(ALL_PAGES, generatedManifest),
    [serverAudit, generatedManifest]
  );

  const activeStory = STORY_MAP[selectedStoryId] ?? STORY_DEFINITIONS[0];
  const storyIsSevenBlades = activeStory.id === 'seven-blades';
  const storyVolumeNumbers = useMemo(
    () => [...new Set(activeStory.pages.map((page) => page.volumeNumber))].sort((a, b) => a - b),
    [activeStory]
  );

  useEffect(() => {
    if (STATIC_ONLY) return;
    fetch(apiUrl('/api/produce/status'))
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            manifest: Record<string, GeneratedPageRecord>;
            audit: SeriesAudit;
          } | null
        ) => {
          if (data) {
            setGeneratedManifest(data.manifest);
            setServerAudit(data.audit);
          }
        }
      )
      .catch(() => {
        // Fallback to deterministic client audit if server manifest unreachable
      });
  }, []);

  const visiblePages = useMemo(() => {
    if (activeVolumeFilter === 'all') return activeStory.pages;
    return activeStory.pages.filter((p) => p.volumeNumber === activeVolumeFilter);
  }, [activeStory, activeVolumeFilter]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const jumpToVolume = useCallback((volumeNumber: number) => {
    setActiveMode('viewer');
    setActiveVolumeFilter(volumeNumber);
    requestAnimationFrame(() => {
      const el = document.getElementById(`volume-header-${volumeNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);

  const jumpToPage = useCallback((pageId: string, volumeNumber?: number) => {
    setActiveMode('viewer');
    if (volumeNumber !== undefined) {
      setActiveVolumeFilter(volumeNumber);
    } else {
      setActiveVolumeFilter('all');
    }
    setTimeout(() => {
      const el = document.getElementById(pageId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  const handleStoryChange = useCallback((storyId: string) => {
    setSelectedStoryId(storyId);
    setActiveVolumeFilter('all');
    setViewerIndexOpen(false);
    window.history.replaceState({}, '', `?story=${encodeURIComponent(storyId)}`);
  }, []);

  const handleGeneratePage = useCallback(
    async (pageId: string): Promise<boolean> => {
      setActiveJobPageId(pageId);
      setStatusMessage({
        type: 'info',
        text: `Generating ${pageId} anchored to reference style plates and auditing via Gate 6...`,
      });
      try {
        const res = await fetch(apiUrl('/api/produce/generate'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId,
            model: selectedModel,
            maxRetries: 2,
          }),
        });
        const data = (await res.json()) as {
          record?: GeneratedPageRecord;
          audit?: SeriesAudit;
          error?: string;
        };
        if (!res.ok || !data.record) {
          throw new Error(data.error ?? 'Failed to generate comic page');
        }
        setGeneratedManifest((prev) => ({
          ...prev,
          [data.record!.pageId]: data.record!,
        }));
        if (data.audit) setServerAudit(data.audit);

        const g6 = data.record.visionGate;
        setStatusMessage({
          type: 'info',
          text: g6
            ? `${pageId} generated in ${data.record.attempts} attempt(s). Gate 6: ${
                g6.passed ? 'PASSED' : 'NEEDS REVIEW'
              } — ${g6.verdictSummary}`
            : `${pageId} generated and saved.`,
        });
        return true;
      } catch (err) {
        setStatusMessage({
          type: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'Image generation failed unexpectedly.',
        });
        return false;
      } finally {
        setActiveJobPageId(null);
      }
    },
    [selectedModel]
  );

  const runBatchQueue = useCallback(
    async (mode: 'volume' | 'series', targetPages: typeof ALL_PAGES) => {
      if (targetPages.length === 0) return;
      stopBatchRef.current = false;
      for (let i = 0; i < targetPages.length; i++) {
        if (stopBatchRef.current) {
          setStatusMessage({
            type: 'info',
            text: `Batch stopped after ${i} of ${targetPages.length} pages.`,
          });
          break;
        }
        const page = targetPages[i];
        setBatchProgress({
          mode,
          completed: i,
          total: targetPages.length,
          currentPageId: page.id,
        });
        const ok = await handleGeneratePage(page.id);
        if (!ok) {
          break;
        }
      }
      setBatchProgress(null);
    },
    [handleGeneratePage]
  );

  const handleProduceVolume = useCallback(
    async (volumeNumber: number) => {
      const missing = ALL_PAGES.filter(
        (p) =>
          p.volumeNumber === volumeNumber &&
          !generatedManifest[p.id]?.imageUrl &&
          !p.referenceImage
      );
      await runBatchQueue('volume', missing);
    },
    [generatedManifest, runBatchQueue]
  );

  const handleProduceAllRemaining = useCallback(async () => {
    const missing = ALL_PAGES.filter(
      (p) => !generatedManifest[p.id]?.imageUrl && !p.referenceImage
    );
    await runBatchQueue('series', missing);
  }, [generatedManifest, runBatchQueue]);

  const handleStopBatch = useCallback(() => {
    stopBatchRef.current = true;
  }, []);

  const handleVerifyPage = useCallback(async (pageId: string) => {
    setVerifyingPageId(pageId);
    setStatusMessage({
      type: 'info',
      text: `Running Gate 6 Multimodal Vision Consistency Critic on ${pageId}...`,
    });
    try {
      const res = await fetch(apiUrl('/api/produce/verify'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId }),
      });
      const data = (await res.json()) as {
        pageId?: string;
        visionGate?: GeneratedPageRecord['visionGate'];
        error?: string;
      };
      if (!res.ok || !data.visionGate) {
        throw new Error(data.error ?? 'Gate 6 vision audit failed');
      }
      setGeneratedManifest((prev) => {
        const existing = prev[pageId];
        return {
          ...prev,
          [pageId]: {
            pageId,
            imageUrl:
              existing?.imageUrl ??
              ALL_PAGES.find((p) => p.id === pageId)?.referenceImage ??
              '',
            createdAt: existing?.createdAt ?? new Date().toISOString(),
            attempts: existing?.attempts ?? 1,
            visionGate: data.visionGate!,
          },
        };
      });
      setStatusMessage({
        type: 'info',
        text: `Gate 6 Audit for ${pageId}: ${
          data.visionGate.passed ? 'PASSED' : 'DRIFT DETECTED'
        } — ${data.visionGate.verdictSummary}`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Vision verification failed.',
      });
    } finally {
      setVerifyingPageId(null);
    }
  }, []);

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[#0B0B0D] text-[#EDE8DF]">
      <TopBar
        activeMode={activeMode}
        storyTitle={activeStory.title}
          onSelectMode={(mode) => {
            if (STATIC_ONLY && mode === 'designer') return;
          setActiveMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        storyId={activeStory.id}
        stories={STORY_DEFINITIONS}
        onStoryChange={handleStoryChange}
        activeVolumeFilter={activeVolumeFilter}
        onOpenViewerIndex={() => setViewerIndexOpen(true)}
        onScrollToTop={scrollToTop}
      />

      {activeMode === 'viewer' ? (
        <main className="mx-auto max-w-[900px] px-3 pt-6 pb-20 sm:px-6 sm:pt-8">
          {/* Pure Reader Opening Masthead */}
          <section className="mb-7 border-b border-stone-800/90 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
              <span className="font-mono-tabular text-[#E89B3C]">
                {activeStory.nativeTitle}
              </span>
              <span aria-hidden="true">/</span>
              <span>{storyVolumeNumbers.length} Volumes · {activeStory.pages.length} Pages</span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F6F1E8] text-balance">
              {activeStory.title}
            </h1>

            <p className="mt-2.5 max-w-2xl text-sm sm:text-base leading-relaxed text-stone-300">
              {activeStory.description}
            </p>

            {/* Mobile-Friendly Volume Filter Bar */}
            <div
              aria-label="Volume reader filter"
              className="mt-5 flex items-center gap-1.5 overflow-x-auto border border-stone-800/90 bg-[#101014] p-1.5 sm:flex-wrap"
            >
              <button
                type="button"
                onClick={() => setActiveVolumeFilter('all')}
                className={`px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeVolumeFilter === 'all'
                    ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                All ({activeStory.pages.length}p)
              </button>
              {storyVolumeNumbers.map((volumeNumber) => (
                <button
                  key={volumeNumber}
                  type="button"
                  onClick={() => setActiveVolumeFilter(volumeNumber)}
                  className={`px-3 py-2 font-mono-tabular text-xs transition-colors whitespace-nowrap shrink-0 ${
                    activeVolumeFilter === volumeNumber
                      ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                      : 'text-stone-400 hover:text-stone-100'
                  }`}
                >
                  Vol {volumeNumber}
                </button>
              ))}
            </div>
          </section>

          {/* Pure Distraction-Free Comic Scroll Stream */}
          <section
            aria-label="Graphic novel vertical reader"
            data-testid="comic-scroll-pane"
            className="space-y-8"
          >
            {visiblePages.map((page, index) => {
              const isFirstPageOfVolume =
                index === 0 ||
                visiblePages[index - 1].volumeNumber !== page.volumeNumber;
              const volMeta = storyIsSevenBlades && isFirstPageOfVolume
                ? VOLUME_METAS.find((v) => v.volumeNumber === page.volumeNumber)
                : null;

              return (
                <div key={page.id} className="space-y-5">
                  {(volMeta || isFirstPageOfVolume) && (
                    <header
                      id={`volume-header-${page.volumeNumber}`}
                      className="scroll-mt-24 border-b border-stone-800 pt-3 pb-3.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono-tabular text-xs uppercase tracking-widest text-[#E89B3C]">
                          Volume {String(page.volumeNumber).padStart(2, '0')} · {volMeta?.chineseTitle ?? activeStory.nativeTitle}
                        </span>
                        <span className="font-mono-tabular text-xs text-stone-400">
                          {volMeta?.tone ?? activeStory.tone}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
                        {volMeta?.title ?? `Volume ${page.volumeNumber}`}
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm text-stone-400 leading-relaxed">
                        {volMeta?.purpose ?? activeStory.description}
                      </p>
                    </header>
                  )}

                  {storyIsSevenBlades ? (
                    <ComicPageCard
                      mode="viewer"
                      page={page as (typeof ALL_PAGES)[number]}
                      generatedRecord={generatedManifest[page.id]}
                      isGeneratingThis={false}
                      isVerifyingThis={false}
                      onGeneratePage={() => {}}
                      onVerifyPage={() => {}}
                    />
                  ) : (
                    <StoryPageCard page={page} />
                  )}
                </div>
              );
            })}
          </section>

          {/* Quiet End-of-Scroll Colophon */}
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-stone-800 pt-6 text-xs text-stone-500">
            <span>
              {activeStory.title} ({activeStory.nativeTitle}) · {storyVolumeNumbers.length} Volumes · {activeStory.pages.length} Pages
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-[#E89B3C]"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              Return to Top
            </button>
          </footer>
        </main>
      ) : STATIC_ONLY ? null : (
        <DesignerWorkspace
          pages={ALL_PAGES}
          generatedManifest={generatedManifest}
          audit={clientAudit}
          selectedModel={selectedModel}
          onChangeModel={setSelectedModel}
          onGeneratePage={handleGeneratePage}
          onProduceVolume={handleProduceVolume}
          onProduceAllRemaining={handleProduceAllRemaining}
          onStopBatch={handleStopBatch}
          onVerifyPage={handleVerifyPage}
          activeJobPageId={activeJobPageId}
          verifyingPageId={verifyingPageId}
          batchProgress={batchProgress}
          statusMessage={statusMessage}
          onOpenInViewer={(pageId, volNum) => jumpToPage(pageId, volNum)}
        />
      )}

      {/* Pure Reader Volume & Page Index Drawer */}
      {storyIsSevenBlades ? (
        <VolumesDrawer
          isOpen={viewerIndexOpen}
          onClose={() => setViewerIndexOpen(false)}
          pages={ALL_PAGES}
          activeVolumeFilter={activeVolumeFilter}
          readerIndexOnly={true}
          onJumpToVolume={jumpToVolume}
          onJumpToPage={(pageId, volNum) => jumpToPage(pageId, volNum)}
        />
      ) : (
        <StoryIndexDrawer
          story={activeStory}
          isOpen={viewerIndexOpen}
          onClose={() => setViewerIndexOpen(false)}
          activeVolumeFilter={activeVolumeFilter}
          onJumpToVolume={jumpToVolume}
          onJumpToPage={(pageId, volNum) => jumpToPage(pageId, volNum)}
        />
      )}
    </div>
  );
}
