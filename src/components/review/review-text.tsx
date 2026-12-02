// REVIEW ONLY: track-changes view for artwork texts. Delete with data/review and /[lng]/review.
import * as React from 'react';
import fs from 'node:fs';
import path from 'node:path';

export interface ReviewEntry {
  status: 'new' | 'changed' | 'replaced' | 'meta';
  original: string;
  note: string;
  meta?: string;
}

export function getReviewEntries(): Record<string, ReviewEntry> {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/review/changes.json'), 'utf-8'));
  } catch {
    return {};
  }
}

type Op = { t: 'eq' | 'ins' | 'del'; s: string };

export function wordDiff(a: string, b: string): Op[] {
  const A = a.split(/(\s+)/);
  const B = b.split(/(\s+)/);
  const n = A.length;
  const m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops: Op[] = [];
  const push = (t: Op['t'], s: string) => {
    const last = ops[ops.length - 1];
    if (last && last.t === t) last.s += s;
    else ops.push({ t, s });
  };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { push('eq', A[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) push('del', A[i++]);
    else push('ins', B[j++]);
  }
  while (i < n) push('del', A[i++]);
  while (j < m) push('ins', B[j++]);
  return ops;
}

const INS = 'rounded-sm bg-emerald-500/20 text-emerald-900 dark:text-emerald-200';
const DEL = 'rounded-sm bg-red-500/15 text-red-800 line-through dark:text-red-300';
const LABEL: Record<ReviewEntry['status'], string> = {
  new: 'NEW TEXT',
  changed: 'CHANGED',
  replaced: 'REPLACED',
  meta: 'DETAILS FIXED',
};

export default function ReviewText({ entry, content }: { entry: ReviewEntry; content: string }) {
  const body = content.trim();
  return (
    <div className="mx-auto mt-14 max-w-[68ch] lg:mt-20">
      <div className="mb-4 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
        <span className="mr-2 rounded bg-amber-500 px-1.5 py-0.5 text-xs font-semibold text-black">{LABEL[entry.status]}</span>
        {entry.note}
        {entry.meta && <div className="mt-1">Details fixed: {entry.meta}</div>}
        <div className="mt-1 text-xs opacity-70">
          <span className={INS}>green</span> = added · <span className={DEL}>red</span> = removed
        </div>
      </div>
      {body && (
        <div className="text-[1.05rem] leading-[1.75] whitespace-pre-line text-pretty text-foreground/85">
          {entry.status === 'changed'
            ? wordDiff(entry.original, body).map((op, k) =>
                op.t === 'eq' ? <span key={k}>{op.s}</span> : <span key={k} className={op.t === 'ins' ? INS : DEL}>{op.s}</span>,
              )
            : entry.status === 'meta'
              ? body
              : <span className={INS}>{body}</span>}
        </div>
      )}
      {entry.status === 'replaced' && (
        <details className="mt-6 text-sm">
          <summary className="cursor-pointer opacity-70">Previous text</summary>
          <div className={`mt-2 whitespace-pre-line ${DEL}`}>{entry.original}</div>
        </details>
      )}
    </div>
  );
}
