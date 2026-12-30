import { useEffect, useRef } from 'react';
import { animate, createAnimatable, createDrawable, createTimeline, splitText, stagger } from 'animejs';
import { motion, useScroll, useTransform } from 'framer-motion';
import { profile } from '@/models/profile';
import { useContactViewModel } from '@/viewmodels/useContactViewModel';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The pointer is measured on the still wrapper; measuring the moving button makes it jitter.
function SendButton({ status }) {
  const buttonRef = useRef(null);
  const pullRef = useRef(null);
  const arrowRef = useRef(null);
  const tickRef = useRef(null);
  const sent = status === 'success';

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const pull = createAnimatable(buttonRef.current, { x: 400, y: 400, ease: 'out(3)' });
    pullRef.current = pull;

    return () => {
      pullRef.current = null;
      pull.revert();
    };
  }, []);

  useEffect(() => {
    if (!sent) return undefined;

    const tl = createTimeline()
      .add(arrowRef.current, { x: 40, opacity: 0, duration: 450, ease: 'in(3)' })
      .add(createDrawable(tickRef.current), { draw: ['0 0', '0 1'], duration: 500, ease: 'out(3)' });
    if (prefersReducedMotion()) tl.complete();

    return () => tl.revert();
  }, [sent]);

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    pullRef.current?.x((e.clientX - rect.left - rect.width / 2) * 0.2);
    pullRef.current?.y((e.clientY - rect.top - rect.height / 2) * 0.35);
  };

  const handleLeave = () => {
    pullRef.current?.x(0);
    pullRef.current?.y(0);
  };

  return (
    <div onPointerMove={handleMove} onPointerLeave={handleLeave}>
      <button
        ref={buttonRef}
        type="submit"
        disabled={status === 'sending'}
        className="w-full min-h-11 px-8 py-3.5 rounded bg-red-600 text-white font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-red-700 transition-[background-color,scale,opacity] duration-300 group whitespace-nowrap shadow-[0_0_20px_rgba(229,9,20,0.6)] hover:scale-105 disabled:opacity-60 disabled:hover:scale-100 disabled:cursor-not-allowed"
      >
        {status === 'sending' ? 'Sending…' : sent ? 'Message Sent' : 'Send Message'}
        <svg aria-hidden="true" className="w-4 h-4 overflow-visible transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <path ref={arrowRef} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          {sent && <path ref={tickRef} strokeWidth="3" d="M4 12.5l5.5 5.5L20 7" />}
        </svg>
      </button>
    </div>
  );
}

const Contact = () => {
  const ref = useRef(null);
  const { status, formData, handleChange, handleSubmit } = useContactViewModel();

  const watermarkRef = useRef(null);
  const revealRef = useRef(null);

  // Built paused so the letters are already hidden when the section scrolls in.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const split = splitText(watermarkRef.current, { chars: true });
    const reveal = animate(split.chars, {
      y: ['100%', '0%'],
      opacity: [0, 1],
      duration: 1100,
      delay: stagger(90, { from: 'center' }),
      ease: 'outExpo',
      autoplay: false,
    });
    revealRef.current = reveal;

    return () => {
      reveal.revert();
      split.revert();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  // Parallax translation for the big background text
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "20%"]);

  return (
    <section ref={ref} id="contact" className="bg-[#0b0b0b] w-full min-h-screen relative overflow-x-hidden flex items-end scroll-mt-24 pt-28 md:pt-32 pb-28 md:pb-0 border-t border-white/10 select-none">
      
      {/* Background Cinematic Red Ambient Glow */}
      <span id="hire" className="absolute top-0"></span>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[160px] pointer-events-none z-0"></div>

      {/* Huge Background Parallax Netflix Watermark Text */}
      <motion.div 
        style={{ y }}
        onViewportEnter={() => revealRef.current?.play()}
        viewport={{ once: true, amount: 0.3 }}
        className="absolute top-0 left-0 w-full h-full flex flex-col justify-start items-center overflow-hidden pointer-events-none z-0 pt-16 md:pt-12 opacity-10"
      >
        <h1
          ref={watermarkRef}
          className="text-[25vw] leading-[0.75] font-black text-red-600 uppercase tracking-tighter select-none scale-y-[1.6] origin-top"
          style={{ fontFamily: "'Bebas Neue', 'Impact', sans-serif" }}
        >
          CONTACT
        </h1>
      </motion.div>

      {/* Form Card Overlay — solid frosted panel (readable, no liquid-gl blur wash) */}
      <div className="relative z-10 w-full flex justify-end items-end">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="bg-[#141414] border-t border-l border-white/15 w-full md:w-[90%] lg:w-[82%] p-5 md:p-16 text-white flex flex-col justify-between rounded-tl-[2rem] md:rounded-tl-[3rem] shadow-[0_-25px_60px_rgba(0,0,0,0.9)] relative overflow-hidden"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-90 pointer-events-none" />

          <div className="flex items-center justify-between mb-12 md:mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-red-600/10 border border-red-600/30 text-xs font-mono uppercase tracking-widest text-red-500">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping" />
              <span>EPISODE 04 // GET IN TOUCH</span>
            </div>
            <span className="text-xs font-mono text-white/40 tracking-wider hidden md:block">
              // LET&apos;S BUILD SOMETHING CINEMATIC
            </span>
          </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 mb-10 md:mb-12 text-xs font-mono uppercase tracking-wider text-white/70">
              <a href={`mailto:${profile.email}`} className="min-h-11 inline-flex items-center hover:text-red-500 transition-colors">
                {profile.email}
              </a>
              <a href={profile.phoneHref} className="min-h-11 inline-flex items-center hover:text-red-500 transition-colors">
                {profile.phone}
              </a>
              <a
                href={profile.siteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 inline-flex items-center hover:text-red-500 transition-colors"
              >
                {profile.site}
              </a>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-12 md:gap-16 w-full">
              <div className="flex flex-col md:flex-row gap-12 md:gap-20 w-full">
                <div className="flex-1 flex flex-col gap-10">
                  <div className="relative">
                    <input
                      type="text"
                      id="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First Name"
                      required
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-lg focus:outline-none focus:border-red-600 transition-colors placeholder-white/40 font-medium rounded-none text-white"
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      id="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last Name"
                      required
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-lg focus:outline-none focus:border-red-600 transition-colors placeholder-white/40 font-medium rounded-none text-white"
                    />
                  </div>
                  <div className="relative">
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Email Address"
                      required
                      className="w-full bg-transparent border-b border-white/20 pb-3 text-lg focus:outline-none focus:border-red-600 transition-colors placeholder-white/40 font-medium rounded-none text-white"
                    />
                  </div>
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="relative h-full flex flex-col">
                    <textarea
                      id="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Type your message here..."
                      required
                      className="w-full h-full min-h-[140px] bg-transparent border-b border-white/20 pb-3 text-lg focus:outline-none focus:border-red-600 transition-colors placeholder-white/40 font-medium resize-none rounded-none text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-12 mt-4 pt-6 border-t border-white/10">
                <div className="flex-1 flex items-start gap-4 text-sm font-light text-white/70">
                  <input
                    type="checkbox"
                    id="permission"
                    checked={formData.permission}
                    onChange={handleChange}
                    className="mt-1 w-4 h-4 rounded-sm border-white/30 bg-transparent text-red-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                    style={{ accentColor: '#E50914' }}
                  />
                  <label htmlFor="permission" className="cursor-pointer max-w-[280px] leading-snug">
                    I give permission to contact me at this email address.
                  </label>
                </div>

                <div className="flex-1 flex flex-col gap-8 text-xs text-white/50 font-light">
                  <p className="leading-relaxed max-w-[400px]">
                    This site is protected by security protocols and industry-standard privacy guidelines.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6">
                    <div className="max-w-[250px] space-y-2">
                      <p className="leading-relaxed">
                        Ready to start a project or collaboration? Send a direct signal.
                      </p>
                      {status === 'success' && (
                        <p className="text-green-400 text-xs tracking-wide" role="status">
                          Message sent. I&apos;ll get back to you soon.
                        </p>
                      )}
                      {status === 'error' && (
                        <p className="text-red-400 text-xs tracking-wide" role="alert">
                          Couldn&apos;t send right now. Try again or email me directly.
                        </p>
                      )}
                    </div>

                    <SendButton status={status} />
                  </div>
                </div>
              </div>
            </form>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;