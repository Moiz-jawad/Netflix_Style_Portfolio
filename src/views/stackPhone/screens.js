// What the phone's screen shows, drawn on a 2D canvas, plus where it can be tapped.
import { siExpress, siFlutter, siMongodb, siNodedotjs, siReact, siSupabase } from 'simple-icons';
export const SCREEN = { w: 900, h: 1934 };

const ICON = 168;
const slot = (i) => ({ x: 60 + (i % 4) * 204, y: 210 + Math.floor(i / 4) * 235, w: ICON, h: ICON });

// Apps first, then the technologies. `art` is drawn on a 100 × 100 grid.
export const icons = [
  { label: 'Mobile Shop', app: 'shop', colours: ['#2dd4bf', '#0f5f59'], art: 'shop' },
  { label: 'CloudBook', app: 'notes', colours: ['#60a5fa', '#1e3a8a'], art: 'cloud' },
  { label: 'DailyNews', app: 'news', colours: ['#ffffff', '#e4e4e7'], art: 'news' },
  { label: 'Tasks', app: 'tasks', colours: ['#a78bfa', '#4c1d95'], art: 'tasks' },
  { label: 'Blog API', app: 'api', colours: ['#3f3f46', '#09090b'], art: 'braces' },
  { label: 'PixiFusion', app: 'pdf', colours: ['#fb923c', '#be185d'], art: 'pages' },
  { label: 'Projects', link: 'projects', colours: ['#e50914', '#5c0005'], art: 'play' },
  { label: 'Contact', app: 'contact', colours: ['#4ade80', '#15803d'], art: 'mail' },
  { label: 'Flutter', app: 'shop', colours: ['#ffffff', '#dbeafe'], logo: siFlutter },
  { label: 'React', app: 'notes', colours: ['#2b303b', '#101216'], logo: siReact, ink: '#61dafb' },
  { label: 'Node.js', app: 'api', colours: ['#233323', '#101a10'], logo: siNodedotjs },
  { label: 'Express', app: 'auth', colours: ['#ffffff', '#d4d4d8'], logo: siExpress },
  { label: 'MongoDB', app: 'docs', colours: ['#06303b', '#001e2b'], logo: siMongodb },
  { label: 'Supabase', app: 'tables', colours: ['#303030', '#121212'], logo: siSupabase },
].map((icon, i) => ({ ...icon, ...slot(i) }));

// Live headlines from my News App's own server; empty until they arrive.
export const NEWS_URL = 'https://daily-news-8ey9.onrender.com/news?type=top-headlines&country=us&category=technology&page=1&pageSize=5';
let articles = [];
export const setNews = (list) => {
  articles = Array.isArray(list) ? list.filter((a) => typeof a?.title === 'string' && a.title !== '[Removed]').slice(0, 3) : [];
};

const homeBar = { x: 150, y: SCREEN.h - 100, w: 600, h: 100, app: 'home' };
const contactButtons = [
  { x: 70, y: 1180, w: 760, h: 130, link: 'contact', label: 'Send a message', fill: '#e50914' },
  { x: 70, y: 1340, w: 760, h: 130, link: 'projects', label: 'See my projects', fill: '#2c2c2e' },
];

/** What a tap at (x, y) does on `view`: { app } or { link } with its rectangle, or null. */
export function hitTest(view, x, y) {
  const targets = view === 'home' ? icons : [homeBar, ...(view === 'contact' ? contactButtons : [])];
  return targets.find((t) => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) ?? null;
}

const box = (c, x, y, w, h, fill, r = 36) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

const text = (c, value, x, y, size, { weight = 500, colour = '#fff', align = 'left' } = {}) => {
  c.font = `${weight} ${size}px -apple-system, "SF Pro Display", Inter, Arial, sans-serif`;
  c.fillStyle = colour;
  c.textAlign = align;
  c.fillText(value, x, y);
};

const gradient = (c, x, y, w, h, [from, to]) => {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  return g;
};

// The continuous curve of an app icon (a superellipse), not a plain rounded square.
function squircle(c, x, y, size) {
  const bend = (v) => (Math.sign(v) * Math.abs(v) ** 0.4 + 1) * (size / 2);
  c.beginPath();
  for (let i = 0; i < 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    c.lineTo(x + bend(Math.cos(a)), y + bend(Math.sin(a)));
  }
  c.closePath();
}

const shape = (c, points, fill) => {
  c.fillStyle = fill;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.closePath();
  c.fill();
};

// App icon artwork on a 100 × 100 grid.
const art = {
  shop(c) {
    box(c, 30, 16, 40, 68, '#fff', 9);
    box(c, 34, 24, 32, 50, '#0f766e', 3);
    box(c, 44, 19, 12, 2.5, '#0f766e', 1);
    shape(c, [[39, 44], [61, 44], [63, 66], [37, 66]], '#fff');
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(50, 45, 6.5, Math.PI, 0);
    c.stroke();
  },
  cloud(c) {
    c.fillStyle = '#fff';
    c.beginPath();
    for (const [x, y, r] of [[34, 55, 15], [51, 44, 21], [68, 56, 14]]) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, Math.PI * 2);
    }
    c.rect(34, 55, 34, 15);
    c.fill();
    [[38, 48, 26], [34, 57, 34]].forEach(([x, y, w]) => box(c, x, y, w, 4, '#2563eb', 2));
  },
  news(c) {
    box(c, 18, 20, 64, 15, '#e50914', 4);
    text(c, 'DAILY', 50, 31.5, 11, { weight: 900, align: 'center' });
    box(c, 18, 41, 30, 26, '#111', 4);
    [41, 49, 57, 65].forEach((y) => box(c, 53, y, 29, 4, '#111', 2));
    [73, 81].forEach((y) => box(c, 18, y, 64, 4, '#71717a', 2));
  },
  tasks(c) {
    c.strokeStyle = '#fff';
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 6;
    for (const y of [28, 50, 72]) {
      c.beginPath();
      c.moveTo(20, y);
      c.lineTo(26, y + 6);
      c.lineTo(36, y - 6);
      c.stroke();
      box(c, 46, y - 3, 34, 6, 'rgba(255,255,255,0.85)', 3);
    }
  },
  braces(c) {
    text(c, '{ }', 50, 63, 40, { weight: 800, colour: '#4ade80', align: 'center' });
  },
  pages(c) {
    box(c, 24, 18, 40, 52, 'rgba(255,255,255,0.55)', 6);
    box(c, 36, 30, 40, 52, '#fff', 6);
    text(c, 'PDF', 56, 66, 15, { weight: 900, colour: '#be185d', align: 'center' });
  },
  play(c) {
    shape(c, [[38, 28], [74, 50], [38, 72]], '#fff');
  },
  mail(c) {
    box(c, 20, 30, 60, 42, '#fff', 7);
    c.strokeStyle = '#16a34a';
    c.lineWidth = 4;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(23, 35);
    c.lineTo(50, 55);
    c.lineTo(77, 35);
    c.stroke();
  },
};

// An app icon, `size` pixels square: shadow, face, top light, edge, artwork.
function tile(c, item, x, y, size) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)';
  c.shadowBlur = size * 0.14;
  c.shadowOffsetY = size * 0.05;
  squircle(c, x, y, size);
  c.fillStyle = gradient(c, x, y, size * 0.4, size, item.colours);
  c.fill();
  c.restore();

  c.save();
  squircle(c, x, y, size);
  c.clip();
  const light = c.createLinearGradient(x, y, x, y + size * 0.6);
  light.addColorStop(0, 'rgba(255,255,255,0.22)');
  light.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = light;
  c.fillRect(x, y, size, size);
  squircle(c, x, y, size);
  c.strokeStyle = 'rgba(255,255,255,0.28)';
  c.lineWidth = size * 0.025;
  c.stroke();
  if (item.logo) {
    const mark = size * 0.6; // logo paths are drawn on a 24 × 24 grid
    c.translate(x + (size - mark) / 2, y + (size - mark) / 2);
    c.scale(mark / 24, mark / 24);
    c.fillStyle = item.ink ?? `#${item.logo.hex}`;
    c.fill(new Path2D(item.logo.path));
  } else {
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    art[item.art](c);
  }
  c.restore();
}

function icon(c, item, pressed) {
  const { x, y, w } = item;
  tile(c, item, x, y, w);
  if (pressed) {
    squircle(c, x, y, w);
    c.fillStyle = 'rgba(0,0,0,0.4)';
    c.fill();
  }
  text(c, item.label, x + w / 2, y + w + 44, 29, { align: 'center' });
}

function statusBar(c, time) {
  text(c, time, 110, 82, 36, { weight: 700, align: 'center' });
  box(c, SCREEN.w / 2 - 135, 34, 270, 74, '#000', 37);
  [14, 20, 26, 32].forEach((h, i) => box(c, 688 + i * 14, 84 - h, 9, h, '#fff', 2));
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 3;
  c.strokeRect(770, 54, 64, 30);
  box(c, 775, 59, 46, 20, '#fff', 4);
}

const W = SCREEN.w;
const muted = '#98989f';
const card = (c, y, h, fill = '#1c1c1e', x = 40, w = W - 80) => box(c, x, y, w, h, fill, 40);
const dot = (c, x, y, r, fill) => box(c, x - r, y - r, r * 2, r * 2, fill, r);
const logoOf = (label) => icons.find((item) => item.label === label);

// App bar: the tech logo, the app name and what it is built with.
function header(c, title, sub, tech) {
  tile(c, logoOf(tech), 50, 150, 120);
  text(c, title, 200, 205, 58, { weight: 800 });
  text(c, sub, 202, 258, 32, { colour: muted });
}

const pill = (c, x, y, w, label, fill, colour = '#fff') => {
  box(c, x, y, w, 68, fill, 34);
  text(c, label, x + w / 2, y + 45, 30, { weight: 700, colour, align: 'center' });
};

function bars(c, x, y, w, h, values, colour) {
  const step = w / values.length;
  values.forEach((v, i) => box(c, x + i * step + step * 0.18, y + h * (1 - v), step * 0.64, h * v, colour, 14));
}

// The bottom navigation of a mobile app; the first tab is the current one.
function tabBar(c, tabs, colour) {
  box(c, 0, 1730, W, 2, '#2c2c2e', 0);
  tabs.forEach((label, i) => {
    const x = (W / tabs.length) * (i + 0.5);
    box(c, x - 28, 1756, 56, 44, i ? '#48484a' : colour, 14);
    text(c, label, x, 1840, 28, { weight: 600, colour: i ? muted : colour, align: 'center' });
  });
}

// Lines of code as [text, colour] in a monospace face.
function code(c, x, y, lines, size = 32) {
  c.textAlign = 'left';
  c.font = `500 ${size}px "SF Mono", Menlo, monospace`;
  lines.forEach(([line, colour = '#e4e4e7'], i) => {
    c.fillStyle = colour;
    c.fillText(line, x, y + i * size * 1.6);
  });
}

// A row: coloured square, two lines, and a value on the right.
function row(c, y, [name, detail, value, colour]) {
  card(c, y, 150);
  box(c, 70, y + 30, 90, 90, colour, 24);
  text(c, name, 190, y + 68, 36, { weight: 700 });
  text(c, detail, 190, y + 114, 28, { colour: muted });
  text(c, value, W - 76, y + 88, 34, { weight: 700, align: 'right' });
}

// Word-wraps `value` into at most `max` lines and returns the y below the last one.
function wrap(c, value, x, y, width, size, options = {}, max = 2) {
  c.font = `${options.weight ?? 500} ${size}px -apple-system, "SF Pro Display", Inter, Arial, sans-serif`;
  const lines = [''];
  for (const word of value.split(/\s+/)) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(next).width <= width || !lines.at(-1)) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  if (lines.length > max) {
    lines.length = max;
    lines[max - 1] = `${lines[max - 1].replace(/\s+\S+$/, '')}…`;
  }
  lines.forEach((line, i) => text(c, line, x, y + i * size * 1.3, size, options));
  return y + lines.length * size * 1.3;
}

const outline = (c, x, y, w, h, colour, r) => {
  c.strokeStyle = colour;
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
};

const when = (date, options) => new Date(date).toLocaleString('en-US', options);

// The screens of my projects, laid out as their source code builds them.
// Shop sales and note texts are sample entries; headlines are live.
const mockups = {
  shop(c) {
    text(c, 'Dashboard', 50, 196, 52, { weight: 800 });
    dot(c, 750, 178, 18, '#4ade80');
    dot(c, 830, 178, 18, '#e4e4e7');
    text(c, 'Overview', 50, 300, 46, { weight: 800 });
    [["Today's Revenue", '320,500 PKR', '#4ade80'], ["Today's Profit", '22,500 PKR', '#2dd4bf'], ['Available Stock', '38 Phones', '#60a5fa'], ['Sold Today', '4', '#c084fc']]
      .forEach(([name, value, colour], i) => {
        const x = 40 + (i % 2) * 420;
        const y = 340 + Math.floor(i / 2) * 250;
        card(c, y, 230, '#161d1c', x, 400);
        box(c, x + 30, y + 30, 64, 64, `${colour}2e`, 20);
        dot(c, x + 62, y + 62, 14, colour);
        text(c, name, x + 30, y + 140, 28, { colour: muted });
        text(c, value, x + 30, y + 196, 46, { weight: 800 });
      });
    text(c, 'Quick Actions', 50, 900, 40, { weight: 800 });
    box(c, 40, 930, 400, 100, '#5eead4', 50);
    text(c, '+  Add New Phone', 240, 993, 31, { weight: 700, colour: '#042f2e', align: 'center' });
    outline(c, 470, 930, 390, 100, '#5eead4', 50);
    text(c, 'Export Inventory', 665, 993, 31, { weight: 700, colour: '#5eead4', align: 'center' });
    text(c, 'Recent Sales', 50, 1120, 40, { weight: 800 });
    const day = when(Date.now(), { month: 'short', day: '2-digit' });
    [['Apple iPhone 13', '02:15 PM', '145,000', '8,500'], ['Samsung Galaxy A54', '12:40 PM', '82,000', '6,000'], ['Redmi Note 13', '11:05 AM', '52,500', '4,500'], ['Infinix Note 30', '10:20 AM', '41,000', '3,500']]
      .forEach(([phone, hour, price, profit], i) => {
        const y = 1155 + i * 142;
        card(c, y, 128, '#161d1c');
        dot(c, 112, y + 64, 38, '#17331f');
        text(c, '↗', 112, y + 78, 40, { weight: 800, colour: '#4ade80', align: 'center' });
        text(c, phone, 176, y + 58, 33, { weight: 700 });
        text(c, `${day}, ${hour} • Cash`, 176, y + 100, 25, { colour: muted });
        text(c, `${price} PKR`, W - 70, y + 58, 31, { weight: 800, align: 'right' });
        text(c, `+${profit} PKR`, W - 70, y + 100, 26, { weight: 700, colour: '#4ade80', align: 'right' });
      });
    tabBar(c, ['Dashboard', 'Inventory', 'Sales', 'Analytics'], '#5eead4');
  },
  tasks(c) {
    header(c, 'Productivity', 'Flutter · DEN internship suite', 'Tasks');
    card(c, 320, 420);
    c.lineCap = 'round';
    c.lineWidth = 36;
    for (const [end, colour] of [[1, '#2c2c2e'], [0.72, '#38bdf8']]) {
      c.strokeStyle = colour;
      c.beginPath();
      c.arc(W / 2, 530, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * end);
      c.stroke();
    }
    text(c, '72%', W / 2, 555, 76, { weight: 800, align: 'center' });
    ['Design login screen', 'Connect Firebase', 'Write widget tests', 'State with Provider', 'Dark theme', 'Publish build'].forEach((task, i) => {
      const y = 780 + i * 150;
      const done = i < 4;
      card(c, y, 130);
      dot(c, 112, y + 65, 30, done ? '#38bdf8' : '#3a3a3c');
      if (done) text(c, '✓', 112, y + 80, 42, { weight: 800, colour: '#000', align: 'center' });
      text(c, task, 176, y + 80, 36, { colour: done ? muted : '#fff' });
    });
    tabBar(c, ['Today', 'Tasks', 'Notes', 'Profile'], '#38bdf8');
  },
  notes(c) {
    box(c, 0, 0, W, W * 2.16, gradient(c, 0, 0, W, 900, ['#16202f', '#020617']), 0);
    text(c, 'CLOUDBOOK', 50, 196, 48, { weight: 800 });
    outline(c, 760, 150, 90, 66, '#64748b', 14);
    [168, 183, 198].forEach((y) => box(c, 782, y, 46, 5, '#cbd5e1', 2));
    pill(c, 325, 270, 250, 'Smart Notes', '#1e3a5f', '#93c5fd');
    text(c, 'Organize Your Thoughts', W / 2, 425, 60, { weight: 800, colour: '#cbd5e1', align: 'center' });
    text(c, 'Write fast. Think clearly. Stay focused.', W / 2, 485, 32, { colour: '#a5b4fc', align: 'center' });
    text(c, 'Your Notes', 60, 595, 44, { weight: 700, colour: '#a5b4fc' });
    [
      ['Blog API', 'Work', 'Add JWT auth and role-based access to the post routes.'],
      ['Mobile Shop', 'Important', 'Scan the IMEI, record the sale and export the inventory as PDF.'],
      ['Portfolio', 'Personal', 'Build the 3D phone section with React and Three.js.'],
    ].forEach(([title, tag, body], i) => {
      const y = 630 + i * 380;
      card(c, y, 355, '#0f172a');
      outline(c, 40, y, W - 80, 355, 'rgba(148,163,184,0.35)', 40);
      text(c, title, 80, y + 75, 42, { weight: 700 });
      pill(c, 590, y + 32, 230, tag.toUpperCase(), '#14233f', '#60a5fa');
      wrap(c, body, 80, y + 145, 740, 33, { colour: '#a5b4fc' });
      outline(c, 80, y + 245, 130, 80, '#22c55e', 18);
      text(c, '✎', 145, y + 300, 44, { colour: '#22c55e', align: 'center' });
      outline(c, 690, y + 245, 130, 80, '#ef4444', 18);
      text(c, '✕', 755, y + 299, 38, { colour: '#ef4444', align: 'center' });
    });
  },
  news(c) {
    box(c, 0, 0, W, W * 2.16, '#f4f4f5', 0);
    box(c, 0, 0, W, 250, '#111', 0);
    box(c, 0, 250, W, 6, '#ff0000', 0);
    text(c, 'DailyNews', 50, 200, 52, { weight: 800 });
    outline(c, 760, 154, 90, 66, '#52525b', 14);
    [172, 187, 202].forEach((y) => box(c, 782, y, 46, 5, '#d4d4d8', 2));
    text(c, 'DailyNews – Top Technology Headlines', W / 2, 345, 38, { weight: 800, colour: '#222', align: 'center' });
    for (let i = 0; i < 3; i++) {
      const y = 390 + i * 500;
      const item = articles[i];
      card(c, y, 475, '#fff');
      box(c, 70, y + 30, 760, 130, gradient(c, 70, y, 760, 130, [['#1e3a8a', '#0ea5e9'], ['#7f1d1d', '#f97316'], ['#064e3b', '#22c55e']][i]), 22);
      if (!item) {
        // Skeleton in the card's shape while the server wakes up.
        [[190, 700], [245, 520], [330, 760], [375, 640]].forEach(([top, w]) => box(c, 70, y + top, w, 24, '#e4e4e7', 12));
        continue;
      }
      const source = String(item.source?.name ?? 'News').slice(0, 24);
      text(c, source, 100, y + 112, 46, { weight: 800 });
      const below = wrap(c, item.title.replace(/ - [^-]*$/, ''), 70, y + 225, 760, 38, { weight: 800, colour: '#18181b' });
      wrap(c, String(item.description ?? ''), 70, below + 12, 760, 28, { colour: '#52525b' });
      text(c, when(item.publishedAt ?? Date.now(), { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), 70, y + 438, 26, { colour: '#71717a' });
      box(c, 630, y + 392, 200, 66, '#111', 16);
      text(c, 'Read more', 730, y + 436, 28, { weight: 700, align: 'center' });
    }
  },
  api(c) {
    header(c, 'Blog API', 'Node.js · Express', 'Blog API');
    [['GET', '/posts', '200', '#22c55e'], ['POST', '/posts', '201', '#38bdf8'], ['PUT', '/posts/:id', '200', '#f59e0b'], ['DELETE', '/posts/:id', '204', '#ef4444']].forEach(([method, path, status, colour], i) => {
      const y = 320 + i * 130;
      card(c, y, 110);
      pill(c, 60, y + 21, 180, method, colour, '#000');
      code(c, 270, y + 66, [[path]], 34);
      text(c, status, W - 76, y + 68, 32, { weight: 700, colour: '#4ade80', align: 'right' });
    });
    card(c, 870, 820, '#000');
    code(c, 76, 950, [
      ["router.post('/posts',", '#c084fc'], ['  verifyToken,', '#f9a8d4'], ["  allow('author'),"], ['  async (req, res) => {'],
      ['    const post ='], ['      await Post.create({', '#7dd3fc'], ['        ...req.body,'], ['        author: req.user.id,'],
      ['      });'], ['    res.status(201)', '#86efac'], ['       .json(post);'], ['  }'], [');'],
    ]);
    pill(c, 250, 1760, 400, '● Server running', '#14532d', '#86efac');
  },
  auth(c) {
    header(c, 'Auth', 'JWT · role-based access', 'Express');
    [['Sign in', 'Email and password'], ['Server checks', 'Express middleware'], ['Token issued', 'Signed JWT'], ['Role checked', 'admin · author · reader'], ['Access granted', 'Protected route']].forEach(([step, detail], i) => {
      const y = 340 + i * 270;
      if (i < 4) box(c, 124, y + 180, 8, 110, '#3c873a', 4);
      card(c, y, 200);
      dot(c, 128, y + 100, 48, '#3c873a');
      text(c, String(i + 1), 128, y + 116, 46, { weight: 800, align: 'center' });
      text(c, step, 220, y + 90, 44, { weight: 700 });
      text(c, detail, 220, y + 146, 32, { colour: muted });
    });
  },
  pdf(c) {
    header(c, 'PixiFusion', 'Node.js · PDF and image tools', 'PixiFusion');
    ['report.pdf', 'invoice.pdf', 'scan.pdf'].forEach((name, i) => row(c, 320 + i * 170, [name, 'Ready to merge', 'PDF', '#dc2626']));
    pill(c, 250, 850, 400, 'Merge files', '#e50914');
    card(c, 970, 620);
    box(c, 90, 1020, 720, 520, gradient(c, 90, 1020, 720, 520, ['#334155', '#0f172a']), 30);
    dot(c, W / 2, 1200, 90, '#cbd5e1');
    box(c, W / 2 - 170, 1310, 340, 230, '#cbd5e1', 120);
    pill(c, 100, 1630, 330, 'Enhance', '#2c2c2e');
    pill(c, 470, 1630, 330, 'Remove background', '#2c2c2e');
  },
  docs(c) {
    header(c, 'Database', 'MongoDB · documents', 'MongoDB');
    ['users', 'posts', 'comments'].forEach((name, i) => pill(c, 40 + i * 278, 320, 258, name, i === 1 ? '#00684a' : '#1c1c1e'));
    card(c, 430, 700, '#001e2b');
    code(c, 76, 510, [
      ['{'], ['  _id: ObjectId("66a1…"),', '#86efac'], ['  title: "Hello world",', '#fcd34d'], ['  author: ObjectId("65f0…"),', '#86efac'],
      ['  tags: ["node", "api"],', '#fcd34d'], ['  status: "published",', '#fcd34d'], ['  views: 1280,', '#93c5fd'], ['  createdAt: ISODate(…)', '#f9a8d4'], ['}'],
    ], 34);
    card(c, 1170, 560);
    text(c, 'Queries per minute', 90, 1250, 32, { colour: muted });
    bars(c, 70, 1290, 760, 390, [0.4, 0.62, 0.5, 0.78, 0.66, 0.9, 0.72, 0.95], '#47a248');
  },
  tables(c) {
    header(c, 'Supabase', 'Postgres · auth · storage', 'Supabase');
    [['profiles', ['id  uuid', 'name  text', 'role  text']], ['projects', ['id  uuid', 'owner → profiles', 'title  text']], ['messages', ['id  uuid', 'project → projects', 'body  text']]].forEach(([name, fields], i) => {
      const y = 320 + i * 400;
      card(c, y, 350);
      box(c, 40, y, W - 80, 100, '#14352a', 40);
      text(c, name, 80, y + 66, 40, { weight: 800, colour: '#3ecf8e' });
      code(c, 80, y + 165, fields.map((f) => [f]), 34);
    });
    pill(c, 100, 1550, 330, '● Realtime', '#14352a', '#3ecf8e');
    pill(c, 470, 1550, 330, 'RLS on', '#14352a', '#3ecf8e');
  },
  contact(c, photo) {
    box(c, W / 2 - 190, 270, 380, 380, gradient(c, 260, 270, 380, 380, ['#e50914', '#3d0003']), 190);
    if (photo) {
      // The top square of the portrait, cut to a circle.
      const side = Math.min(photo.width, photo.height);
      c.save();
      c.beginPath();
      c.arc(W / 2, 460, 180, 0, Math.PI * 2);
      c.clip();
      c.drawImage(photo, (photo.width - side) / 2, 0, side, side, W / 2 - 180, 280, 360, 360);
      c.restore();
    }
    text(c, 'Moiz Jawad', W / 2, 760, 70, { weight: 800, align: 'center' });
    text(c, 'Flutter and full-stack developer', W / 2, 830, 38, { colour: muted, align: 'center' });
    icons.filter((item) => item.logo).forEach((item, i) => tile(c, item, 75 + i * 130, 920, 100));
    contactButtons.forEach((b) => {
      box(c, b.x, b.y, b.w, b.h, b.fill, 40);
      text(c, b.label, W / 2, b.y + 82, 44, { weight: 700, align: 'center' });
    });
  },
};

export const views = ['home', ...Object.keys(mockups)];

export function drawScreen(c, view, { time, pressed, photo }) {
  const { w, h } = SCREEN;
  c.textBaseline = 'alphabetic';
  if (view === 'home') {
    box(c, 0, 0, w, h, gradient(c, 0, 0, w, h, ['#3b0a10', '#050506']), 0);
    for (const [x, y, r, colour] of [[120, 1500, 620, 'rgba(229,9,20,0.55)'], [850, 700, 520, 'rgba(120,20,90,0.45)']]) {
      const glow = c.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, colour);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      box(c, 0, 0, w, h, glow, 0);
    }
    icons.forEach((item) => icon(c, item, pressed === item));
    text(c, 'MOIZ', w / 2, 1330, 190, { weight: 900, colour: 'rgba(255,255,255,0.1)', align: 'center' });
    box(c, 40, h - 300, w - 80, 200, 'rgba(255,255,255,0.12)', 70);
    text(c, 'Moiz Jawad', w / 2, h - 212, 46, { weight: 700, align: 'center' });
    text(c, 'Flutter and full-stack developer', w / 2, h - 154, 32, { colour: 'rgba(255,255,255,0.65)', align: 'center' });
  } else {
    box(c, 0, 0, w, h, '#0c0c0e', 0);
    mockups[view](c, photo);
  }
  statusBar(c, time);
  box(c, w / 2 - 160, h - 38, 320, 12, '#fff', 6);
}
