import { ChangeEvent, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  CodingProblem,
  DailyActivityMap,
  ProgressMap,
  SheetId,
  SheetProgressStore,
} from '../types/problem';
import {
  generateCsvContent,
  generateMarkdownTable,
} from '../utils/exporters';
import { downloadFile } from '../utils/storage';

interface ExportViewProps {
  sheetId: SheetId;
  sheetName: string;
  problems: CodingProblem[];
  progress: ProgressMap;
  fullStore: SheetProgressStore;
  dailyActivity: DailyActivityMap;
  userEmail: string | null;
  onSignIn: () => void;
  onCopyForDocs: () => void;
  docsCopied: boolean;
  onImportBackup: (store: SheetProgressStore, activity?: DailyActivityMap) => void;
  onResetActiveSheet: () => void;
}

export function ExportView({
  sheetId,
  sheetName,
  problems,
  progress,
  fullStore,
  dailyActivity,
  userEmail,
  onSignIn,
  onCopyForDocs,
  docsCopied,
  onImportBackup,
  onResetActiveSheet,
}: ExportViewProps) {
  const [mdCopied, setMdCopied] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fileSlug = sheetId === 'nqt-150' ? 'tcs-nqt-150-sheet' : 'placements-250-refined-sheet';

  const handleCopyMarkdown = async () => {
    const md = generateMarkdownTable(problems, progress, sheetName);
    try {
      await navigator.clipboard.writeText(md);
      setMdCopied(true);
      setTimeout(() => setMdCopied(false), 2000);
    } catch {
      downloadFile(md, `${fileSlug}.md`, 'text/markdown;charset=utf-8');
    }
  };

  const handleDownloadCsv = () => {
    const csv = generateCsvContent(problems, progress);
    downloadFile(csv, `${fileSlug}.csv`, 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        sheets: fullStore,
        dailyActivity,
      },
      null,
      2
    );
    downloadFile(payload, 'dsa-prep-sheets-backup.json', 'application/json');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed?.sheets && typeof parsed.sheets === 'object') {
          onImportBackup(
            {
              'nqt-150': parsed.sheets['nqt-150'] || {},
              'placements-250': parsed.sheets['placements-250'] || {},
            },
            parsed.dailyActivity
          );
          setImportStatus('All sheets and streak history restored from JSON backup.');
          return;
        }
        const legacyMap = parsed?.progress && typeof parsed.progress === 'object' ? parsed.progress : parsed;
        if (legacyMap && typeof legacyMap === 'object') {
          onImportBackup({
            ...fullStore,
            [sheetId]: legacyMap as ProgressMap,
          });
          setImportStatus(`Restored backup into ${sheetName}.`);
          return;
        }
        setImportStatus('Invalid JSON format.');
      } catch {
        setImportStatus('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Export &amp; Backup · {sheetName}
        </h1>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
          Export the active sheet with verified LeetCode, CodeChef, and Codeforces hyperlinks into Google Docs, Google Sheets, or Notion, or save a portable JSON backup.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="surface-card flex flex-col justify-between rounded-xl border p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Google Docs Rich Table</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Copies {problems.length} rows as a formatted HTML table with completion status, difficulty, personal notes, and clickable links to all three platforms.
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyForDocs}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {docsCopied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied Table</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy for Google Docs</span>
              </>
            )}
          </button>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-xl border p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Google Sheets / Excel CSV</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Downloads a structured CSV containing problem indices, topics, patterns, difficulty, status, platform URLs, and saved notes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CSV</span>
          </button>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-xl border p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Copy className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <span>Markdown / Notion Table</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Copies a GitHub-flavored Markdown checklist table with embedded hyperlinks for Notion, Obsidian, or repository study logs.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {mdCopied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>
        </div>
      </div>

      <section className="surface-card rounded-xl border p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Cross-Device Cloud Sync &amp; Local Backup
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {userEmail
                ? `Signed in as ${userEmail}. All solved problems, revisit flags, notes, heatmap history, filters, collapsed topics, and timer state sync automatically to Firestore alongside localStorage & IndexedDB.`
                : 'Your progress, notes, heatmap, filters, and collapsed topics save automatically in localStorage + IndexedDB. Sign in with Google to sync across devices.'}
            </p>
          </div>

          {!userEmail && (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enable Cloud Sync</span>
            </button>
          )}
        </div>
      </section>

      <section className="surface-card rounded-xl border p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Portable JSON Backup
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Export or restore both sheets and daily heatmap history anytime.
            </p>
            {importStatus && (
              <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {importStatus}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear {sheetName}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetActiveSheet();
                    setConfirmReset(false);
                    setImportStatus(`Cleared progress for ${sheetName}.`);
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
