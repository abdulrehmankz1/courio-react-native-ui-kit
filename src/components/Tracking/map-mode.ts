export type MapMode = 'follow' | 'overview' | 'free';
export type MapModeEvent = 'gesture' | 'overview' | 'follow' | 'focus' | 'toggle';

// Following and overview are camera-driven; any user gesture or point focus hands control back to the user.
export function nextMapMode(mode: MapMode, event: MapModeEvent): MapMode {
  switch (event) {
    case 'overview':
    case 'follow':
      return event;
    case 'toggle':
      return mode === 'follow' ? 'overview' : 'follow';
    case 'gesture':
    case 'focus':
      return 'free';
  }
}
