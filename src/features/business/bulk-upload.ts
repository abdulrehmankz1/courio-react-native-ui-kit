export type RowIssue = { row: number; message: string; severity: 'error' | 'warning' };

export type BulkFile = {
  id: string;
  name: string;
  sizeKb: number;
  progress: number;
  status: 'uploading' | 'validating' | 'done';
  rows: number;
  issues: RowIssue[];
};

type Sample = Omit<BulkFile, 'id' | 'progress' | 'status'>;

export const SAMPLE_FILES: readonly Sample[] = [
  {
    name: 'december-wholesale-batch.csv',
    sizeKb: 148,
    rows: 184,
    issues: [
      { row: 37, message: 'Postcode 1000AA does not match the city Rotterdam', severity: 'error' },
      { row: 92, message: 'Recipient phone is missing a country code', severity: 'warning' },
      { row: 93, message: 'Recipient phone is missing a country code', severity: 'warning' },
      { row: 151, message: 'Weight 62 kg is above the van limit', severity: 'error' },
    ],
  },
  {
    name: 'returns-and-exchanges.xlsx',
    sizeKb: 64,
    rows: 52,
    issues: [{ row: 12, message: 'Address line 2 is longer than 60 characters', severity: 'warning' }],
  },
  { name: 'gift-orders-week-49.csv', sizeKb: 31, rows: 26, issues: [] },
];

export const UPLOAD_STEP = 0.14;

// The next sample not already in the list; null once every sample is added (the same file is never added twice).
export function nextSample(files: readonly Pick<BulkFile, 'name'>[]): Sample | null {
  const taken = new Set(files.map((f) => f.name));
  return SAMPLE_FILES.find((s) => !taken.has(s.name)) ?? null;
}

export function advanceFile(file: BulkFile): BulkFile {
  if (file.status === 'done') return file;
  if (file.status === 'validating') return { ...file, status: 'done' };
  const progress = Math.min(1, file.progress + UPLOAD_STEP);
  return { ...file, progress, status: progress >= 1 ? 'validating' : 'uploading' };
}

export function summarizeFiles(files: readonly BulkFile[]) {
  const done = files.filter((f) => f.status === 'done');
  const rows = done.reduce((n, f) => n + f.rows, 0);
  const errors = done.reduce((n, f) => n + f.issues.filter((i) => i.severity === 'error').length, 0);
  const warnings = done.reduce((n, f) => n + f.issues.filter((i) => i.severity === 'warning').length, 0);
  return { rows, errors, warnings, valid: rows - errors, ready: done.length > 0 && files.every((f) => f.status === 'done') && rows - errors > 0 };
}
