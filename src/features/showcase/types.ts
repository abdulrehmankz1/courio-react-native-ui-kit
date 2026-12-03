import type { ComponentType } from 'react';

export type ShowcaseEntry = { id: string; title: string; note?: string; Demo: ComponentType };

export type ShowcaseSection = { id: string; title: string; subtitle: string; entries: readonly ShowcaseEntry[] };
