// Checks that a chat covering a phone's screen also paints the part the keyboard hides, and nothing else. With the
// keyboard open, Safari on an iPhone draws its address pill and the keyboard's bar over a strip under the visual
// viewport, where the page showed. With no keyboard nothing is painted, so a site's own popup size or header stays.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const formsCss = readFileSync(new URL('./forms.css', import.meta.url), 'utf8');
const HIDDEN = '--aic-hidden: max(0px, 100dvh - var(--aic-viewport-top, 0px) - var(--aic-viewport-height, 100dvh));';

function ruleAfter(css: string, selector: string): string {
  const start = css.indexOf(selector);
  assert.notEqual(start, -1, `Expected selector ${selector} to exist`);
  return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
}

function assertPaintsHiddenPart(rule: string, color: string): void {
  const paint = `border-image: linear-gradient(${color}, ${color}) 0 0 1`
    + ' / 0 0 var(--aic-hidden) / 0 0 var(--aic-hidden);';
  assert.ok(rule.includes(HIDDEN), 'Expected the height the keyboard hides');
  assert.ok(rule.includes(paint), `Expected ${color} below the chat, as high as the hidden part`);
  assert.doesNotMatch(rule, /box-shadow/, 'A shadow here would replace the site\'s own');
}

test('a panel or popup that covers a phone paints its surface only where the keyboard hides the page', () => {
  const phone = formsCss.slice(formsCss.indexOf('@media (max-width: 640px)'));
  assertPaintsHiddenPart(ruleAfter(phone, '.aic-popup {'), 'var(--aic-surface)');
});

test('the full page paints its ground only where the keyboard hides the page', () => {
  assertPaintsHiddenPart(ruleAfter(formsCss, '\n.aic-page {'), 'var(--aic-ground)');
});