import { keys } from '../../lib/stage.js';

/** `at` is the scroll range (0..1) in which each chapter is shown; `app` is on the phone, `side` flies out of it. */
export const chapters = [
  { at: [0, 0.1], word: 'STACK', label: 'Intro', tech: [], title: 'I build apps end to end.', copy: 'Drag the phone. Tap any screen.', app: 'home', side: [] },
  { at: [0.17, 0.28], word: 'MOBILE', label: 'Mobile', tech: ['Flutter'], title: 'Apps that feel native.', copy: 'Shop management, productivity tools and the screens people touch.', app: 'shop', side: ['tasks', 'contact'] },
  { at: [0.35, 0.46], word: 'WEB', label: 'Web', tech: ['React'], title: 'Fast on the web.', copy: 'Notes with sign-in, news, and fast interfaces.', app: 'notes', side: ['news', 'shop'] },
  { at: [0.53, 0.64], word: 'SERVER', label: 'Server', tech: ['Node.js', 'Express'], title: 'APIs that hold up.', copy: 'REST APIs, JWT auth, roles and file tools.', app: 'api', side: ['auth', 'pdf'] },
  { at: [0.71, 0.81], word: 'DATA', label: 'Data', tech: ['MongoDB', 'Supabase'], title: 'Data you can trust.', copy: 'Documents, tables and the data that has to stay right.', app: 'docs', side: ['tables', 'api'] },
  { at: [0.92, 1], word: 'HIRE', label: 'Hire', tech: ['Flutter', 'React', 'Node.js', 'Express', 'MongoDB', 'Supabase'], title: 'One developer. Full stack.', copy: 'Let\'s build yours.', app: 'contact', side: ['shop', 'tasks', 'notes', 'news', 'api', 'auth', 'docs', 'tables'] },
];

const FADE = 0.04;
const clamp = (v) => Math.min(1, Math.max(0, v));

export const visibility = ([from, to], p) =>
  clamp(Math.min(from === 0 ? 1 : (p - from) / FADE + 1, to === 1 ? 1 : (to - p) / FADE + 1));

/** rise: 0 below the screen → 1 in place. turn/tilt: yaw and roll in radians. zoom: size. */
export const pose = (p) => ({
  rise: keys(p, [[0, 0.88], [0.08, 1]]),
  tilt: keys(p, [[0, -0.06], [0.22, 0.04], [0.4, -0.04], [0.58, 0.04], [0.76, -0.04], [0.93, 0]]),
  zoom: keys(p, [[0, 1.06], [0.1, 1.06], [0.2, 0.96], [0.81, 0.96], [0.93, 1]]),
  turn: keys(p, [[0, -0.45], [0.18, 0.22], [0.28, 0.22], [0.36, -0.22], [0.46, -0.22], [0.54, 0.2], [0.64, 0.2], [0.72, -0.2], [0.81, -0.2], [0.93, Math.PI * 2]]),
});
