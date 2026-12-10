import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

type DeployMethod = 'git' | 'cli' | 'direct';

export function DeployGuideView() {
  const [method, setMethod] = useState<DeployMethod>('git');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const CodeBlock = ({ id, code }: { id: string; code: string }) => (
    <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950">
      <code className="overflow-x-auto font-mono text-xs text-slate-800 whitespace-pre dark:text-slate-200">
        {code}
      </code>
      <button
        type="button"
        onClick={() => copyCommand(id, code)}
        aria-label="Copy command"
        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {copiedCmd === id ? (
          <>
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Publish to Cloudflare Pages
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Compiles to a static Vite bundle ready for Cloudflare Pages free hosting, with optional Firebase Cloud Sync.
          </p>
        </div>

        <div
          role="group"
          aria-label="Deployment method"
          className="inline-flex items-center rounded-lg bg-slate-100 p-1 self-start dark:bg-slate-950"
        >
          {(
            [
              { id: 'git', label: 'GitHub' },
              { id: 'cli', label: 'Wrangler CLI' },
              { id: 'direct', label: 'Direct Upload' },
            ] as { id: DeployMethod; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMethod(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                method === item.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Build Specs Strip */}
      <section className="surface-card grid grid-cols-2 overflow-hidden rounded-xl border shadow-xs sm:grid-cols-4">
        <div className="border-b border-r border-slate-200 p-4 sm:border-b-0 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Preset</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
            Vite (React)
          </p>
        </div>
        <div className="border-b border-slate-200 p-4 sm:border-b-0 sm:border-r dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Build Command</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
            npm run build
          </p>
        </div>
        <div className="border-r border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">Output Dir</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
            dist
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">SPA Routing</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
            Native (No _redirects)
          </p>
        </div>
      </section>

      {method === 'git' && (
        <section className="surface-card rounded-xl border p-5 sm:p-6 shadow-xs">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Option A · GitHub + Cloudflare Pages / Workers (Recommended)
          </h2>
          <ol className="mt-4 flex flex-col gap-5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                1. Push this project to GitHub
              </p>
              <CodeBlock
                id="git-push"
                code="git init && git add . && git commit -m 'Initial DSA sheets' && git push -u origin main"
              />
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                2. Connect repo in Cloudflare Dashboard
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Sign in to dash.cloudflare.com → Workers &amp; Pages → Create → Pages (or Workers Static Assets) → Connect to Git → select your repository.
              </p>
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                3. Enter build settings
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Set Framework preset to <strong>Vite</strong>, Build command to{' '}
                <code className="font-mono">npm run build</code>, and Build output directory to{' '}
                <code className="font-mono">dist</code>. (If deploying as a Worker with Static Assets, set deploy command to <code className="font-mono">npx wrangler deploy --assets=dist</code>.)
              </p>
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                4. Authorize your live domain in Firebase Console
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Open <strong>Firebase Console → Authentication → Settings → Authorized domains</strong> and add your live{' '}
                <code className="font-mono">*.pages.dev</code> or <code className="font-mono">*.workers.dev</code> hostname so Google Cloud Sync works on Cloudflare.
              </p>
            </li>
          </ol>
        </section>
      )}

      {method === 'cli' && (
        <section className="surface-card rounded-xl border p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Option B · Deploy via Wrangler CLI
            </h2>
          </div>
          <ol className="mt-4 flex flex-col gap-5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                1. Install &amp; build production bundle
              </p>
              <CodeBlock id="cli-build" code="npm install && npm run build" />
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                2. Login with Wrangler
              </p>
              <CodeBlock id="cli-login" code="npx wrangler login" />
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                3. Deploy dist/ to Cloudflare Pages
              </p>
              <CodeBlock
                id="cli-deploy"
                code="npx wrangler pages deploy dist --project-name=dsa-prep-sheets"
              />
            </li>
          </ol>
        </section>
      )}

      {method === 'direct' && (
        <section className="surface-card rounded-xl border p-5 sm:p-6 shadow-xs">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Option C · Drag-and-Drop Direct Upload
          </h2>
          <ol className="mt-4 flex flex-col gap-5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                1. Build static bundle
              </p>
              <CodeBlock id="direct-build" code="npm install && npm run build" />
            </li>
            <li>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                2. Upload dist/ folder
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Cloudflare Dashboard → Workers &amp; Pages → Create → Pages → Direct Upload → drag and drop <code className="font-mono">dist/</code> → Deploy site.
              </p>
            </li>
          </ol>
        </section>
      )}

      {/* Pre-flight Checklist */}
      <section className="surface-card rounded-xl border p-5 shadow-xs">
        <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Pre-Launch Checklist
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            { id: 'c1', label: 'Verified npm run build produces dist/ cleanly' },
            { id: 'c2', label: 'Confirmed no conflicting _redirects file in public/' },
            { id: 'c3', label: 'Added *.pages.dev / *.workers.dev to Firebase Authorized Domains' },
            { id: 'c4', label: 'Tested live Cloudflare URL on mobile and desktop' },
          ].map((item) => {
            const done = Boolean(checkedSteps[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleStep(item.id)}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    done
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                  }`}
                >
                  {done && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
                </span>
                <span className={done ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
