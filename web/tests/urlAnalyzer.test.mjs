import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeLinkUrl } from '../src/utils/urlAnalyzer.js';

test('analyzeLinkUrl categorizes UI/UX domains correctly', () => {
  const figma = analyzeLinkUrl('https://www.figma.com/community');
  assert.equal(figma.category, 'UI/UX');
});

test('analyzeLinkUrl categorizes AI Image & Video domains correctly', () => {
  const mj = analyzeLinkUrl('https://midjourney.com');
  assert.equal(mj.category, 'AI Image & Video');
});

test('analyzeLinkUrl categorizes Editing domains correctly', () => {
  const capcut = analyzeLinkUrl('https://www.capcut.com');
  assert.equal(capcut.category, 'Editing');
});

test('analyzeLinkUrl returns null for empty or whitespace input', () => {
  assert.equal(analyzeLinkUrl(''), null);
  assert.equal(analyzeLinkUrl('   '), null);
});
