// Site-wide constants, shared by the layout, the feed and the preview
// images so the wording lives in one place.
export const SITE_TITLE = 'digitalloco';
export const SITE_DESCRIPTION =
  'A hobby project: hardware and firmware for digital model railways.';

// The contact address. It is only ever written into a page through
// entityEncode(), so the built HTML never carries it in plain text;
// markdown decodes entities, so it cannot go in a .md file.
export const CONTACT_EMAIL = 'phil@digitalloco.com';

// Every character as a decimal HTML entity ("&#112;&#104;..."). A
// browser renders and follows it as the plain string; a scraper
// grepping the HTML for an address does not find one.
export function entityEncode(text: string): string {
  return Array.from(text, (ch) => `&#${ch.codePointAt(0)};`).join('');
}
