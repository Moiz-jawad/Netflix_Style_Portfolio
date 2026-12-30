const U = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

/** Unsplash photos of real workplaces and Karachi, one per career beat. */
export const topJourneyData = [
  {
    id: '2025-june',
    year: '2025',
    month: 'June',
    content: 'Android Developer at Digital Empowerment Network — Flutter apps and offline-safe sync.',
    image: U('1630442923896-244dd3717b35'),
    imageAlt: 'Laptop showing app code with an Android phone plugged in beside it',
  },
  {
    id: '2025-sep-qonkar',
    year: '2025',
    month: 'September',
    content: 'Associate Software Developer at Qonkar Technologies — real-world front-end shipping.',
    image: U('1629904853716-f0bc54eea481'),
    imageAlt: 'Developers at their monitors in a shared office',
  },
  {
    id: '2025-december-ship',
    year: '2025',
    month: 'December',
    content: 'Qonkar internship wrap — production web delivery from Sept 16 to Dec 15.',
    image: U('1537432376769-00f5c2f4c8d2'),
    imageAlt: 'Desk with code open on a monitor and a laptop',
  },
  {
    id: '2026-april',
    year: '2026',
    month: 'April',
    content: 'Junior Flutter Developer at TeamX Pakistan — cross-platform apps, APIs, and CI/CD.',
    image: U('1629904853893-c2c8981a1dc5'),
    imageAlt: 'Two developers working through code on a large monitor',
  },
];

export const bottomJourneyData = [
  {
    id: '2025-sep-flutter',
    year: '2025',
    month: 'September',
    content: 'Flutter track at DEN — modular UI that cut frontend build time by ~40%.',
    image: U('1563986768609-322da13575f3'),
    imageAlt: 'Person checking an app on a phone while working on a laptop',
  },
  {
    id: '2026-may',
    year: '2026',
    month: 'May',
    content: 'Karachi base — TeamX, portfolio originals, and full-stack delivery worldwide.',
    image: U('1640139862558-d4db735f257c'),
    imageAlt: 'Old stone building on a street corner in Saddar, Karachi',
  },
  {
    id: '2026-june',
    year: '2026',
    month: 'June',
    content: 'Shipping Flutter + React products with Node.js, Express, MongoDB, and Supabase.',
    image: U('1623281185000-6940e5347d2e'),
    imageAlt: 'Home desk with code on two monitors',
  },
];

export const journeyCover = {
  image: U('1567641091594-71640a68f847'),
  alt: 'Person in headphones working at a desk at night',
};
