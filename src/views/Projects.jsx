import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import {
  ReducedMotionConfig,
  scale,
  spring,
  transition,
  useShouldReduceMotion,
} from '@animate-ui/react/utils/motion';

gsap.registerPlugin(ScrollTrigger);

// Public repositories from https://github.com/Moiz-jawad (static; factual copy only)
const projectsData = [
  {
    title: "Personal Portfolio",
    category: "JavaScript · Web",
    description: "Interactive portfolio site for full-stack work, including immersive 3D web experiences.",
    tags: ["JavaScript", "React", "Three.js"],
    meta: "GitHub",
    episode: "S01 E01",
    repoUrl: "https://github.com/Moiz-jawad/personal-portfolio",
  },
  {
    title: "Cloud Book",
    category: "JavaScript · Full stack",
    description: "Notes app with sign-up, login, and create, edit, and delete notes. React and Bootstrap front end with a back end.",
    tags: ["JavaScript", "React", "Bootstrap"],
    meta: "GitHub",
    episode: "S01 E02",
    repoUrl: "https://github.com/Moiz-jawad/cloud-book",
  },
  {
    title: "Blog RESTful API",
    category: "JavaScript · API",
    description: "RESTful API for a blog platform with JWT authentication and role-based access. Node.js, Express, and MongoDB.",
    tags: ["JavaScript", "Node.js", "Express", "MongoDB"],
    meta: "GitHub",
    episode: "S01 E03",
    repoUrl: "https://github.com/Moiz-jawad/blog-restful-API",
  },
  {
    title: "PixiFusion",
    category: "Node.js · Tools",
    description: "Node.js and Express service for PDF merging and basic image tools such as enhancement and background removal.",
    tags: ["Node.js", "Express"],
    meta: "GitHub",
    episode: "S01 E04",
    repoUrl: "https://github.com/Moiz-jawad/PixiFusion",
  },
  {
    title: "DEN Internship",
    category: "Dart · Flutter",
    description: "Flutter productivity suite from the DEN internship, with three Flutter-based projects.",
    tags: ["Dart", "Flutter"],
    meta: "GitHub",
    episode: "S01 E05",
    repoUrl: "https://github.com/Moiz-jawad/DEN-INTERNSHIP",
  },
  {
    title: "Mobile Shop",
    category: "Dart · Flutter",
    description: "Flutter mobile shop management system project.",
    tags: ["Dart", "Flutter"],
    meta: "GitHub",
    episode: "S01 E06",
    repoUrl: "https://github.com/Moiz-jawad/mobile-shop",
  },
  {
    title: "News App",
    category: "JavaScript · Web",
    description: "React web app started with Create React App.",
    tags: ["JavaScript", "React"],
    meta: "GitHub",
    episode: "S01 E07",
    repoUrl: "https://github.com/Moiz-jawad/news-app",
  },
  {
    title: "Streamora",
    category: "JavaScript · Web",
    description: "React and Vite project with hot module reload and ESLint setup.",
    tags: ["JavaScript", "React", "Vite"],
    meta: "GitHub",
    episode: "S01 E08",
    repoUrl: "https://github.com/Moiz-jawad/streamora",
  },
  {
    title: "Jan Muhammad",
    category: "JavaScript · Web",
    description: "React and Vite project with hot module reload and ESLint setup.",
    tags: ["JavaScript", "React", "Vite"],
    meta: "GitHub",
    episode: "S01 E09",
    repoUrl: "https://github.com/Moiz-jawad/Jan-Muhammad",
  },
  {
    title: "Hacking Simulation",
    category: "JavaScript · Web",
    description: "Hacking simulation project in JavaScript.",
    tags: ["JavaScript"],
    meta: "GitHub",
    episode: "S01 E10",
    repoUrl: "https://github.com/Moiz-jawad/hacking_simulation",
  },
];

const projectCardShellClass =
  "block w-full h-full rounded-[24px] overflow-hidden border border-white/15 bg-[#141414]/95 backdrop-blur-2xl shadow-[0_25px_50px_rgba(0,0,0,0.9)] transition-[translate,border-color,box-shadow] duration-300 ease-out group hover:border-red-600 hover:shadow-[0_35px_80px_rgba(229,9,20,0.35)] motion-safe:hover:-translate-y-1 relative z-10 p-7 flex flex-col justify-between";

const projectCardMobileClass =
  "block w-full h-full rounded-[24px] overflow-hidden border border-white/15 bg-[#141414] p-6 flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.9)]";

// GSAP owns the wrappers' transforms on desktop, so the press lives on the link inside.
function PressableLink(props) {
  const reduce = useShouldReduceMotion();
  return (
    <motion.a
      initial={{ transform: 'scale(1)' }}
      whileTap={{ transform: `scale(${reduce ? 1 : scale.choice})` }}
      transition={spring.press}
      {...props}
    />
  );
}

function ProjectCardBody({ project }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-red-500 bg-red-600/10 px-2.5 py-1 rounded border border-red-600/20">
          {project.episode}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-red-400 font-bold">{project.meta}</span>
          <span className="text-[10px] font-mono border border-white/30 px-1 text-white/70">HD</span>
        </div>
      </div>
      <div className="space-y-2 my-auto">
        <div className="text-[11px] font-mono uppercase tracking-widest text-white/40">
          {project.category}
        </div>
        <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-red-500 transition-colors duration-300">
          {project.title}
        </h3>
        <p className="text-xs text-white/70 font-light leading-relaxed line-clamp-2">
          {project.description}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
        {project.tags.map((tag, tIdx) => (
          <span key={tIdx} className="text-[10px] font-mono text-white/70 bg-white/5 px-2 py-0.5 rounded group-hover:border-red-600/30 transition-colors">
            {tag}
          </span>
        ))}
      </div>
      <div className="absolute bottom-4 right-4 w-2 h-2 rounded-full bg-red-600 group-hover:shadow-[0_0_15px_#E50914] transition-shadow" />
    </>
  );
}

const Projects = () => {
  const containerRef = useRef(null);
  const folderBackRef = useRef(null);
  const folderFrontRef = useRef(null);
  const cardsRef = useRef([]);
  const mobileCarouselRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Set initial origins (Centered in viewport)
      gsap.set([folderBackRef.current, folderFrontRef.current], { 
        xPercent: -50, 
        yPercent: -50 
      });
      gsap.set(folderFrontRef.current, { transformOrigin: "bottom center" });
      
      const getGridPos = (index) => {
        const cols = 3;
        const count = projectsData.length;
        const rowIndex = Math.floor(index / cols);
        const colInRow = index % cols;
        const itemsInRow = Math.min(cols, count - rowIndex * cols);
        const col = colInRow + (cols - itemsInRow) / 2;
        const rows = Math.ceil(count / cols);
        const row = rowIndex - (rows - 1) / 2 + 1;
        return { row, col };
      };

      cardsRef.current.forEach((card) => {
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          rotation: gsap.utils.random(-6, 6),
          scale: 0.85,
          x: 0,
          y: 0,
        });
      });

      let mm = gsap.matchMedia();

      mm.add({
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)"
      }, (context) => {
        let { isDesktop, isMobile } = context.conditions;

        if (isDesktop) {
          let floatTween;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 50%", 
              end: "bottom 50%",
              toggleActions: "play reverse play reverse",
              onEnter: () => { if (floatTween) floatTween.kill(); },
              onEnterBack: () => { if (floatTween) floatTween.kill(); },
              onLeave: () => { if (floatTween) floatTween.kill(); },
              onLeaveBack: () => { if (floatTween) floatTween.kill(); }
            },
            onComplete: () => {
              floatTween = gsap.to(cardsRef.current, {
                y: "+=12",
                rotation: "+=1",
                duration: 3.5,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
                stagger: { amount: 1.5, from: "random" }
              });
            }
          });

          // 1. Folder opens with smooth rotation
          tl.to(folderFrontRef.current, {
            rotationX: -130,
            duration: 1.2,
            ease: "power3.inOut"
          });

          // 2. Cards rise up collectively
          tl.to(cardsRef.current, {
            y: -140,
            scale: 0.9,
            zIndex: 70,
            duration: 0.6,
            stagger: 0.04,
            ease: "back.out(1.2)"
          }, "-=0.6");

          // 3. Cards magically spread out into an ultra-clean blockbuster grid layout
          tl.to(cardsRef.current, {
            x: (i) => {
              const w = Math.max(...cardsRef.current.map(c => c?.offsetWidth || 0)) || 360;
              const gap = 40;
              const { col } = getGridPos(i);
              return (col - 1) * (w + gap);
            },
            y: (i) => {
              const h = Math.max(...cardsRef.current.map(c => c?.offsetHeight || 0)) || 240;
              const gap = 40;
              const { row } = getGridPos(i);
              return (row - 1) * (h + gap);
            },
            rotation: () => gsap.utils.random(-3, 3),
            scale: 1,
            duration: 1.4,
            stagger: { amount: 0.4, from: "center" },
            ease: "expo.out"
          }, "-=0.2");
        }

        if (isMobile) {
          if (mobileCarouselRef.current) {
            mobileCarouselRef.current.style.overflowX = 'auto';
            mobileCarouselRef.current.style.pointerEvents = 'auto';
          }
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <ReducedMotionConfig>
    <section id="projects" ref={containerRef} className="bg-[#0b0b0b] min-h-0 md:min-h-[240vh] relative font-sans overflow-x-clip text-white w-full flex flex-col items-center justify-center py-16 md:py-40 select-none">
      
      {/* Background Netflix Cinematic Title Watermark */}
      <div className="absolute top-10 left-0 w-full flex items-start justify-center pointer-events-none z-0">
        <h1 className="text-[14vw] sm:text-[17vw] md:text-[20vw] font-black text-white/[0.03] tracking-tighter leading-none whitespace-nowrap uppercase">
          ORIGINALS
        </h1>
      </div>

      {/* Ambient Crimson Glow behind folder */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] bg-red-600/15 rounded-full blur-[160px] pointer-events-none z-0" />

      {/* Main Perspective Container */}
      <div className="mt-12 relative w-full max-w-7xl h-full hidden md:flex items-center justify-center perspective-[2000px] z-10">
        
        {/* Origin Container */}
        <div className="relative w-0 h-0 transform-style-3d">
          
          {/* Folder Back */}
          <div 
            ref={folderBackRef}
            className="absolute w-[85vw] md:w-[32vw] max-w-[380px] aspect-video bg-[#141414] rounded-[24px] border border-red-600/40 shadow-[0_20px_50px_rgba(229,9,20,0.25)] flex items-center justify-center"
            style={{ zIndex: 5 }}
          >
            <div className="absolute -top-6 left-6 w-32 h-8 bg-[#1f1f1f] rounded-t-xl border-t border-red-600/30" />
            <div className="relative z-10 text-red-600 font-mono font-black text-2xl tracking-widest uppercase opacity-60">
              ARCHIVE_SLOTS
            </div>
          </div>

          {/* Desktop Project Cards */}
          {projectsData.map((project, i) => (
            <div 
              key={i}
              ref={el => cardsRef.current[i] = el}
              className="hidden md:block absolute w-[80vw] md:w-[33vw] max-w-[380px] aspect-[16/10] will-change-transform"
              style={{ zIndex: 10 + i }}
            >
              {project.repoUrl ? (
                <PressableLink
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} on GitHub`}
                  className={`${projectCardShellClass} cursor-pointer`}
                >
                  <ProjectCardBody project={project} />
                </PressableLink>
              ) : (
                <div
                  className={projectCardShellClass}
                  aria-label={`${project.title} (no public repository)`}
                >
                  <ProjectCardBody project={project} />
                </div>
              )}
            </div>
          ))}

          {/* Folder Front Flap */}
          <div 
            ref={folderFrontRef}
            className="absolute w-[85vw] md:w-[32vw] max-w-[380px] aspect-video pointer-events-none will-change-transform"
            style={{ zIndex: 60 }}
          >
            <div className="absolute bottom-0 w-full h-[85%] bg-[#1c1c1c] rounded-b-[24px] rounded-t-md shadow-[0_-5px_20px_rgba(0,0,0,0.8)] flex flex-col justify-end p-6 border-t border-red-600/40">
              <div className="w-20 h-1.5 bg-white/20 rounded-full mx-auto mb-2" />
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Swipeable Carousel */}
      <div 
        ref={mobileCarouselRef}
        className="md:hidden relative w-full h-auto py-6 flex items-stretch gap-4 px-4 z-10 snap-x snap-mandatory overflow-x-auto pointer-events-auto hide-scrollbar"
      >
        <style>{`
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
        {projectsData.map((project, i) => (
          <motion.div
            key={`mob-${i}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ y: spring.entrance, opacity: transition.reveal }}
            className="shrink-0 w-[calc(100vw-3.5rem)] max-w-[340px] min-h-[220px] snap-center will-change-transform relative z-10"
          >
            {project.repoUrl ? (
              <PressableLink
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} on GitHub`}
                className={projectCardMobileClass}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-red-500 bg-red-600/10 px-2 py-0.5 rounded">
                    {project.episode}
                  </span>
                  <span className="text-xs font-mono text-red-400 font-bold">{project.meta}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white">{project.title}</h3>
                  <p className="text-xs text-white/70 font-light break-words">{project.description}</p>
                </div>
                <div className="flex flex-wrap gap-1 pt-2 border-t border-white/10">
                  {project.tags.slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="text-[10px] font-mono text-white/60 bg-white/5 px-2 py-0.5 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </PressableLink>
            ) : (
              <div
                className={projectCardMobileClass}
                aria-label={`${project.title} (no public repository)`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-red-500 bg-red-600/10 px-2 py-0.5 rounded">
                    {project.episode}
                  </span>
                  <span className="text-xs font-mono text-red-400 font-bold">{project.meta}</span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white">{project.title}</h3>
                  <p className="text-xs text-white/70 font-light break-words">{project.description}</p>
                </div>
                <div className="flex flex-wrap gap-1 pt-2 border-t border-white/10">
                  {project.tags.slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="text-[10px] font-mono text-white/60 bg-white/5 px-2 py-0.5 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

    </section>
    </ReducedMotionConfig>
  );
};

export default Projects;