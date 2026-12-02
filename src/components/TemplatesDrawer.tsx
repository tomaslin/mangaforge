import React, { useEffect, useState } from 'react';
import { X, Copy, Download, Check, FileCode } from 'lucide-react';

interface TemplateFile {
  filename: string;
  content: string;
}

interface TemplatesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplatesDrawer: React.FC<TemplatesDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [templates, setTemplates] = useState<TemplateFile[]>([]);
  const [selectedName, setSelectedName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || templates.length > 0) return;
    setLoading(true);
    setError(null);
    fetch('/api/templates')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load Markdown templates');
        return res.json() as Promise<{ templates: TemplateFile[] }>;
      })
      .then((data) => {
        setTemplates(data.templates);
        if (data.templates.length > 0) {
          setSelectedName(data.templates[0].filename);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Could not fetch templates');
      })
      .finally(() => setLoading(false));
  }, [isOpen, templates.length]);

  if (!isOpen) return null;

  const activeTemplate = templates.find((t) => t.filename === selectedName);

  const handleCopy = async () => {
    if (!activeTemplate) return;
    await navigator.clipboard.writeText(activeTemplate.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!activeTemplate) return;
    const blob = new Blob([activeTemplate.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeTemplate.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-label="Reusable Markdown Templates"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
    >
      <div className="flex h-full w-full max-w-4xl flex-col border-l border-stone-800 bg-[#0D0D10] text-[#EDE8DF]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F4EFE6]">
              Reusable Comic Production Templates (.md)
            </h2>
            <p className="text-xs text-stone-400">
              Generic Markdown specifications for process, story bible, typography, consistency gates, and prompts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Templates drawer"
            className="rounded-md p-2 text-stone-400 hover:bg-stone-800 hover:text-white focus-visible:outline-2 focus-visible:outline-[#E89B3C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col sm:flex-row overflow-hidden">
          {/* File list */}
          <aside className="w-full sm:w-64 shrink-0 border-b sm:border-b-0 sm:border-r border-stone-800 bg-[#101014] overflow-y-auto p-3 space-y-1">
            {loading && (
              <div className="p-3 text-xs text-stone-400">Loading .md files...</div>
            )}
            {error && (
              <div className="p-3 text-xs text-rose-300">{error}</div>
            )}
            {templates.map((t) => (
              <button
                key={t.filename}
                type="button"
                onClick={() => setSelectedName(t.filename)}
                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left font-mono-tabular text-xs transition-colors ${
                  selectedName === t.filename
                    ? 'bg-[#E89B3C] text-[#0B0B0D] font-semibold'
                    : 'text-stone-300 hover:bg-stone-800/70'
                }`}
              >
                <FileCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.filename}</span>
              </button>
            ))}
          </aside>

          {/* Content pane */}
          <div className="flex flex-1 flex-col overflow-hidden">
            {activeTemplate && (
              <>
                <div className="flex items-center justify-between border-b border-stone-800 px-5 py-2.5 bg-[#121216]">
                  <span className="font-mono-tabular text-xs text-stone-300">
                    /templates/{activeTemplate.filename}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-700 px-3 py-1.5 text-xs text-stone-200 hover:border-[#E89B3C] hover:text-[#E89B3C]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copied ? 'Copied' : 'Copy Markdown'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 rounded-md bg-stone-800 px-3 py-1.5 text-xs text-stone-200 hover:bg-stone-700"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  <pre className="whitespace-pre-wrap font-mono-tabular text-xs leading-relaxed text-stone-200">
                    {activeTemplate.content}
                  </pre>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
