import { bearingDegrees, compassWord, crossedMilestone, spokenDistance, formatEta, handoffLine, isDuplicateAnnouncement, matchDevice, nearestLandmark, orderStatusLine, progressLine, resolveA11y, summarizeMap, visualCueForSound } from '@/accessibility';
import { defaultAccessibility } from '@/store';

const device = { screenReader: false, reduceMotion: false };

describe('resolveA11y', () => {
  it('defaults to everything off with 44pt targets', () => {
    const f = resolveA11y(defaultAccessibility, device);
    expect(f).toMatchObject({ screenReader: false, tapAlternatives: false, statusIcons: false, decorativeMotion: true, minTouch: 44 });
  });

  it('auto follows the device screen reader and implies tap alternatives and status icons', () => {
    const f = resolveA11y(defaultAccessibility, { ...device, screenReader: true });
    expect(f).toMatchObject({ screenReader: true, deviceScreenReader: true, tapAlternatives: true, statusIcons: true });
  });

  it('on and off override the device', () => {
    expect(resolveA11y({ ...defaultAccessibility, screenReaderMode: 'on' }, device).screenReader).toBe(true);
    expect(resolveA11y({ ...defaultAccessibility, screenReaderMode: 'off' }, { ...device, screenReader: true }).screenReader).toBe(false);
  });

  it('larger targets raise the minimum to 56pt; simple mode and reduced motion stop decorative loops', () => {
    expect(resolveA11y({ ...defaultAccessibility, largerTargets: true }, device).minTouch).toBe(56);
    expect(resolveA11y({ ...defaultAccessibility, simpleMode: true }, device).decorativeMotion).toBe(false);
    expect(resolveA11y(defaultAccessibility, device, true).decorativeMotion).toBe(false);
    expect(resolveA11y({ ...defaultAccessibility, highContrast: true }, device).statusIcons).toBe(true);
  });

  it('matchDevice copies bold text and contrast and returns the reader to auto', () => {
    expect(matchDevice({ screenReader: true, reduceMotion: true, boldText: true, highContrast: true, reduceTransparency: false, grayscale: false })).toEqual({ screenReaderMode: 'auto', boldText: true, highContrast: true });
  });
});

describe('map summary', () => {
  it('reads bearings on a y-down map', () => {
    expect(bearingDegrees({ x: 0, y: 0 }, { x: 0, y: -10 })).toBe(0);
    expect(bearingDegrees({ x: 0, y: 0 }, { x: 10, y: 0 })).toBe(90);
    expect(bearingDegrees({ x: 0, y: 0 }, { x: 0, y: 10 })).toBe(180);
    expect(bearingDegrees({ x: 0, y: 0 }, { x: -10, y: 0 })).toBe(270);
    expect(compassWord(44)).toBe('north-east');
    expect(compassWord(359)).toBe('north');
    expect(compassWord(-90)).toBe('west');
  });

  it('formats distance and ETA for speech', () => {
    expect(spokenDistance(20)).toBe('less than 50 metres');
    expect(spokenDistance(612)).toBe('600 metres');
    expect(spokenDistance(980)).toBe('1 kilometre');
    expect(spokenDistance(1240)).toBe('1.2 kilometres');
    expect(spokenDistance(3000)).toBe('3 kilometres');
    expect(spokenDistance(Number.NaN)).toBe('unknown distance');
    expect(formatEta(0.4)).toBe('less than a minute');
    expect(formatEta(1)).toBe('about 1 minute');
    expect(formatEta(7.6)).toBe('about 8 minutes');
    expect(formatEta(-1)).toBeUndefined();
  });

  it('finds the nearest landmark inside a radius', () => {
    const landmarks = [
      { text: 'Delancey St', at: { x: 10, y: 0 } },
      { text: 'Grand St', at: { x: 100, y: 0 } },
    ];
    expect(nearestLandmark({ x: 0, y: 0 }, landmarks)?.text).toBe('Delancey St');
    expect(nearestLandmark({ x: 0, y: 0 }, landmarks, 5)).toBeUndefined();
  });

  it('summarises distance, direction, heading, landmark and ETA', () => {
    const s = summarizeMap({ subject: 'Sam', from: { x: 0, y: 60 }, to: { x: 0, y: 0 }, metersPerUnit: 10, etaMinutes: 3, heading: { x: 0, y: 80 }, landmarks: [{ text: 'Kent Ave', at: { x: 2, y: 58 } }] });
    expect(s.text).toBe('Sam is 600 metres away, south of you, heading north, near Kent Ave. Arriving in about 3 minutes.');
    expect(s).toMatchObject({ distance: '600 metres', direction: 'south', heading: 'north', near: 'Kent Ave', eta: 'about 3 minutes' });
  });

  it('accepts a numeric heading, a named destination and the arrived state', () => {
    expect(summarizeMap({ subject: 'Your courier', from: { x: 100, y: 0 }, to: { x: 0, y: 0 }, toLabel: 'the drop-off', metersPerUnit: 1, heading: 270 }).text).toBe('Your courier is 100 metres away, east of the drop-off, heading west.');
    expect(summarizeMap({ subject: 'Sam', from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, metersPerUnit: 1, arrived: true }).text).toBe('Sam has arrived.');
    expect(summarizeMap({ subject: 'Sam', from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, toLabel: 'the pickup', metersPerUnit: 1, arrived: true }).text).toBe('Sam has arrived at the pickup.');
  });

  it('writes the short live progress line', () => {
    expect(progressLine('Rider', 610, 2)).toBe('Rider 600 metres away, heading north');
    expect(progressLine('Rider', 1500)).toBe('Rider 1.5 kilometres away');
  });
});

describe('order announcements', () => {
  it('maps statuses and handoff phases to sentences', () => {
    expect(orderStatusLine('picked_up')).toBe('Order picked up');
    expect(orderStatusLine('draft')).toBeUndefined();
    expect(handoffLine('arrived', 'customer')).toBe('Your courier is here');
    expect(handoffLine('coming', 'rider')).toBe('Customer is on the way');
    expect(handoffLine('needsTime', 'rider', 3)).toBe('Customer needs 3 more minutes');
    expect(handoffLine('completed', 'customer')).toBe('Parcel handed over');
    expect(handoffLine('idle', 'customer')).toBeUndefined();
  });

  it('announces only the closest milestone crossed while approaching', () => {
    expect(crossedMilestone(undefined, 500)).toBeNull();
    expect(crossedMilestone(700, 590)).toBe(600);
    expect(crossedMilestone(1100, 250)).toBe(300);
    expect(crossedMilestone(590, 700)).toBeNull();
    expect(crossedMilestone(580, 560)).toBeNull();
  });
});

describe('dedupe and visual cues', () => {
  it('treats overlapping sentences within the window as duplicates', () => {
    const now = 10_000;
    const history = [{ message: 'your courier is here. come and collect your parcel', at: now - 500 }];
    expect(isDuplicateAnnouncement('Your courier is here', history, now)).toBe(true);
    expect(isDuplicateAnnouncement('Order picked up', history, now)).toBe(false);
    expect(isDuplicateAnnouncement('Your courier is here', history, now + 5000)).toBe(false);
  });

  it('captions event sounds but not interface ticks', () => {
    expect(visualCueForSound('courier-arrived')).toEqual({ title: 'Your courier is here', tone: 'info' });
    expect(visualCueForSound('tap')).toBeUndefined();
    expect(visualCueForSound('toggle')).toBeUndefined();
  });
});
