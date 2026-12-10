import { CodingProblem, ProgressMap } from '../types/problem';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(str: string): string {
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateGoogleDocsHtml(
  problems: CodingProblem[],
  progress: ProgressMap,
  sheetName: string
): string {
  const rows = problems
    .map((p) => {
      const state = progress[p.id];
      const status = state?.solved ? 'Done' : state?.revisit ? 'Revisit' : 'Todo';
      const lcLinks = p.links
        .filter((l) => l.platform === 'leetcode')
        .map((l) => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.label)}</a>`)
        .join('<br/>');
      const ccLinks = p.links
        .filter((l) => l.platform === 'codechef')
        .map((l) => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.label)}</a>`)
        .join('<br/>');
      const cfLinks = p.links
        .filter((l) => l.platform === 'codeforces')
        .map((l) => `<a href="${escapeHtml(l.url)}">${escapeHtml(l.label)}</a>`)
        .join('<br/>');

      return `<tr>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${p.id}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${status}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;"><strong>${escapeHtml(p.title)}</strong><br/><span style="color:#64748b;font-size:11px;">${escapeHtml(p.topic)}</span></td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${p.difficulty}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${lcLinks}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${ccLinks}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${cfLinks}</td>
        <td style="border:1px solid #cbd5e1;padding:6px 8px;">${escapeHtml(state?.note || '')}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html><html><body>
    <h2>${escapeHtml(sheetName)} (${problems.length} Problems)</h2>
    <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">#</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Status</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Problem</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Difficulty</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">LeetCode</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">CodeChef</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Codeforces</th>
          <th style="border:1px solid #cbd5e1;padding:6px 8px;text-align:left;">Notes</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </body></html>`;
}

export function generateMarkdownTable(
  problems: CodingProblem[],
  progress: ProgressMap,
  sheetName: string
): string {
  const title = `# ${sheetName} (${problems.length} Problems)\n\n`;
  const header =
    '| # | Status | Problem | Topic | Difficulty | LeetCode | CodeChef | Codeforces | Notes |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |';
  const rows = problems.map((p) => {
    const state = progress[p.id];
    const status = state?.solved ? '[x]' : state?.revisit ? '[~]' : '[ ]';
    const formatLinks = (platform: 'leetcode' | 'codechef' | 'codeforces') =>
      p.links
        .filter((l) => l.platform === platform)
        .map((l) => `[${l.label}](${l.url})`)
        .join(' / ');
    return `| ${p.id} | ${status} | ${p.title} | ${p.topic} | ${p.difficulty} | ${formatLinks('leetcode')} | ${formatLinks('codechef')} | ${formatLinks('codeforces')} | ${(state?.note || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`;
  });
  return `${title}${header}\n${rows.join('\n')}`;
}

export function generateCsvContent(
  problems: CodingProblem[],
  progress: ProgressMap
): string {
  const header = [
    '#',
    'Status',
    'Problem',
    'Topic',
    'Pattern',
    'Difficulty',
    'LeetCode Links',
    'CodeChef Links',
    'Codeforces Links',
    'Notes',
  ].join(',');

  const rows = problems.map((p) => {
    const state = progress[p.id];
    const status = state?.solved ? 'Solved' : state?.revisit ? 'Revisit' : 'Todo';
    const joinUrls = (platform: 'leetcode' | 'codechef' | 'codeforces') =>
      p.links
        .filter((l) => l.platform === platform)
        .map((l) => `${l.label} (${l.url})`)
        .join(' | ');

    return [
      String(p.id),
      status,
      escapeCsv(p.title),
      escapeCsv(p.topic),
      escapeCsv(p.pattern),
      p.difficulty,
      escapeCsv(joinUrls('leetcode')),
      escapeCsv(joinUrls('codechef')),
      escapeCsv(joinUrls('codeforces')),
      escapeCsv(state?.note || ''),
    ].join(',');
  });

  return `${header}\n${rows.join('\n')}`;
}

export async function copyForGoogleDocs(
  problems: CodingProblem[],
  progress: ProgressMap,
  sheetName: string
): Promise<boolean> {
  const html = generateGoogleDocsHtml(problems, progress, sheetName);
  const plain = generateMarkdownTable(problems, progress, sheetName);

  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    }
  } catch {
    // Fallback to plain text clipboard
  }

  try {
    await navigator.clipboard.writeText(plain);
    return true;
  } catch {
    return false;
  }
}
