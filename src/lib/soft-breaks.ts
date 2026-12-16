/**
 * Lets a long name wrap after a slash. "HIIT/PILATES/YOGA/BARRE" has no spaces, so browsers can only fit it on a
 * phone by splitting a word mid-letter. A zero-width space after each slash gives them a clean place to break.
 * For text shown on the page only: keep the plain name in titles, metadata and structured data.
 */
export const softBreaks = (s: string) => s.replace(/\/(?=\S)/g, "/​");
