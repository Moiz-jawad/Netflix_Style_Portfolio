import { useEffect, useState } from 'react';
import { IconArrowUpRight } from '@tabler/icons-react';
import { RippleButtonShader } from './ui/ripple-button-shader';

/** Magic UI "Prism" surface in reds: black glass, lit crimson to coral along its lower edge. */
const PRISM = `
vec3 reds(float x) {
  vec3 c = mix(vec3(.6, .0, .08), vec3(1., .06, .09), smoothstep(0., .5, x));
  return mix(c, vec3(1., .42, .3), smoothstep(.5, 1., x));
}

vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float rim = edge(p);
  float lens = ring(p, 8., -8.) - ring(p, 8., 8.);

  float bent = y + lens * .2;
  vec3 c = mix(vec3(.17, .17, .2), vec3(.035, .035, .05), smoothstep(0., .5, bent));
  c *= bent < .46 ? 1. : .55;
  vec3 light = 1.2 * reds(clamp(p.x / size.x + lens * .06, 0., 1.));
  c += light * exp(-rim * .8) * smoothstep(.45, 1., y) * 1.3;
  c += light * exp(-rim / 7.) * smoothstep(.4, 1., y) * .5;
  c += exp(-abs(rim - .8) * 1.6) * (1. - smoothstep(0., .55, y)) * .6;

  // Coral leads the wave and crimson trails it, around a white crest.
  vec3 light_wave = reds(1.) * ring(p, 6., 5.) + reds(.5) * ring(p, 6.) + reds(0.) * ring(p, 6., -5.);
  light_wave += .8 * ring(p, 2.) + vec3(.55, .02, .06) * wake(p, 28.);
  return c + light_wave * mix(1., .6, label(p));
}
`;

const sectionLinks = [
  ['#home', 'Home'],
  ['#about', 'About'],
  ['#expertise', 'Expertise'],
  ['#skills', 'Skills'],
  ['#projects', 'Projects'],
  ['#contact', 'Contact'],
];

/** Top-of-page nav — scrolls away with the page (not fixed/sticky). */
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const closeOnWide = () => {
      if (media.matches) setMenuOpen(false);
    };
    media.addEventListener('change', closeOnWide);
    return () => media.removeEventListener('change', closeOnWide);
  }, []);

  return (
    <header className="relative z-50 w-full border-b border-white/10 bg-[#0b0b0b]">
      <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-4 md:py-5 flex items-center justify-between">
        <a
          href="#home"
          className="text-2xl font-black text-red-600 tracking-tighter flex items-center gap-2 drop-shadow-[0_2px_15px_rgba(229,9,20,0.9)]"
        >
          MOIZ<span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
        </a>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono uppercase tracking-widest text-white/80">
          {sectionLinks.map(([href, label]) => (
            <a key={href} href={href} className="hover:text-red-500 transition-colors">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="md:hidden min-h-11 min-w-11 px-3 rounded border border-white/20 text-[11px] font-mono uppercase tracking-widest text-white"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close sections' : 'Open sections'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Sections'}
          </button>
          <RippleButtonShader
            type="button"
            shader={PRISM}
            onClick={() => document.getElementById('hire').scrollIntoView()}
            className="group h-11 w-[112px] md:h-[52px] md:w-[172px] rounded-full border-0 bg-[#0b0b0f] p-0 text-[13px] md:text-[15px] font-semibold tracking-tight text-white shadow-[0_1px_1px_#0005,0_14px_26px_-12px_#e5091499,-26px_12px_24px_-18px_#8b000f80,26px_12px_24px_-18px_#ff6b4d80] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_1px_3px_#000a] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
          >
            <span className="flex items-center gap-1 md:gap-2">
              Hire Me
              <IconArrowUpRight
                aria-hidden="true"
                size={17}
                strokeWidth={2.4}
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
              />
            </span>
          </RippleButtonShader>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden absolute top-full left-6 right-6 mt-2 flex flex-col rounded-xl border border-white/15 bg-[#141414]/95 backdrop-blur-md p-2 shadow-2xl z-50">
          {sectionLinks.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="min-h-11 flex items-center px-4 text-xs font-mono uppercase tracking-widest text-white/80 hover:text-red-500"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
