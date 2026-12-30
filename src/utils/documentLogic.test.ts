import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFileSize,
  normalizeRotation,
  reorderArray,
  parsePageRanges,
  formatPageNumber,
  computeImageFitDimensions,
  classifyPdfLinesToBlocks,
  sanitizeFilename,
  countWords,
  friendlyPdfError,
} from './documentLogic';
import { TOOLS } from '../data/tools';
import { ROUTES } from '../data/seo';

test('formatFileSize formats bytes, KB, MB, and GB accurately', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(1536), '1.5 KB');
  assert.equal(formatFileSize(1024 * 120), '120 KB');
  assert.equal(formatFileSize(1024 * 1024 * 2.5), '2.50 MB');
  assert.equal(formatFileSize(1024 * 1024 * 24.3), '24.3 MB');
  assert.equal(formatFileSize(-10), '0 B');
});

test('normalizeRotation wraps and snaps angles to multiples of 90', () => {
  assert.equal(normalizeRotation(0), 0);
  assert.equal(normalizeRotation(90), 90);
  assert.equal(normalizeRotation(360), 0);
  assert.equal(normalizeRotation(-90), 270);
  assert.equal(normalizeRotation(450), 90);
  assert.equal(normalizeRotation(-180), 180);
});

test('reorderArray moves elements without mutating original array', () => {
  const start = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorderArray(start, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(reorderArray(start, 3, 1), ['a', 'd', 'b', 'c']);
  assert.deepEqual(reorderArray(start, 1, 1), ['a', 'b', 'c', 'd']);
  assert.deepEqual(reorderArray(start, -1, 2), ['a', 'b', 'c', 'd']);
  assert.deepEqual(start, ['a', 'b', 'c', 'd']);
});

test('parsePageRanges handles singles, ascending/descending ranges, duplicates, and errors', () => {
  assert.deepEqual(parsePageRanges('1-3, 5, 8-9', 10), [1, 2, 3, 5, 8, 9]);
  assert.deepEqual(parsePageRanges('4-2, 2, 1', 5), [4, 3, 2, 1]);
  assert.deepEqual(parsePageRanges(' 3 ', 3), [3]);
  assert.throws(() => parsePageRanges('', 5), /at least one page/i);
  assert.throws(() => parsePageRanges('1-6', 5), /out of range/i);
  assert.throws(() => parsePageRanges('0', 5), /out of range/i);
  assert.throws(() => parsePageRanges('abc', 5), /not a valid/i);
});

test('formatPageNumber produces expected labels for every style', () => {
  assert.equal(formatPageNumber(2, 10, 'number'), '2');
  assert.equal(formatPageNumber(2, 10, 'page-n'), 'Page 2');
  assert.equal(formatPageNumber(2, 10, 'n-slash-total'), '2 / 10');
  assert.equal(formatPageNumber(2, 10, 'page-n-of-total'), 'Page 2 of 10');
});

test('computeImageFitDimensions handles A4, Letter, Fit to image, orientation, and margins', () => {
  const a4Portrait = computeImageFitDimensions(1000, 1500, 'a4', 'auto', 'normal');
  assert.equal(a4Portrait.orientation, 'portrait');
  assert.equal(a4Portrait.pageWidthMm, 210);
  assert.equal(a4Portrait.pageHeightMm, 297);
  assert.ok(a4Portrait.drawWidthMm <= 210 - 24 + 0.001);
  assert.ok(a4Portrait.drawHeightMm <= 297 - 24 + 0.001);

  const letterLandscape = computeImageFitDimensions(1600, 900, 'letter', 'auto', 'small');
  assert.equal(letterLandscape.orientation, 'landscape');
  assert.equal(letterLandscape.pageWidthMm, 279.4);
  assert.equal(letterLandscape.pageHeightMm, 215.9);

  const fit = computeImageFitDimensions(960, 480, 'fit', 'portrait', 'none');
  assert.ok(Math.abs(fit.pageWidthMm - 254) < 0.1);
  assert.ok(Math.abs(fit.pageHeightMm - 127) < 0.1);
  assert.equal(fit.offsetXMm, 0);
  assert.equal(fit.offsetYMm, 0);
});

test('classifyPdfLinesToBlocks detects headings and joins wrapped paragraphs', () => {
  const blocks = classifyPdfLinesToBlocks([
    { text: 'Quarterly Report', x: 50, y: 760, fontSize: 22, width: 200 },
    { text: 'Summary', x: 50, y: 720, fontSize: 15, width: 90 },
    { text: 'First line of a para-', x: 50, y: 690, fontSize: 11, width: 150 },
    { text: 'graph that continues cleanly.', x: 50, y: 676, fontSize: 11, width: 180 },
    { text: 'Second separate paragraph.', x: 50, y: 640, fontSize: 11, width: 160 },
  ]);
  assert.equal(blocks.length, 4);
  assert.equal(blocks[0].type, 'heading1');
  assert.equal(blocks[0].text, 'Quarterly Report');
  assert.equal(blocks[1].type, 'heading2');
  assert.equal(blocks[1].text, 'Summary');
  assert.equal(blocks[2].type, 'paragraph');
  assert.equal(blocks[2].text, 'First line of a paragraph that continues cleanly.');
  assert.equal(blocks[3].type, 'paragraph');
  assert.equal(blocks[3].text, 'Second separate paragraph.');
});

test('sanitizeFilename removes unsafe characters and enforces extension', () => {
  assert.equal(sanitizeFilename('My Report: 2026/Q1?.png', '.pdf'), 'My Report- 2026-Q1.pdf');
  assert.equal(sanitizeFilename('   ', 'docx', 'document'), 'document.docx');
});

test('friendlyPdfError maps password and corruption errors cleanly', () => {
  assert.match(friendlyPdfError({ name: 'PasswordException', message: 'No password given' }), /password-protected/i);
  assert.match(friendlyPdfError(new Error('Invalid PDF structure')), /corrupted/i);
});

test('every tool guide is strictly between 150 and 250 words and tools are in required order', () => {
  assert.equal(TOOLS.length, 10);
  assert.equal(TOOLS[0].id, 'image-to-pdf');
  assert.equal(TOOLS[1].id, 'pdf-to-word');
  assert.equal(TOOLS[2].id, 'word-to-pdf');
  assert.equal(TOOLS[3].id, 'pdf-to-images');

  for (const tool of TOOLS) {
    const combined = `${tool.guide.whenToUse} ${tool.guide.tips} ${tool.guide.commonProblems}`;
    const wc = countWords(combined);
    assert.ok(
      wc >= 150 && wc <= 250,
      `Tool "${tool.id}" guide has ${wc} words (expected 150-250).`
    );
  }
});

test('all 16 routes have unique SEO titles and descriptions', () => {
  assert.equal(ROUTES.length, 16);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const paths = new Set<string>();

  for (const route of ROUTES) {
    assert.ok(!paths.has(route.path), `Duplicate path: ${route.path}`);
    assert.ok(!titles.has(route.title), `Duplicate title: ${route.title}`);
    assert.ok(!descriptions.has(route.description), `Duplicate description: ${route.description}`);
    paths.add(route.path);
    titles.add(route.title);
    descriptions.add(route.description);
  }
});
