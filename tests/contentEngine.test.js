import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLaunchKit,
  extractBulletCandidates,
  extractTechStack,
  normalizeInput,
  scoreProject
} from '../src/contentEngine.js';

test('normalizes missing project names', () => {
  const input = normalizeInput({ notes: 'Built a useful project.' });

  assert.equal(input.projectName, 'Untitled Developer Project');
  assert.equal(input.audience, 'recruiters');
  assert.equal(input.tone, 'clear');
});

test('extracts known technologies from notes', () => {
  const stack = extractTechStack('Built with React, TypeScript, Node.js, CSS, and Docker.');

  assert.deepEqual(stack, ['React', 'TypeScript', 'CSS', 'Node.js', 'Docker']);
});

test('extracts useful long-form bullet candidates', () => {
  const bullets = extractBulletCandidates(`
    Short.
    Built a content engine that turns rough notes into structured LinkedIn copy.
    The hardest part was preserving technical detail without making the post unreadable.
  `);

  assert.equal(bullets.length, 2);
});

test('scores improve when notes include stack, result, and learning language', () => {
  const weak = scoreProject({
    projectName: 'Demo',
    audience: 'recruiters',
    tone: 'clear',
    notes: 'Small app.'
  });
  const strong = scoreProject({
    projectName: 'Demo',
    audience: 'recruiters',
    tone: 'clear',
    notes:
      'Built a React and TypeScript app. The hardest challenge was testing the content engine. Result: shipped a GitHub Pages-ready project.'
  });

  assert.ok(strong.readiness > weak.readiness);
  assert.ok(strong.proof > weak.proof);
});

test('builds every career brief section', () => {
  const kit = buildLaunchKit({
    projectName: 'DevBrief',
    audience: 'engineers',
    tone: 'technical',
    notes:
      'Built a JavaScript module that turns rough notes into LinkedIn copy. Result: a reusable portfolio workflow with tests.'
  });

  assert.match(kit.sections.post, /DevBrief/);
  assert.match(kit.sections.carousel, /Slide 1/);
  assert.match(kit.sections.featured, /developer-focused LinkedIn toolbox/i);
  assert.match(kit.sections.headline, /Developer/);
  assert.ok(kit.scores.readiness >= 0 && kit.scores.readiness <= 100);
});
