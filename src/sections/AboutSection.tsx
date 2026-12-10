import { Check, Copy, Github, Linkedin, Mail } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BinaryScramble } from '@/components/about/BinaryScramble';
import { PhosphorCarousel } from '@/components/about/PhosphorCarousel';
import { RetroComputer3D } from '@/components/about/RetroComputer3D';
import { profileConfig } from '@/config/profile';
import '@/styles/phosphor-about.css';

const HERO_LOOP_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052837_d9e45929-36e7-4080-b7ae-1d6e0b3612fc.mp4';
const HERO_POSTER_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052643_7d69d62b-d00e-4d3d-b505-11c8a6880ff8.png'
  ) +
  '&w=1920&q=85';
const DIVE_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052900_326755b7-0208-470f-a280-cf6feb400b92.mp4';
const RETURN_VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/84e0f229-61cf-4457-a722-5f6e53f55f9d.mp4';
const CRT_STILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_052834_0c2266d6-ecd0-4214-9c0f-962ee0a75f91.png'
  ) +
  '&w=1920&q=85';

const CRT_BOOT_LINES = [
  '> booting vipul_adlak.profile...',
  '> loading bangalore_studio...',
  '> ready.',
];

interface OfferPanelData {
  num: string;
  word: string;
  copy: string;
  tags: string[];
}

const ABOUT_PANELS: OfferPanelData[] = [
  {
    num: '01',
    word: 'CSE',
    copy: 'B.Tech Computer Science graduate (2026) from IPS Academy, Indore — now based in Bangalore, India.',
    tags: ['B.Tech CSE 2026', 'Bangalore, India', 'IPS Academy'],
  },
  {
    num: '02',
    word: 'STACK',
    copy: 'Building modular React.js interfaces, Node.js & Express REST APIs, MySQL/MongoDB schemas, and Python automation.',
    tags: ['React.js', 'Node.js', 'Express.js', 'Python', 'MySQL'],
  },
  {
    num: '03',
    word: 'SHIP',
    copy: 'Two engineering internships at Impetus Technologies & KodNest — shipping frontend modules, DB integrations, and Git code reviews.',
    tags: ['Impetus Tech', 'KodNest Tech', 'Real Systems'],
  },
  {
    num: '04',
    word: 'MIND',
    copy: 'Build to understand. Write code for the next reader. Design with intention. Solve the actual problem.',
    tags: ['Clean Architecture', 'Readable Code', 'Intentional UI'],
  },
];

type HeroPhase = 'loading' | 'idle' | 'diving' | 'inside' | 'returning';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function ArrowRightSvg() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className="ph-arrow"
      aria-hidden="true"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

function ArrowDownSvg() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      className="ph-arrow"
      aria-hidden="true"
    >
      <path d="M8 2v11M4 9l4 4 4-4" />
    </svg>
  );
}

function PixelScreenFaceSvg() {
  return (
    <svg viewBox="0 0 8 8" className="ph-pixel-face" aria-hidden="true">
      <rect x="0.5" y="0.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1" />
      <rect x="2" y="2.2" width="1.1" height="1.1" fill="currentColor" />
      <rect x="4.9" y="2.2" width="1.1" height="1.1" fill="currentColor" />
      <rect x="2" y="5" width="4" height="0.9" fill="currentColor" />
    </svg>
  );
}

export function AboutSection() {
  // Boot Loader state
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderSegs, setLoaderSegs] = useState(0);
  const [loaderSub, setLoaderSub] = useState('BOOTING ...');
  const [loaderShrinking, setLoaderShrinking] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);

  // Hero / CRT Dive state
  const [heroPhase, setHeroPhase] = useState<HeroPhase>('loading');
  const [heroDecoded, setHeroDecoded] = useState(false);
  const [statementDecoded, setStatementDecoded] = useState(false);
  const [bootText, setBootText] = useState('');
  const [diveWrapActive, setDiveWrapActive] = useState(false);
  const [diveShadeOpaque, setDiveShadeOpaque] = useState(true);
  const [useReturnVid, setUseReturnVid] = useState(false);
  const [headlineOut, setHeadlineOut] = useState(false);
  const [headlineReturning, setHeadlineReturning] = useState(false);
  const [bootVisible, setBootVisible] = useState(true);
  const [activePanelIdx, setActivePanelIdx] = useState(-1);
  const [creditsDecoded, setCreditsDecoded] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [cursorBubbleText, setCursorBubbleText] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const loopVidRef = useRef<HTMLVideoElement>(null);
  const diveVidRef = useRef<HTMLVideoElement>(null);
  const returnVidRef = useRef<HTMLVideoElement>(null);
  const bootBoxRef = useRef<HTMLDivElement>(null);
  const howWrapRef = useRef<HTMLDivElement>(null);
  const creditsRef = useRef<HTMLElement>(null);
  const statementWrapRef = useRef<HTMLDivElement>(null);
  const scene3dSlotRef = useRef<HTMLDivElement>(null);
  const panel1Ref = useRef<HTMLDivElement>(null);
  const mobileTrackWrapRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const cursorBubbleRef = useRef<HTMLDivElement>(null);

  const heroPhaseRef = useRef<HeroPhase>('loading');
  const bootGenRef = useRef(0);
  const insideSinceRef = useRef(0);
  const autoDiveTimerRef = useRef<number | null>(null);
  const diveTimersRef = useRef<number[]>([]);
  const progress3DRef = useRef(0);
  const scrollDirRef = useRef<1 | -1>(1);
  const cursorSpeedRef = useRef(0.15);

  const setPhase = useCallback((next: HeroPhase) => {
    heroPhaseRef.current = next;
    setHeroPhase(next);
  }, []);

  const clearDiveTimers = useCallback(() => {
    if (autoDiveTimerRef.current !== null) {
      window.clearTimeout(autoDiveTimerRef.current);
      autoDiveTimerRef.current = null;
    }
    diveTimersRef.current.forEach((id) => window.clearTimeout(id));
    diveTimersRef.current = [];
  }, []);

  // Typewriter loop pinned onto the CRT glass in the workshop video
  const startCrtBootTyping = useCallback(() => {
    const gen = ++bootGenRef.current;
    setBootText('');
    setBootVisible(true);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setBootText(CRT_BOOT_LINES.join('\n'));
      return;
    }

    let lineIdx = 0;
    let charIdx = 0;
    let acc = '';

    const step = () => {
      if (bootGenRef.current !== gen) return;
      if (lineIdx >= CRT_BOOT_LINES.length) return;

      const line = CRT_BOOT_LINES[lineIdx];
      if (charIdx < line.length) {
        acc += line[charIdx];
        charIdx += 1;
        setBootText(acc);
        const tid = window.setTimeout(step, 34);
        diveTimersRef.current.push(tid);
      } else {
        lineIdx += 1;
        charIdx = 0;
        if (lineIdx < CRT_BOOT_LINES.length) {
          acc += '\n';
          setBootText(acc);
          const tid = window.setTimeout(step, 260);
          diveTimersRef.current.push(tid);
        }
      }
    };

    const tid = window.setTimeout(step, 220);
    diveTimersRef.current.push(tid);
  }, []);

  // Finish Dive -> unlock scrolling inside CRT phosphor stage
  const finishDive = useCallback(() => {
    clearDiveTimers();
    setStatementDecoded(true);
    setPhase('inside');
    insideSinceRef.current = performance.now();
    setCursorBubbleText(null);
    loopVidRef.current?.pause();
  }, [clearDiveTimers, setPhase]);

  // Trigger CRT Dive Transition
  const triggerDive = useCallback(() => {
    if (heroPhaseRef.current !== 'idle') return;
    clearDiveTimers();
    setPhase('diving');
    setCursorBubbleText(null);

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      setHeadlineOut(true);
      setBootVisible(false);
      const tid = window.setTimeout(finishDive, 450);
      diveTimersRef.current.push(tid);
      return;
    }

    setUseReturnVid(false);
    setHeadlineReturning(false);
    setHeadlineOut(true);
    setBootVisible(false);
    setDiveShadeOpaque(true);
    setDiveWrapActive(true);

    const dv = diveVidRef.current;
    let videoDurMs = 6160;
    if (dv) {
      dv.currentTime = 0;
      if (Number.isFinite(dv.duration) && dv.duration > 1) {
        videoDurMs = dv.duration * 1000;
      }
      dv.play().catch(() => {
        // If autoplay blocked, fade cleanly to CRT stage
      });
    }

    // Dissolve hero vignette as camera dives into CRT glass
    diveTimersRef.current.push(
      window.setTimeout(() => setDiveShadeOpaque(false), 320),
      window.setTimeout(() => loopVidRef.current?.pause(), 950),
      window.setTimeout(() => {
        setStatementDecoded(true);
      }, Math.max(1800, videoDurMs - 1100)),
      window.setTimeout(() => {
        finishDive();
      }, Math.max(2400, videoDurMs - 400))
    );
  }, [clearDiveTimers, finishDive, setPhase]);

  // Skip Intro immediately -> straight to CRT About Statement
  const handleSkipIntro = useCallback(() => {
    if (heroPhaseRef.current === 'inside') return;
    clearDiveTimers();
    setHeadlineOut(true);
    setBootVisible(false);
    setDiveWrapActive(false);
    setStatementDecoded(true);
    setPhase('inside');
    insideSinceRef.current = performance.now();
    setCursorBubbleText(null);
    loopVidRef.current?.pause();
    diveVidRef.current?.pause();
  }, [clearDiveTimers, setPhase]);

  // Reversible Return Zoom-Out back to Workshop Hero
  const triggerReturnToWorkbench = useCallback(() => {
    if (heroPhaseRef.current !== 'inside') return;
    clearDiveTimers();

    const mainEl = document.getElementById('main-content');
    if (mainEl) mainEl.scrollTop = 0;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      setDiveWrapActive(false);
      setHeadlineOut(false);
      setBootVisible(true);
      setPhase('idle');
      startCrtBootTyping();
      return;
    }

    setPhase('returning');
    setUseReturnVid(true);
    setDiveWrapActive(true);
    setDiveShadeOpaque(false);
    setHeadlineReturning(false);
    setHeadlineOut(true);
    setBootVisible(false);

    const lv = loopVidRef.current;
    if (lv) {
      lv.pause();
      lv.currentTime = 0;
    }

    const rv = returnVidRef.current;
    let rdMs = 3680;
    if (rv) {
      rv.currentTime = 1.0;
      rv.playbackRate = 1.4;
      if (Number.isFinite(rv.duration) && rv.duration > 1.5) {
        rdMs = ((rv.duration - 1.0) / 1.4) * 1000;
      }
      rv.play().catch(() => {
        // Fallback if blocked
      });
    }

    diveTimersRef.current.push(
      window.setTimeout(() => setDiveShadeOpaque(true), Math.max(400, rdMs - 1700)),
      window.setTimeout(() => {
        lv?.play().catch(() => {});
        setHeadlineReturning(true);
        setHeadlineOut(false);
        startCrtBootTyping();
      }, Math.max(800, rdMs - 550)),
      window.setTimeout(() => {
        setDiveWrapActive(false);
        setPhase('idle');
      }, Math.max(1000, rdMs - 380))
    );
  }, [clearDiveTimers, setPhase, startCrtBootTyping]);

  // 1. Snappy 25-segment Boot Loader Timeline on mount
  useEffect(() => {
    const mainEl = document.getElementById('main-content');
    if (mainEl) mainEl.scrollTop = 0;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      setLoaderPct(100);
      setLoaderSegs(25);
      setLoaderDone(true);
      setHeroDecoded(true);
      setPhase('idle');
      startCrtBootTyping();
      return;
    }

    const start = performance.now();
    let rafId = 0;
    const durMs = 1450;

    const tickLoader = (now: number) => {
      const elapsed = now - start;
      const p = clamp01(elapsed / durMs);
      setLoaderPct(Math.round(p * 100));
      setLoaderSegs(Math.min(25, Math.floor(p * 26)));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tickLoader);
      }
    };
    rafId = window.requestAnimationFrame(tickLoader);

    const t1 = window.setTimeout(() => setLoaderSub('BOOTING CREATIVE STUDIO ...'), 720);
    const t2 = window.setTimeout(() => setLoaderShrinking(true), 1480);
    const t3 = window.setTimeout(() => {
      setLoaderDone(true);
      setHeroDecoded(true);
      setPhase('idle');
      startCrtBootTyping();
      autoDiveTimerRef.current = window.setTimeout(() => {
        if (heroPhaseRef.current === 'idle') triggerDive();
      }, 4500);
    }, 1820);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      clearDiveTimers();
    };
  }, [clearDiveTimers, setPhase, startCrtBootTyping, triggerDive]);

  // 2. Pin CRT boot text onto the 1920x1080 video's inner CRT monitor screen
  useEffect(() => {
    const positionBootBox = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (rootRef.current) {
        rootRef.current.style.setProperty('--ph-vh', `${(vh * 0.01).toFixed(3)}px`);
      }
      const box = bootBoxRef.current;
      if (!box) return;
      const s = Math.max(vw / 1920, vh / 1080);
      const ox = (vw - 1920 * s) / 2;
      const oy = (vh - 1080 * s) / 2;
      box.style.left = `${(ox + (790 + 30) * s).toFixed(1)}px`;
      box.style.top = `${(oy + (368 + 40) * s).toFixed(1)}px`;
      box.style.fontSize = `${Math.max(7, 19 * s).toFixed(1)}px`;
    };
    positionBootBox();
    window.addEventListener('resize', positionBootBox, { passive: true });
    return () => window.removeEventListener('resize', positionBootBox);
  }, []);

  // 3. Wheel & Keyboard controls for Dive / Fast-Forward / Reverse Zoom-Out
  useEffect(() => {
    const mainEl = document.getElementById('main-content');

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement | null)?.closest('dialog')) return;
      const phase = heroPhaseRef.current;
      if (phase === 'loading' || phase === 'returning') {
        e.preventDefault();
        return;
      }
      if (phase === 'idle') {
        if (e.deltaY > 4) {
          e.preventDefault();
          triggerDive();
        }
        return;
      }
      if (phase === 'diving') {
        e.preventDefault();
        const dv = diveVidRef.current;
        if (dv && dv.currentTime > 2.6) {
          finishDive();
        }
        return;
      }
      if (phase === 'inside') {
        const scrollTop = mainEl ? mainEl.scrollTop : window.scrollY;
        if (
          scrollTop <= 2 &&
          e.deltaY < -14 &&
          performance.now() - insideSinceRef.current > 850
        ) {
          e.preventDefault();
          triggerReturnToWorkbench();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const phase = heroPhaseRef.current;
      if (phase === 'idle' && (e.key === 'Enter' || e.key === ' ')) {
        const target = e.target as HTMLElement | null;
        if (target?.tagName === 'BUTTON' || target?.tagName === 'A') return;
        e.preventDefault();
        triggerDive();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finishDive, triggerDive, triggerReturnToWorkbench]);

  // 4. Scroll-driven Stage Animation (Statement blur, 3D PC entry, 4 Panels & Mobile Track)
  useEffect(() => {
    const mainEl = document.getElementById('main-content');
    let lastScrollTop = mainEl ? mainEl.scrollTop : 0;
    let mobileTrackCur = 0;
    let mobileTrackTarget = 0;
    let rafId = 0;
    let lastTs = performance.now();

    const updateFromScroll = () => {
      const scrollTop = mainEl ? mainEl.scrollTop : window.scrollY;
      if (scrollTop > lastScrollTop + 1) scrollDirRef.current = 1;
      else if (scrollTop < lastScrollTop - 1) scrollDirRef.current = -1;
      lastScrollTop = scrollTop;

      const howEl = howWrapRef.current;
      const vh = window.innerHeight || 900;
      const isMobile = window.innerWidth <= 990;

      if (howEl) {
        const howRect = howEl.getBoundingClientRect();
        // Entry progress 0->1 as howWrap approaches from bottom (vh) to top (0)
        const entryP = clamp01(1 - howRect.top / vh);
        // P = -(howTop / vh) -> 0 at panel 01 arrival, 1..4 across panels
        const P = -howRect.top / vh;
        progress3DRef.current = Math.max(0, P);

        // Statement fades, blurs, scales down
        if (statementWrapRef.current) {
          const stP = clamp01(entryP / 0.75);
          statementWrapRef.current.style.opacity = `${(1 - stP).toFixed(3)}`;
          statementWrapRef.current.style.transform = `scale(${(1 - stP * 0.2).toFixed(4)})`;
          statementWrapRef.current.style.filter = stP > 0.01 ? `blur(${(stP * 10).toFixed(1)}px)` : 'none';
        }

        // 3D Computer slides in from left (-100% -> 0%)
        if (scene3dSlotRef.current) {
          const xPct = (1 - smoothstep(entryP)) * -100;
          scene3dSlotRef.current.style.transform = `translate3d(${xPct.toFixed(2)}%, 0, 0)`;
        }

        if (!isMobile) {
          // Desktop: Panel 01 slides in from right (+110% -> 0%)
          if (panel1Ref.current) {
            const px = (1 - smoothstep(entryP)) * 110;
            panel1Ref.current.style.transform = `translate3d(${px.toFixed(2)}%, 0, 0)`;
          }
          const activeIdx = P < -0.15 ? -1 : Math.min(3, Math.max(0, Math.floor(P + 0.35)));
          setActivePanelIdx((prev) => (prev === activeIdx ? prev : activeIdx));
        } else {
          // Mobile: bottom black track rises yPercent 100% -> 0%, then slides horizontally 0..3
          if (mobileTrackWrapRef.current) {
            const ty = (1 - smoothstep(entryP)) * 100;
            mobileTrackWrapRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
          }
          const clampedP = Math.max(0, P - 0.85);
          const seg = Math.floor(clampedP);
          const f = clampedP - seg;
          const stepped = seg + smoothstep((f - 0.18) / 0.64);
          mobileTrackTarget = Math.min(3, Math.max(0, stepped));
          const activeIdx = P < -0.1 ? -1 : Math.min(3, Math.max(0, Math.round(mobileTrackTarget)));
          setActivePanelIdx((prev) => (prev === activeIdx ? prev : activeIdx));
        }
      }

      if (creditsRef.current) {
        const cr = creditsRef.current.getBoundingClientRect();
        if (cr.top < vh * 0.85) {
          setCreditsDecoded(true);
        }
      }
    };

    const tickMobileTrack = (now: number) => {
      rafId = window.requestAnimationFrame(tickMobileTrack);
      const dtMs = Math.min(50, Math.max(1, now - lastTs));
      lastTs = now;
      if (window.innerWidth <= 990 && mobileTrackRef.current) {
        const k = 1 - Math.pow(0.88, dtMs / 16.7);
        mobileTrackCur += (mobileTrackTarget - mobileTrackCur) * k;
        mobileTrackRef.current.style.transform = `translate3d(${(-mobileTrackCur * 25).toFixed(3)}%, 0, 0)`;
      }
    };

    updateFromScroll();
    rafId = window.requestAnimationFrame(tickMobileTrack);

    if (mainEl) mainEl.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (mainEl) mainEl.removeEventListener('scroll', updateFromScroll);
      window.removeEventListener('resize', updateFromScroll);
    };
  }, []);

  // 5. Smooth Cursor Bubble ("CLICK TO ENTER" / "DRAG")
  useEffect(() => {
    const bubble = cursorBubbleRef.current;
    if (!bubble) return;
    let mx = -999;
    let my = -999;
    let bx = -999;
    let by = -999;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX + 18;
      my = e.clientY + 18;
      if (bx < -500) {
        bx = mx;
        by = my;
      }
    };

    const loop = () => {
      rafId = window.requestAnimationFrame(loop);
      const spd = cursorSpeedRef.current;
      bx += (mx - bx) * spd;
      by += (my - by) * spd;
      bubble.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const scrollToNextPanel = (panelIdx: number) => {
    const mainEl = document.getElementById('main-content');
    const howEl = howWrapRef.current;
    const creditsEl = creditsRef.current;
    if (!mainEl || !howEl) return;

    const vh = window.innerHeight || 900;
    if (panelIdx >= 3 && creditsEl) {
      const top = mainEl.scrollTop + creditsEl.getBoundingClientRect().top;
      mainEl.scrollTo({ top, behavior: 'smooth' });
      return;
    }

    const howTop = mainEl.scrollTop + howEl.getBoundingClientRect().top;
    // Step 0 is 185vh, steps 1..3 are 100vh each
    const offsetVh = panelIdx === 0 ? 1.85 : 1.85 + panelIdx;
    mainEl.scrollTo({ top: howTop + offsetVh * vh, behavior: 'smooth' });
  };

  const snapshotJson = useMemo(
    () =>
      JSON.stringify(
        {
          name: profileConfig.name,
          role: 'B.Tech Computer Science Graduate',
          location: profileConfig.location,
          education: profileConfig.degree,
          graduation: profileConfig.graduationYear,
          interests: [
            'Full-Stack Web Apps',
            'REST APIs & Databases',
            'Generative AI Applications',
            'UI/UX & Interactive Systems',
          ],
        },
        null,
        2
      ),
    []
  );

  const handleCopySnapshot = async () => {
    try {
      await navigator.clipboard.writeText(snapshotJson);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const githubUrl = profileConfig.socials.find((s) => s.kind === 'github')?.href;
  const linkedinUrl = profileConfig.socials.find((s) => s.kind === 'linkedin')?.href;

  return (
    <div id="about" ref={rootRef} className="ph" tabIndex={-1} aria-label="About Vipul Adlak">
      {/* ── Boot Loader ── */}
      <div
        className="ph-loader"
        data-shrinking={loaderShrinking}
        data-done={loaderDone}
        aria-hidden={loaderDone}
      >
        <div className="ph-loader-box">
          <div className="ph-loader-row">
            <span className="ph-loader-brand">VIPUL ADLAK</span>
            <span className="ph-loader-pct">{loaderPct}%</span>
          </div>
          <div className="ph-loader-bar" aria-hidden="true">
            {Array.from({ length: 25 }, (_, i) => (
              <span key={i} className="ph-loader-seg" data-on={i < loaderSegs} />
            ))}
          </div>
          <p className="ph-loader-sub">{loaderSub}</p>
        </div>
      </div>

      {/* ── Section 1: Workshop Hero + CRT Dive / Return Overlay ── */}
      <div
        className="ph-hero"
        data-hidden={heroPhase === 'inside'}
        data-diving={heroPhase === 'diving' || heroPhase === 'returning'}
      >
        <div className="ph-hero-loop">
          <video
            ref={loopVidRef}
            src={HERO_LOOP_VIDEO}
            poster={HERO_POSTER_URL}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            className="ph-hero-video"
          />
          <div className="ph-hero-shade" />
        </div>

        <div className="ph-grain" aria-hidden="true" />

        {/* Live CRT Boot Text pinned onto monitor glass */}
        <div
          ref={bootBoxRef}
          className="ph-crt-boot"
          style={{ opacity: bootVisible ? 1 : 0 }}
          aria-hidden="true"
        >
          {bootText.split('\n').map((line, idx, arr) => (
            <div key={idx}>
              {line.startsWith('>') ? (
                <>
                  <span className="ph-crt-prompt">&gt;</span>
                  {line.slice(1)}
                </>
              ) : (
                line
              )}
              {idx === arr.length - 1 && <span className="ph-crt-caret">_</span>}
            </div>
          ))}
        </div>

        {/* Dive & Return Video Wrapper */}
        <div className="ph-dive-wrap" data-active={diveWrapActive} aria-hidden="true">
          <video
            ref={diveVidRef}
            src={DIVE_VIDEO_URL}
            muted
            playsInline
            preload="auto"
            className="ph-hero-video"
            style={{ opacity: useReturnVid ? 0 : 1 }}
          />
          <video
            ref={returnVidRef}
            src={RETURN_VIDEO_URL}
            muted
            playsInline
            preload="auto"
            className="ph-hero-video"
            style={{ opacity: useReturnVid ? 1 : 0 }}
          />
          <div
            className="ph-hero-shade"
            style={{ opacity: diveShadeOpaque ? 1 : 0 }}
          />
        </div>

        {/* Click-to-enter Full-Screen Trigger */}
        {heroPhase === 'idle' && (
          <button
            type="button"
            onClick={triggerDive}
            onMouseEnter={() => {
              cursorSpeedRef.current = 0.15;
              setCursorBubbleText('CLICK TO ENTER');
            }}
            onMouseLeave={() => setCursorBubbleText(null)}
            aria-label="Enter CRT workspace"
            className="ph-click-layer"
          />
        )}

        {/* Giant Binary-Decoded Headline */}
        <h1 className="ph-h1">
          <span
            className="ph-h1-line ph-h1-line--1"
            data-out={headlineOut}
            data-returning={headlineReturning}
          >
            <BinaryScramble text="ABOUT" active={heroDecoded} staggerMs={65} />
          </span>
          <span
            className="ph-h1-line ph-h1-line--2"
            data-out={headlineOut}
            data-returning={headlineReturning}
          >
            <BinaryScramble text="VIPUL" active={heroDecoded} staggerMs={65} />
          </span>
        </h1>

        {/* Bottom-Right Corner Statement */}
        <div className="ph-corner">
          <div>
            <BinaryScramble
              text="B.TECH CSE GRADUATE IN BANGALORE"
              active={heroDecoded}
              staggerMs={12}
            />
          </div>
          <div>
            <BinaryScramble
              text="ENGINEERING FULL-STACK WEB APPS,"
              active={heroDecoded}
              staggerMs={12}
            />
          </div>
          <div>
            <BinaryScramble
              text="APIS & INTELLIGENT SOFTWARE."
              active={heroDecoded}
              staggerMs={12}
            />
          </div>
        </div>

        {/* Skip Intro Button & Full Hairline */}
        <button type="button" onClick={handleSkipIntro} className="ph-skip">
          <BinaryScramble text="SKIP INTRO" active={heroDecoded} staggerMs={28} hoverScramble />
          <ArrowRightSvg />
        </button>
        <div className="ph-hairline" aria-hidden="true" />
      </div>

      {/* ── Section 2: CRT Phosphor Stage + Sticky 3D Computer + 4 Panels ── */}
      <div className="ph-stage-wrap">
        <div className="ph-stage">
          <div
            className="ph-crt-bg"
            style={{ backgroundImage: `url(${CRT_STILL_URL})` }}
            aria-hidden="true"
          />
          <div className="ph-crt-flicker" aria-hidden="true" />

          {/* Reversible Return to Workbench button */}
          <button
            type="button"
            onClick={triggerReturnToWorkbench}
            className="ph-return-btn"
            style={{ opacity: heroPhase === 'inside' ? 1 : 0 }}
          >
            <span>↑ BACK TO WORKBENCH</span>
          </button>

          {/* Centered Decoded About Statement */}
          <div ref={statementWrapRef} className="ph-statement-wrap">
            <p className="ph-statement">
              <span className="ph-statement-accent">
                <BinaryScramble text="VIPUL" active={statementDecoded} staggerMs={16} revealDelayMs={150} />
              </span>{' '}
              <ArrowRightSvg />{' '}
              <BinaryScramble
                text="TURNS PRACTICAL"
                active={statementDecoded}
                staggerMs={16}
                revealDelayMs={150}
              />{' '}
              <PixelScreenFaceSvg />{' '}
              <BinaryScramble
                text="PROBLEMS"
                active={statementDecoded}
                staggerMs={16}
                revealDelayMs={150}
              />{' '}
              <ArrowRightSvg />{' '}
              <BinaryScramble
                text="INTO CLEAN, DEPENDABLE SOFTWARE."
                active={statementDecoded}
                staggerMs={15}
                revealDelayMs={150}
              />
            </p>
          </div>

          {/* Real 3D Retro 1980s Computer (Left 50% Desktop / Top 48% Mobile) */}
          <div
            ref={scene3dSlotRef}
            className="ph-3d-slot"
            style={{ transform: 'translate3d(-100%, 0, 0)' }}
          >
            <RetroComputer3D progressRef={progress3DRef} />
          </div>

          {/* Mobile Fixed Split Bottom Track (<= 990px) */}
          <div
            ref={mobileTrackWrapRef}
            className="ph-mobile-track-wrap"
            style={{ transform: 'translate3d(0, 100%, 0)' }}
          >
            <div ref={mobileTrackRef} className="ph-mobile-track">
              {ABOUT_PANELS.map((panel, idx) => (
                <div key={panel.num} className="ph-mobile-panel">
                  <div className="flex items-center justify-between gap-2">
                    <span className="ph-panel-eyebrow">/ PROFILE &amp; APPROACH</span>
                    <div className="ph-slashes" style={{ paddingLeft: 8 }}>
                      {[0, 1, 2, 3].map((sIdx) => (
                        <span key={sIdx} className="ph-slash" data-filled={sIdx <= idx} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="ph-panel-num">{panel.num}</span>
                    <h2 className="ph-panel-word">
                      <BinaryScramble
                        text={panel.word}
                        active={activePanelIdx >= idx}
                        staggerMs={70}
                      />
                    </h2>
                  </div>
                  <p className="ph-panel-copy">{panel.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll Runway overlapping the Sticky Stage */}
        <div className="ph-stage-scroll">
          <div className="ph-statement-spacer" />

          <div ref={howWrapRef} id="about-offer" className="ph-how">
            {ABOUT_PANELS.map((panel, idx) => (
              <div
                key={panel.num}
                className={idx === 0 ? 'ph-step ph-step--first' : 'ph-step'}
              >
                <div
                  ref={idx === 0 ? panel1Ref : undefined}
                  className="ph-panel"
                  style={idx === 0 ? { transform: 'translate3d(110%, 0, 0)' } : undefined}
                >
                  <p className="ph-panel-eyebrow">
                    <BinaryScramble
                      text="/ PROFILE & APPROACH"
                      active={activePanelIdx >= idx}
                      staggerMs={14}
                    />
                  </p>

                  <div className="ph-slash-row">
                    <div className="ph-slash-line" />
                    <div className="ph-slashes" aria-hidden="true">
                      {[0, 1, 2, 3].map((sIdx) => (
                        <span key={sIdx} className="ph-slash" data-filled={sIdx <= idx} />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToNextPanel(idx)}
                    className="ph-scroll-btn"
                  >
                    <span>{idx < 3 ? 'SCROLL DOWN' : 'EXPLORING'}</span>
                    <ArrowDownSvg />
                  </button>

                  <div className="ph-panel-rule" />

                  <div className="ph-panel-grid">
                    <span className="ph-panel-num">{panel.num}</span>
                    <div>
                      <h2 className="ph-panel-word">
                        <BinaryScramble
                          text={panel.word}
                          active={activePanelIdx >= idx}
                          staggerMs={85}
                        />
                      </h2>
                      <p className="ph-panel-copy">
                        <BinaryScramble
                          text={panel.copy}
                          active={activePanelIdx >= idx}
                          staggerMs={10}
                        />
                      </p>
                      <div className="ph-panel-tags">
                        {panel.tags.map((tag) => (
                          <span key={tag} className="ph-panel-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Section 3: Exploring Marquee, 3D Poster Carousel & Profile Snapshot ── */}
      <section ref={creditsRef} id="about-exploring" className="ph-credits">
        <h2 className="ph-credits-heading">
          <BinaryScramble text="CURRENTLY EXPLORING" active={creditsDecoded} staggerMs={45} />
        </h2>

        <PhosphorCarousel
          items={profileConfig.about.exploring}
          scrollDirRef={scrollDirRef}
        />

        {/* Retro Terminal Profile Snapshot JSON */}
        <div className="ph-snapshot-wrap">
          <div className="ph-snapshot-card">
            <div className="ph-snapshot-head">
              <span>VIPUL_ADLAK.JSON · PROFILE SNAPSHOT</span>
              <button
                type="button"
                onClick={handleCopySnapshot}
                className="ph-snapshot-copy-btn"
              >
                {copiedJson ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>COPY JSON</span>
                  </>
                )}
              </button>
            </div>
            <pre className="ph-snapshot-pre">{snapshotJson}</pre>
          </div>
        </div>
      </section>

      {/* Fixed Bottom Connect Pill */}
      <div className="ph-bottom-pill" aria-label="Social links">
        <span className="ph-bottom-pill-label">CONNECT WITH VIPUL:</span>
        {githubUrl && (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {linkedinUrl && (
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        <a href={`mailto:${profileConfig.email}`} aria-label="Email">
          <Mail className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      {/* Custom PHOSPHOR Cursor Bubble ("CLICK TO ENTER" / "DRAG") */}
      <div
        ref={cursorBubbleRef}
        className="ph-cursor-bubble"
        data-show={cursorBubbleText !== null}
        aria-hidden="true"
      >
        <span className="ph-cursor-dot" />
        <span>{cursorBubbleText ?? ''}</span>
      </div>
    </div>
  );
}
