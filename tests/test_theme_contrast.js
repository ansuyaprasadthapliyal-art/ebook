import { CORE_THEMES } from '../src/reader/types.js';
import { auditThemeContrast } from '../src/reader/contrast.js';

console.log('=================================================================');
console.log('       WCAG 2.1 AA THEME CONTRAST AUDIT (MINIMUM 4.5:1)          ');
console.log('=================================================================\n');

let allThemesPass = true;

for (const [themeId, theme] of Object.entries(CORE_THEMES)) {
  const audit = auditThemeContrast(theme);
  console.log(`[Theme: ${theme.name.toUpperCase()}]`);
  console.log(`  Body Text:   ${audit.bodyText.ratio.toFixed(2)}:1 [${audit.bodyText.pass ? 'PASS' : 'FAIL'}] (req >= 4.5:1)`);
  console.log(`  Muted Text:  ${audit.mutedText.ratio.toFixed(2)}:1 [${audit.mutedText.pass ? 'PASS' : 'FAIL'}] (req >= 4.5:1)`);
  console.log(`  Link Text:   ${audit.linkText.ratio.toFixed(2)}:1 [${audit.linkText.pass ? 'PASS' : 'FAIL'}] (req >= 4.5:1)`);
  console.log(`  Buttons:     text=${audit.button.textOnButton.toFixed(2)}:1, bgOnPaper=${audit.button.buttonOnPaper.toFixed(2)}:1 [${audit.button.pass ? 'PASS' : 'FAIL'}]`);
  console.log(`  Selection:   ${audit.selection.ratio.toFixed(2)}:1 [${audit.selection.pass ? 'PASS' : 'FAIL'}] (req >= 4.5:1)`);

  const hlPassCount = Object.values(audit.highlights).filter(h => h.pass).length;
  const hlTotal = Object.keys(audit.highlights).length;
  console.log(`  Highlights:  ${hlPassCount}/${hlTotal} colors pass (all >= 4.5:1) [${audit.allHighlightsPass ? 'PASS' : 'FAIL'}]`);

  for (const [cName, hl] of Object.entries(audit.highlights)) {
    if (!hl.pass) {
      console.error(`    FAIL: ${cName} ratio=${hl.ratio.toFixed(2)}:1`);
    }
  }

  if (!audit.overallPass) {
    allThemesPass = false;
    console.error(`  >>> OVERALL RESULT: FAIL <<<\n`);
  } else {
    console.log(`  >>> OVERALL RESULT: PASS <<<\n`);
  }
}

if (!allThemesPass) {
  console.error('ERROR: One or more themes failed WCAG AA compliance!');
  process.exit(1);
} else {
  console.log('SUCCESS: All 6 core reader themes fully comply with WCAG 2.1 AA standards.');
}
