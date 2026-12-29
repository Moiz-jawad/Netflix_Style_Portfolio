const U = (id) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=1400&auto=format&fit=crop`;

/** Cinematic, dark, Netflix-adjacent stills — one per skill stack. */
export const skillCategories = [
  {
    title: 'Mobile',
    desc: 'Cross-platform apps with Flutter and Dart — Provider, Riverpod, Material, Cupertino, and motion polish.',
    tag: 'FLUTTER',
    skills: ['Flutter', 'Dart', 'Provider', 'Riverpod', 'Material Design', 'Cupertino', 'Animations', 'Lottie'],
    image: U('1511707171634-5f897ff02aa9'),
    alt: 'Smartphone glowing in a dark cinematic frame',
  },
  {
    title: 'Frontend',
    desc: 'Web interfaces with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui.',
    tag: 'REACT',
    skills: ['React', 'TypeScript', 'HTML5', 'CSS3', 'Redux', 'Vite', 'Tailwind CSS', 'shadcn/ui'],
    image: U('1555066931-4365d14bab8c'),
    alt: 'Code on a dark screen with neon highlights',
  },
  {
    title: 'Backend',
    desc: 'Server and cloud work with Node.js, Express, MongoDB, Supabase, and Firebase.',
    tag: 'APIS',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'Supabase', 'Firebase', 'Firestore', 'Storage'],
    image: U('1558494949-ef010cbdcc31'),
    alt: 'Server racks lit in a dark data center',
  },
  {
    title: 'Integrations',
    desc: 'REST APIs, JWT and OAuth, real-time systems, Maps, AI, and AdMob/AdSense.',
    tag: 'SYSTEMS',
    skills: ['REST APIs', 'JWT', 'OAuth', 'Real-time', 'Google Maps', 'AI integrations', 'AdMob'],
    image: U('1518770660439-4636190af475'),
    alt: 'Circuit board close-up in deep shadow',
  },
  {
    title: 'Delivery',
    desc: 'Git, CI/CD, Agile, code reviews, and hosting on Render, GitHub Pages, and cloud.',
    tag: 'PRACTICE',
    skills: ['Git', 'GitHub', 'CI/CD', 'Agile', 'Code review', 'Render', 'GitHub Pages'],
    image: U('1446776653964-20c1d3a81b06'),
    alt: 'City lights at night from above',
  },
  {
    title: 'Certificates',
    desc: 'Certifications listed on the resume.',
    tag: 'CERTS',
    skills: [
      'Dart/Flutter Bootcamp',
      'Firebase for Flutter',
      'Google Mobile Ads',
      'JavaScript Essentials',
      'Node.js & Express',
      'React JS',
    ],
    image: U('1574267432553-4b4628081c31'),
    alt: 'Rows of red cinema seats in a dark theater',
  },
];
