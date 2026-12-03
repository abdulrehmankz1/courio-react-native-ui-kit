import type { ReactNode } from 'react';

export type IslandProps = {
  leading?: ReactNode;
  trailing?: ReactNode;
  title?: string;
  expanded?: ReactNode;
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  visible?: boolean;
  accessibilityLabel: string;
};
