// Keeps values like "10:44 AM" and "2.3 km" on one line.
export const nbsp = (s: string) => s.replace(/ /g, '\u00A0');
