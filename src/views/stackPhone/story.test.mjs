// Run: node --test src/views/stackPhone/story.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SCREEN, hitTest, icons, views } from './screens.js';
import { chapters, pose, visibility } from './story.js';

test('phone ends facing the visitor after one full spin', () => {
  assert.ok(Math.abs(pose(1).turn - Math.PI * 2) < 1e-9);
  assert.equal(pose(1).rise, 1);
});

test('taps hit icons on the home screen and the home bar inside an app', () => {
  const contact = icons.find((i) => i.label === 'Contact');
  assert.equal(hitTest('home', contact.x + 5, contact.y + 5).app, 'contact');
  assert.equal(hitTest('home', 5, 5), null);
  assert.equal(hitTest('api', 450, SCREEN.h - 20).app, 'home');
  assert.equal(hitTest('contact', 450, 1240).link, 'contact');
  assert.equal(hitTest('docs', 450, 1240), null);
});

test('home icons do not overlap and stay on the screen', () => {
  for (const icon of icons) {
    assert.equal(hitTest('home', icon.x + icon.w / 2, icon.y + icon.h / 2), icon);
    assert.ok(icon.x >= 0 && icon.x + icon.w <= SCREEN.w);
  }
});

test('each chapter is alone at the middle of its range, first and last at the ends', () => {
  const shown = (p) => chapters.map((c) => visibility(c.at, p));
  chapters.forEach((c, i) => {
    const mid = (c.at[0] + c.at[1]) / 2;
    assert.deepEqual(shown(mid), chapters.map((_, j) => (i === j ? 1 : 0)));
  });
  assert.equal(shown(0)[0], 1);
  assert.equal(shown(1)[chapters.length - 1], 1);
});

test('every screen a chapter or icon names exists', () => {
  const named = [...chapters.flatMap((c) => [c.app, ...c.side]), ...icons.map((i) => i.app).filter(Boolean)];
  assert.deepEqual(named.filter((name) => !views.includes(name)), []);
});
