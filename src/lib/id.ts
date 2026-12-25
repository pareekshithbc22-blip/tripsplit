let counter = 0;

/** Unique enough for on-device records; no crypto module needed. */
export function createId(): string {
  counter = (counter + 1) % 1296;
  const random = Math.floor(Math.random() * 36 ** 6)
    .toString(36)
    .padStart(6, '0');
  return Date.now().toString(36) + counter.toString(36).padStart(2, '0') + random;
}
