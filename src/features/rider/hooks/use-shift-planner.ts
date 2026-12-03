import { useMemo, useState } from 'react';

import { haptic } from '@/motion';
import type { Shift } from '@/services';

import { shiftHours, shiftWindow } from '../logic';

export type ShiftState = 'booked' | 'selected' | 'available' | 'full' | 'completed' | 'closed';

// Booking state per slot; `now` closes slots that already started and finishes booked ones that ended.
export function useShiftPlanner(shifts: readonly Shift[], now: number) {
  const [booked, setBooked] = useState<ReadonlySet<string>>(() => new Set(shifts.filter((s) => s.status === 'booked').map((s) => s.id)));
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());

  const stateOf = (shift: Shift): ShiftState => {
    const slot = shiftWindow(shift, now);
    if (booked.has(shift.id)) return slot === 'over' ? 'completed' : 'booked';
    if (shift.status === 'completed' || shift.status === 'full') return shift.status;
    if (slot !== 'upcoming') return 'closed';
    return selected.has(shift.id) ? 'selected' : 'available';
  };

  const toggle = (shift: Shift) => {
    if (stateOf(shift) !== 'available' && stateOf(shift) !== 'selected') return;
    haptic('selection');
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(shift.id)) next.add(shift.id);
      return next;
    });
  };

  const book = () => {
    setBooked((prev) => new Set([...prev, ...selected]));
    setSelected(new Set());
  };

  const cancel = (shift: Shift) => setBooked((prev) => new Set([...prev].filter((id) => id !== shift.id)));

  const canCancel = (shift: Shift) => booked.has(shift.id) && shiftWindow(shift, now) === 'upcoming';

  const totals = useMemo(() => {
    const pick = (ids: ReadonlySet<string>) => shifts.filter((s) => ids.has(s.id));
    const sum = (list: Shift[]) => list.reduce((a, s) => a + shiftHours(s), 0);
    const bonus = pick(selected).reduce((a, s) => a + (s.bonus?.amount ?? 0), 0);
    return { bookedHours: sum(pick(booked)), selectedHours: sum(pick(selected)), selectedBonus: bonus };
  }, [booked, selected, shifts]);

  return { stateOf, toggle, book, cancel, canCancel, selectedCount: selected.size, ...totals };
}
