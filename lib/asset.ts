/**
 * The site can be served from a sub-path (GitHub Pages serves it at
 * /nusantara-mahjong). next/link adds that prefix automatically; plain <img>
 * and other raw URLs go through this helper.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE_PATH}${path}`;
