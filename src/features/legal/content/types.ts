export type LegalBlock = { type: 'paragraph'; text: string } | { type: 'list'; items: readonly string[] };

export type LegalSection = { id: string; heading: string; blocks: readonly LegalBlock[] };

export type LegalDocument = {
  id: 'privacy' | 'terms';
  title: string;
  version: string;
  lastUpdated: string;
  summary: string;
  sections: readonly LegalSection[];
};

export type LicenseEntry = {
  name: string;
  version: string;
  license: string;
  repository: string | null;
  author: string | null;
  copyright: string | null;
  bodyId: string | null;
  kind: 'package' | 'font';
};

export const p = (text: string): LegalBlock => ({ type: 'paragraph', text });
export const list = (...items: string[]): LegalBlock => ({ type: 'list', items });

export const documentToText = (doc: LegalDocument) =>
  [
    `${doc.title} (version ${doc.version}, last updated ${doc.lastUpdated})`,
    ...doc.sections.map((s) => [s.heading, ...s.blocks.map((b) => (b.type === 'paragraph' ? b.text : b.items.map((i) => `- ${i}`).join('\n')))].join('\n\n')),
  ].join('\n\n');
