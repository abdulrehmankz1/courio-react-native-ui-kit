import { Chip, HScroll } from '@/design-system';

export function QuickReplies({ replies, onPick, disabled }: { replies: readonly string[]; onPick: (reply: string) => void; disabled?: boolean }) {
  if (replies.length === 0) return null;
  return (
    <HScroll accessibilityLabel="Quick replies">
      {replies.map((r) => (
        <Chip key={r} label={r} size="sm" disabled={disabled} onPress={() => onPick(r)} />
      ))}
    </HScroll>
  );
}
