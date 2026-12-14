/**
 * Emits authentic, diegetic DevTools Console forensic breadcrumbs for ARG players
 * who open F12 / Inspect Element.
 */
export function emitConsoleForensics(opts: {
  siteCode: string;
  stage: number;
  lines: string[];
}): void {
  if (typeof console === 'undefined') return;
  const headerStyle =
    'background:#12171c;color:#9cb3c9;padding:3px 8px;border:1px solid #2b3844;font-family:monospace;';
  const bodyStyle = 'color:#7f8d9a;font-family:monospace;line-height:1.6;';
  console.log(`%c[GREY-TIDE // ${opts.siteCode} // STAGE-${opts.stage}]`, headerStyle);
  for (const line of opts.lines) {
    console.log(`%c  ${line}`, bodyStyle);
  }
}
