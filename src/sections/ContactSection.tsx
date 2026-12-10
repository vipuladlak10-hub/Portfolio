import { Check, Copy, ExternalLink, FileText, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ResumeModal } from '@/components/ui/ResumeModal';
import { profileConfig } from '@/config/profile';
import '@/styles/valmonte-contact.css';

const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const HX = (u: string, w = 2048) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(u)}&w=${w}&q=85`;

const PLATE_URL = HX(`${CF}hf_20261204_135238_bb58a1dd-1051-4365-ae4b-06ea9ca14936.png`);
const CASE_PLATE_URL = HX(`${CF}hf_20261204_135240_1f9d983c-0958-4d77-9e58-ccba9c43b525.png`);
const CUT_URL = HX(`${CF}hf_20261204_135819_ffaccb5a-22fd-474d-a327-c2a3b0a3d4af.png`);
const BADGE_URL = HX(`${CF}hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png`, 1200);
const TRANS_VIDEO_URL = `${CF}hf_20261204_135646_2a84c1ba-0e29-4bf2-9c73-e9abf35860dc.mp4`;

interface ContactChannelSlide {
  id: string;
  ticketTitle: string;
  ticketRows: [string, string, string];
  descKey: string;
  descText: string;
  screenBadge: string;
  screenHeadline: string;
  screenValue: string;
  screenSub: string;
  primaryLabel: string;
  href: string;
  external: boolean;
  copyValue: string;
  gradient: string;
}

export function ContactSection() {
  const linkedinHref =
    profileConfig.socials.find((s) => s.kind === 'linkedin')?.href ??
    'https://linkedin.com/in/vipul-adlak-b82b2a255';
  const githubHref =
    profileConfig.socials.find((s) => s.kind === 'github')?.href ??
    'https://github.com/vipuladlak-rgb';

  const channels = useMemo<ContactChannelSlide[]>(
    () => [
      {
        id: 'email',
        ticketTitle: 'DIRECT EMAIL',
        ticketRows: [
          profileConfig.email.toUpperCase(),
          'BANGALORE, INDIA',
          'OPEN TO ROLES · 2026',
        ],
        descKey: '· direct email',
        descText:
          '— fastest channel for software engineering roles, full-stack opportunities, or technical conversations.',
        screenBadge: 'CHANNEL 01 · PRIMARY INBOX',
        screenHeadline: 'Send an Email Directly',
        screenValue: profileConfig.email,
        screenSub: 'Open to full-time software engineering, full-stack & backend roles in Bangalore or remote.',
        primaryLabel: 'SEND EMAIL',
        href: `mailto:${profileConfig.email}`,
        external: false,
        copyValue: profileConfig.email,
        gradient: 'radial-gradient(circle at 80% 20%, rgba(168, 34, 58, 0.55), transparent 55%), linear-gradient(140deg, #12060a 0%, #260a14 55%, #0e070c 100%)',
      },
      {
        id: 'linkedin',
        ticketTitle: 'LINKEDIN',
        ticketRows: [
          'VIPUL ADLAK',
          'KODNEST · IMPETUS',
          'B.TECH CSE · 2026',
        ],
        descKey: '· linkedin profile',
        descText:
          '— connect for recruiter outreach, engineering roles, internship history, and professional networking.',
        screenBadge: 'CHANNEL 02 · PROFESSIONAL NETWORK',
        screenHeadline: 'Connect on LinkedIn',
        screenValue: 'linkedin.com/in/vipul-adlak-b82b2a255',
        screenSub: 'B.Tech CSE (IPS Academy, 2026) · Internships at KodNest Technologies & Impetus Technologies.',
        primaryLabel: 'OPEN LINKEDIN',
        href: linkedinHref,
        external: true,
        copyValue: linkedinHref,
        gradient: 'radial-gradient(circle at 80% 20%, rgba(56, 114, 198, 0.45), transparent 55%), linear-gradient(140deg, #090c14 0%, #141c2e 55%, #0c0910 100%)',
      },
      {
        id: 'github',
        ticketTitle: 'GITHUB CODE',
        ticketRows: [
          '@VIPULADLAK-RGB',
          'REACT · NODE · PYTHON',
          'REPOSITORIES · 2026',
        ],
        descKey: '· github repos',
        descText:
          '— browse full-stack web apps, REST APIs, React interfaces, and Python automation utilities.',
        screenBadge: 'CHANNEL 03 · SOURCE CODE',
        screenHeadline: 'Explore GitHub Repositories',
        screenValue: 'github.com/vipuladlak-rgb',
        screenSub: 'Inspect production repositories, clean TypeScript components, and backend tooling.',
        primaryLabel: 'VIEW GITHUB',
        href: githubHref,
        external: true,
        copyValue: githubHref,
        gradient: 'radial-gradient(circle at 80% 20%, rgba(196, 134, 82, 0.42), transparent 55%), linear-gradient(140deg, #0f0b09 0%, #221712 55%, #0c090a 100%)',
      },
    ],
    [githubHref, linkedinHref]
  );

  const [mode, setMode] = useState<'hero' | 'case'>('hero');
  const [busy, setBusy] = useState(false);
  const [caseIdx, setCaseIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const cutRef = useRef<HTMLImageElement>(null);
  const casePlateRef = useRef<HTMLImageElement>(null);
  const transRef = useRef<HTMLVideoElement>(null);
  const wmRef = useRef<SVGSVGElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const descKRef = useRef<HTMLDivElement>(null);
  const descPRef = useRef<HTMLParagraphElement>(null);
  const descNumRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null, null]);

  const stateRef = useRef({
    mode: 'hero' as 'hero' | 'case',
    busy: false,
    caseIdx: 0,
    transReady: false,
    entered: false,
    wheelLockUntil: 0,
    swayAnim: null as Animation | null,
    blobUrl: null as string | null,
  });

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleCopy = useCallback(async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard blocked silently
    }
  }, []);

  // Exact §7 Frame Fitting & Hero Alignment
  const place = useCallback((targetMode: 'hero' | 'case') => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!frame || !stage || !root) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const mobile = W <= 820;

    frame.classList.toggle('d-fade', !mobile);
    frame.classList.toggle('m-fade', mobile);
    frame.classList.toggle('m-case', targetMode === 'case');
    stage.classList.toggle('m-case', targetMode === 'case');

    let s = 1;
    let x = 0;
    let y = 0;

    if (!mobile) {
      const cover = Math.max(W / 1440, H / 810);
      const u = Math.min(W / 1440, H / 900);
      if (targetMode === 'hero') {
        s = cover;
        x = (W - 1440 * s) / 2;
        y = 0;
      } else {
        const top = Math.max(110, 122 * u);
        const fit = (H - top - 28 * u) / (762 - 79);
        if (fit >= cover) {
          s = cover;
          y = Math.min(0, Math.max(H - 810 * s, top - 79 * s));
        } else {
          s = fit;
          y = top - 79 * fit;
        }
        x = (W - 1440 * s) / 2;
      }

      // fitHero keeps wordmark, script & lanyard inside visible frame bounds
      if (targetMode === 'hero') {
        const vl = Math.max(0, -x / s);
        const vr = Math.min(1440, (W - x) / s);
        const vb = Math.min(810, (H - y) / s);
        const pad = 18 / s;

        if (wmRef.current) {
          wmRef.current.style.left = `${vl + 0.6 * pad}px`;
          wmRef.current.style.width = `${vr - vl - 1.2 * pad}px`;
        }
        if (badgeRef.current) {
          badgeRef.current.style.left = `${Math.min(986, vr - pad - 417)}px`;
          badgeRef.current.style.top = `${Math.min(-135, vb - 56 / s - 935)}px`;
        }
        if (scriptRef.current) {
          scriptRef.current.style.left = `${vl + pad + 70}px`;
        }
      }
    } else {
      const ticketH = ticketRef.current?.offsetHeight || 150;
      root.style.setProperty('--th', `${ticketH}px`);

      if (targetMode === 'hero') {
        s = Math.min(W / 650, (0.62 * H) / 810);
        x = W / 2 - 805 * s;
        y = H - 790 * s;
      } else {
        const navH = 0.022 * H + 48 + 22;
        const uiBottom = 128 + ticketH + 92;
        s = Math.min((W - 28) / 905, Math.max(0.22, (H - navH - uiBottom) / (762 - 95)));
        x = W / 2 - 720 * s;
        y = H - navH - 762 * s;
      }
    }

    frame.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
  }, []);

  const startBadgeSway = useCallback(() => {
    if (isReducedMotion() || !badgeRef.current) return;
    stateRef.current.swayAnim?.cancel();
    stateRef.current.swayAnim = badgeRef.current.animate(
      [{ transform: 'rotate(-1.1deg)' }, { transform: 'rotate(1.1deg)' }],
      {
        duration: 3200,
        iterations: Infinity,
        direction: 'alternate',
        easing: 'ease-in-out',
      }
    );
  }, []);

  const handleBadgeHover = () => {
    if (stateRef.current.mode !== 'hero' || isReducedMotion() || !badgeRef.current) return;
    badgeRef.current.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-6deg)' },
        { transform: 'rotate(4deg)' },
        { transform: 'rotate(-2deg)' },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 1400, easing: 'ease-out', composite: 'add' }
    );
  };

  // Animate Case Ticket + Description IN
  const caseIn = useCallback((first: boolean) => {
    const RM = isReducedMotion();
    const d = (ms: number) => (RM ? 0 : ms);

    if (ticketRef.current) {
      ticketRef.current.animate(
        [
          { opacity: 0, transform: 'translateY(-60px) rotate(-6deg)' },
          { opacity: 1, transform: 'translateY(6px) rotate(1.2deg)', offset: 0.7 },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: d(800),
          delay: first ? d(150) : 0,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both',
        }
      );
    }

    const descEls = [descKRef.current, descPRef.current, descNumRef.current];
    descEls.forEach((el, k) => {
      if (!el) return;
      el.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: d(600),
          delay: (first ? d(250) : d(80)) + k * d(70),
          easing: 'cubic-bezier(.2,.8,.2,1)',
          fill: 'both',
        }
      );
    });
  }, []);

  // Animate Case Ticket + Description OUT
  const caseOut = useCallback(() => {
    const RM = isReducedMotion();
    const d = (ms: number) => (RM ? 0 : ms);

    if (ticketRef.current) {
      ticketRef.current.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(-40px) rotate(4deg)' },
        ],
        {
          duration: d(380),
          easing: 'cubic-bezier(.5,0,.75,0)',
          fill: 'forwards',
        }
      );
    }

    const descEls = [descKRef.current, descPRef.current, descNumRef.current];
    descEls.forEach((el, k) => {
      if (!el) return;
      el.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(-10px)' },
        ],
        {
          duration: d(300),
          delay: k * d(40),
          easing: 'cubic-bezier(.5,0,.75,0)',
          fill: 'forwards',
        }
      );
    });
  }, []);

  const flashScreen = useCallback((peakOpacity: number, durMs: number) => {
    if (isReducedMotion() || !flashRef.current) return;
    flashRef.current.animate(
      [{ opacity: 0 }, { opacity: peakOpacity, offset: 0.35 }, { opacity: 0 }],
      { duration: durMs, easing: 'ease-out', fill: 'none' }
    );
  }, []);

  // Arrive in Case Mode (§10)
  const arriveCase = useCallback(
    (idx: number) => {
      stateRef.current.mode = 'case';
      stateRef.current.caseIdx = idx;
      setMode('case');
      setCaseIdx(idx);

      if (plateRef.current) plateRef.current.style.visibility = 'hidden';
      if (cutRef.current) cutRef.current.style.opacity = '0';
      if (casePlateRef.current) {
        casePlateRef.current.getAnimations().forEach((a) => a.cancel());
        casePlateRef.current.style.opacity = '1';
      }
      if (transRef.current) {
        transRef.current.pause();
        transRef.current.style.opacity = '0';
      }
      if (screenRef.current) {
        screenRef.current.getAnimations().forEach((a) => a.cancel());
        screenRef.current.style.opacity = '1';
      }

      flashScreen(0.55, 600);
      caseIn(true);

      window.setTimeout(() => {
        frameRef.current?.classList.remove('vm-glide');
        stateRef.current.busy = false;
        setBusy(false);
      }, isReducedMotion() ? 20 : 680);
    },
    [caseIn, flashScreen]
  );

  // §9 Hero -> Laptop Dive (`toCase`)
  const toCase = useCallback(() => {
    if (stateRef.current.busy || stateRef.current.mode === 'case') return;
    stateRef.current.busy = true;
    setBusy(true);

    const RM = isReducedMotion();
    const d = (ms: number) => (RM ? 0 : ms);

    // 1. heroOut (380ms)
    stateRef.current.swayAnim?.cancel();
    wmRef.current?.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-40px)' },
      ],
      { duration: d(380), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
    );
    scriptRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: d(360),
      easing: 'cubic-bezier(.5,0,.75,0)',
      fill: 'forwards',
    });
    badgeRef.current?.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-110%) rotate(-6deg)' },
      ],
      { duration: d(380), easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }
    );

    window.setTimeout(() => {
      const trans = transRef.current;
      if (RM || !stateRef.current.transReady || !trans) {
        place('case');
        if (casePlateRef.current) {
          casePlateRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: d(450),
            fill: 'forwards',
          });
        }
        window.setTimeout(() => arriveCase(0), d(460));
        return;
      }

      // 3. Play MAGI-2 transition video with eased speed curve (~1.75s)
      trans.currentTime = 0;
      trans.style.opacity = '1';

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (plateRef.current) plateRef.current.style.visibility = 'hidden';
        });
      });

      cutRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 260,
        easing: 'ease-out',
        fill: 'forwards',
      });

      if (rootRef.current) rootRef.current.style.setProperty('--glide', '1.6s');
      frameRef.current?.classList.add('vm-glide');
      place('case');

      let done = false;
      const finishDive = () => {
        if (done) return;
        done = true;
        arriveCase(0);
      };

      const stepSpeed = () => {
        if (done) return;
        const dur = trans.duration || 5.2;
        const p = trans.currentTime / dur;
        if (trans.ended || p >= 0.992) {
          finishDive();
          return;
        }
        trans.playbackRate = Math.max(1.2, 1.8 + 2.4 * Math.sin(Math.PI * Math.min(p * 1.08, 1)));
        requestAnimationFrame(stepSpeed);
      };

      trans
        .play()
        .then(() => {
          requestAnimationFrame(stepSpeed);
        })
        .catch(() => {
          finishDive();
        });

      // Failsafe in case video stalls
      window.setTimeout(finishDive, 3200);
    }, d(320));
  }, [arriveCase, place]);

  // §12 Return from Laptop -> Studio Hero (`toHero`)
  const toHero = useCallback(() => {
    if (stateRef.current.busy || stateRef.current.mode === 'hero') return;
    stateRef.current.busy = true;
    setBusy(true);

    const RM = isReducedMotion();
    const d = (ms: number) => (RM ? 0 : ms);

    caseOut();
    screenRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: d(300),
      fill: 'forwards',
    });

    stateRef.current.mode = 'hero';
    setMode('hero');

    if (rootRef.current) rootRef.current.style.setProperty('--glide', '0.9s');
    frameRef.current?.classList.add('vm-glide');
    place('hero');

    if (plateRef.current) {
      plateRef.current.style.visibility = 'visible';
      plateRef.current.animate(
        [
          { transform: 'scale(1.12)', filter: 'blur(8px)' },
          { transform: 'scale(1)', filter: 'blur(0px)' },
        ],
        { duration: d(900), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      );
    }

    cutRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: d(700),
      delay: d(150),
      fill: 'forwards',
    });

    casePlateRef.current?.animate(
      [
        { opacity: 1, filter: 'blur(0px)' },
        { opacity: 0, filter: 'blur(12px)' },
      ],
      { duration: d(800), easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }
    );

    window.setTimeout(() => {
      wmRef.current?.animate(
        [
          { opacity: 0, transform: 'translateY(40px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: d(700), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
      );
      scriptRef.current?.animate(
        [
          { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
          { opacity: 1, clipPath: 'inset(0 0 0 0)' },
        ],
        { duration: d(700), delay: d(240), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }
      );
      const badgeIn = badgeRef.current?.animate(
        [
          { opacity: 0, transform: 'translateY(-110%) rotate(6deg)' },
          { opacity: 1, transform: 'translateY(0) rotate(-2deg)', offset: 0.7 },
          { opacity: 1, transform: 'rotate(0deg)' },
        ],
        { duration: d(1100), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
      );
      if (badgeIn) {
        badgeIn.onfinish = () => startBadgeSway();
      }
    }, d(240));

    window.setTimeout(() => {
      frameRef.current?.classList.remove('vm-glide');
      stateRef.current.busy = false;
      setBusy(false);
    }, d(980));
  }, [caseOut, place, startBadgeSway]);

  // §11 Switch Contact Channel in place (`swapTo`)
  const swapTo = useCallback(
    (nextIdx: number) => {
      if (stateRef.current.busy || stateRef.current.mode !== 'case') return;
      stateRef.current.busy = true;
      setBusy(true);

      const RM = isReducedMotion();
      const d = (ms: number) => (RM ? 0 : ms);

      caseOut();
      window.setTimeout(() => {
        flashScreen(0.35, 420);
        stateRef.current.caseIdx = nextIdx;
        setCaseIdx(nextIdx);
        caseIn(false);

        window.setTimeout(() => {
          stateRef.current.busy = false;
          setBusy(false);
        }, d(480));
      }, d(340));
    },
    [caseIn, caseOut, flashScreen]
  );

  const handleNext = useCallback(() => {
    if (stateRef.current.mode === 'hero') {
      toCase();
    } else {
      swapTo((stateRef.current.caseIdx + 1) % channels.length);
    }
  }, [channels.length, swapTo, toCase]);

  const handlePrev = useCallback(() => {
    if (stateRef.current.mode !== 'case') return;
    if (stateRef.current.caseIdx === 0) {
      toHero();
    } else {
      swapTo(stateRef.current.caseIdx - 1);
    }
  }, [swapTo, toHero]);

  // Preload transition video into a Blob (single-keyframe seek safety) + Initial Entrance (§8)
  useEffect(() => {
    let disposed = false;

    // Fetch MAGI-2 transition video into Blob URL
    const trans = transRef.current;
    if (trans) {
      const onLoaded = () => {
        stateRef.current.transReady = true;
      };
      trans.addEventListener('loadeddata', onLoaded, { once: true });

      fetch(TRANS_VIDEO_URL)
        .then((res) => {
          if (!res.ok) throw new Error('fetch failed');
          return res.blob();
        })
        .then((blob) => {
          if (disposed) return;
          const url = URL.createObjectURL(blob);
          stateRef.current.blobUrl = url;
          trans.src = url;
          trans.load();
        })
        .catch(() => {
          if (disposed) return;
          trans.src = TRANS_VIDEO_URL;
          trans.load();
        });
    }

    // Wait for plate + fonts then play Entrance choreography once
    const runEntrance = () => {
      if (disposed || stateRef.current.entered) return;
      stateRef.current.entered = true;
      place('hero');

      const RM = isReducedMotion();
      if (RM) {
        startBadgeSway();
        return;
      }

      tagRefs.current.forEach((tag, i) => {
        tag?.animate(
          [
            { opacity: 0, transform: 'translateY(-40px) rotate(-4deg)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 700,
            delay: 120 + i * 80,
            easing: 'cubic-bezier(.3,1.5,.5,1)',
            fill: 'both',
          }
        );
      });

      wmRef.current?.animate(
        [
          { opacity: 0, transform: 'translateY(60px)', clipPath: 'inset(100% 0 0 0)' },
          { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' },
        ],
        { duration: 1100, delay: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      );

      scriptRef.current?.animate(
        [
          { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
          { opacity: 1, clipPath: 'inset(0 0 0 0)' },
        ],
        { duration: 900, delay: 950, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }
      );

      const badgeDrop = badgeRef.current?.animate(
        [
          { opacity: 0, transform: 'translateY(-120%) rotate(8deg)' },
          { opacity: 1, transform: 'translateY(0) rotate(-3deg)', offset: 0.6 },
          { opacity: 1, transform: 'rotate(1.6deg)', offset: 0.8 },
          { opacity: 1, transform: 'rotate(0deg)' },
        ],
        { duration: 1450, delay: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      );
      if (badgeDrop) {
        badgeDrop.onfinish = () => startBadgeSway();
      }

      hintRef.current?.animate([{ opacity: 0 }, { opacity: 0.88 }], {
        duration: 600,
        delay: 1550,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        fill: 'both',
      });
    };

    const plate = plateRef.current;
    const platePromise = new Promise<void>((resolve) => {
      if (!plate || (plate.complete && plate.naturalWidth > 0)) {
        resolve();
      } else {
        plate.addEventListener('load', () => resolve(), { once: true });
        plate.addEventListener('error', () => resolve(), { once: true });
      }
    });

    const failsafe = window.setTimeout(runEntrance, 2400);
    Promise.all([platePromise, document.fonts?.ready ?? Promise.resolve()]).then(() => {
      window.clearTimeout(failsafe);
      requestAnimationFrame(runEntrance);
    });

    const onResize = () => {
      frameRef.current?.classList.remove('vm-glide');
      place(stateRef.current.mode);
    };
    window.addEventListener('resize', onResize, { passive: true });
    place('hero');

    return () => {
      disposed = true;
      window.clearTimeout(failsafe);
      window.removeEventListener('resize', onResize);
      stateRef.current.swayAnim?.cancel();
      if (stateRef.current.blobUrl) {
        URL.revokeObjectURL(stateRef.current.blobUrl);
        stateRef.current.blobUrl = null;
      }
    };
  }, [place, startBadgeSway]);

  // Wheel, Touch Swipe & Keyboard Triggers
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (resumeOpen || (e.target as HTMLElement | null)?.closest('dialog')) return;
      if (Math.abs(e.deltaY) < 18) return;
      e.preventDefault();
      const now = performance.now();
      if (now < stateRef.current.wheelLockUntil || stateRef.current.busy) return;
      stateRef.current.wheelLockUntil = now + 900;
      if (e.deltaY > 0) handleNext();
      else handlePrev();
    };

    let touchX = 0;
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      touchX = t.clientX;
      touchY = t.clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (resumeOpen || stateRef.current.busy) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchX;
      const dy = t.clientY - touchY;
      if (Math.hypot(dx, dy) < 40) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        if (dy < 0) handleNext();
        else handlePrev();
      } else if (stateRef.current.mode === 'case') {
        if (dx < 0) handleNext();
        else handlePrev();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (resumeOpen || stateRef.current.busy) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowRight' && stateRef.current.mode === 'case') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowLeft' && stateRef.current.mode === 'case') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleNext, handlePrev, resumeOpen]);

  const currentChannel = channels[caseIdx] ?? channels[0];

  return (
    <div
      id="contact"
      ref={rootRef}
      className="vm"
      data-mode={mode}
      data-busy={busy}
      tabIndex={-1}
      aria-label="Contact Vipul Adlak studio experience"
    >
      <div ref={stageRef} className="vm-stage">
        {/* 1440x810 Photographic Scene Frame */}
        <div ref={frameRef} className="vm-frame">
          <img
            ref={plateRef}
            src={PLATE_URL}
            alt="Burgundy studio hero"
            crossOrigin="anonymous"
            className="vm-plate"
          />

          {/* Giant White Gradient Wordmark behind cutout */}
          <svg
            ref={wmRef}
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="vm-wm"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="vmWmGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="0.5" stopColor="#f8ece4" stopOpacity="0.9" />
                <stop offset="1" stopColor="#ead3c1" stopOpacity="0.28" />
              </linearGradient>
            </defs>
            <text
              x="14"
              y="214"
              textLength="1412"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#vmWmGrad)"
            >
              CONNECT
            </text>
          </svg>

          {/* Transparent Cutout overlapping the wordmark */}
          <img
            ref={cutRef}
            src={CUT_URL}
            alt=""
            crossOrigin="anonymous"
            className="vm-cut"
            aria-hidden="true"
          />

          {/* Swinging Lanyard ID Card */}
          <div ref={badgeRef} className="vm-badge">
            <img
              src={BADGE_URL}
              alt=""
              crossOrigin="anonymous"
              className="vm-badge-img"
              aria-hidden="true"
            />
            <div className="vm-badge-card">
              <h4>
                DEVELOPER
                <br />
                CARD
              </h4>
              <span className="vm-badge-yr">2026</span>
              <div className="vm-badge-role">FULL-STACK · SOFTWARE ENGINEER</div>
              <div
                className="vm-badge-ph"
                style={{ backgroundImage: `url(${CUT_URL})` }}
                aria-hidden="true"
              />
              <div className="vm-badge-row">
                <span>NAME</span>
                <b>VIPUL ADLAK</b>
              </div>
              <div className="vm-badge-row">
                <span>BASE</span>
                <b>BANGALORE, INDIA</b>
              </div>
              <div className="vm-badge-row">
                <span>GITHUB</span>
                <b>@VIPULADLAK-RGB</b>
              </div>
              <div className="vm-badge-row">
                <span>EMAIL</span>
                <b>{profileConfig.email.toUpperCase()}</b>
              </div>
            </div>
            <div
              className="vm-badge-hit"
              onPointerEnter={handleBadgeHover}
              onClick={toCase}
              title="Click to open direct channels"
            />
          </div>

          {/* Handwritten Caveat Brush Accent */}
          <div ref={scriptRef} className="vm-script" aria-hidden="true">
            let&apos;s talk
          </div>

          {/* MAGI-2 Camera Push-In Video */}
          <video
            ref={transRef}
            muted
            playsInline
            preload="auto"
            crossOrigin="anonymous"
            aria-hidden="true"
            className="vm-trans"
          />

          {/* Case Plate (Square Silver Laptop) */}
          <img
            ref={casePlateRef}
            src={CASE_PLATE_URL}
            alt="Laptop studio display"
            crossOrigin="anonymous"
            className="vm-caseplate"
          />

          {/* Interactive Contact Display Inside the Laptop Screen */}
          <div ref={screenRef} className="vm-screen">
            <div ref={flashRef} className="vm-screen-flash" aria-hidden="true" />

            <div
              className="vm-screen-card"
              style={{ background: currentChannel.gradient }}
            >
              {/* Top bar inside laptop screen */}
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <span className="inline-flex items-center gap-3 font-mono text-[15px] tracking-[0.2em] text-white/75">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
                  <span>{currentChannel.screenBadge}</span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[14px] text-white/65">
                  <MapPin className="h-4 w-4 text-[#f0d6c6]" aria-hidden="true" />
                  <span>{profileConfig.location}</span>
                </span>
              </div>

              {/* Center Channel Showcase */}
              <div className="my-auto space-y-5">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-[#f0d6c6]">
                  {currentChannel.id === 'email' ? (
                    <Mail className="h-8 w-8" aria-hidden="true" />
                  ) : currentChannel.id === 'linkedin' ? (
                    <Linkedin className="h-8 w-8" aria-hidden="true" />
                  ) : (
                    <Github className="h-8 w-8" aria-hidden="true" />
                  )}
                </div>

                <h3 className="text-[48px] font-extrabold leading-[1.02] tracking-tight text-white">
                  {currentChannel.screenHeadline}
                </h3>

                <p className="font-mono text-[24px] font-medium text-[#f0d6c6] break-all">
                  {currentChannel.screenValue}
                </p>

                <p className="max-w-[680px] text-[19px] leading-relaxed text-white/78">
                  {currentChannel.screenSub}
                </p>
              </div>

              {/* Action Row inside laptop screen */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={currentChannel.href}
                    target={currentChannel.external ? '_blank' : undefined}
                    rel={currentChannel.external ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[16px] font-bold tracking-wide text-[#0d0f0e] transition-transform hover:scale-105"
                  >
                    <span>{currentChannel.primaryLabel}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(currentChannel.id, currentChannel.copyValue)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    {copiedKey === currentChannel.id ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="inline-flex items-center gap-2 font-mono text-[14px] text-white/75 transition-colors hover:text-white cursor-pointer"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>OPEN RÉSUMÉ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Viewport-Pinned UI Overlay */}
      <div className="vm-ui">
        {/* 4 White Ledge-Shadow Nav Tags */}
        <button
          ref={(el) => {
            tagRefs.current[0] = el;
          }}
          type="button"
          onClick={toHero}
          className="vm-tag t1"
        >
          my studio
        </button>

        <button
          ref={(el) => {
            tagRefs.current[1] = el;
          }}
          type="button"
          onClick={toCase}
          className="vm-tag t2"
        >
          direct channels
        </button>

        <button
          ref={(el) => {
            tagRefs.current[2] = el;
          }}
          type="button"
          onClick={() => handleCopy('tag-email', profileConfig.email)}
          className="vm-tag t3"
        >
          {copiedKey === 'tag-email' ? 'email copied ✓' : 'copy email'}
        </button>

        <button
          ref={(el) => {
            tagRefs.current[3] = el;
          }}
          type="button"
          onClick={() => setResumeOpen(true)}
          className="vm-tag t4"
        >
          view résumé
        </button>

        {/* Center Logo (Case mode only) */}
        <button type="button" onClick={toHero} className="vm-centre-logo">
          VIPUL ADLAK
        </button>

        {/* Mobile-only Wordmark & Script */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="vm-m-only vm-m-wm"
          aria-hidden="true"
        >
          <text
            x="10"
            y="210"
            textLength="1420"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#vmWmGrad)"
            style={{
              fontFamily: '"Inter Tight", system-ui, sans-serif',
              fontWeight: 900,
              fontSize: '250px',
              letterSpacing: '-6px',
            }}
          >
            CONNECT
          </text>
        </svg>
        <div className="vm-m-only vm-m-script" aria-hidden="true">
          let&apos;s talk
        </div>

        {/* Scroll Hint */}
        <div ref={hintRef} className="vm-hint" aria-hidden="true">
          <span className="vm-drip-line" />
          <span>scroll into channels</span>
        </div>

        {/* Punched Paper Ticket (Top-Right in Case Mode) */}
        <div ref={ticketRef} className="vm-ticket">
          <span className="vm-hole tl" aria-hidden="true" />
          <span className="vm-hole tr" aria-hidden="true" />
          <span className="vm-hole bl" aria-hidden="true" />
          <span className="vm-hole br" aria-hidden="true" />
          <h2>{currentChannel.ticketTitle}</h2>
          <div className="vm-ticket-rows">
            {currentChannel.ticketRows.map((row) => (
              <div key={row} className="vm-ticket-row">
                {row}
              </div>
            ))}
          </div>
        </div>

        {/* Left Case Description */}
        <div className="vm-desc">
          <div ref={descKRef} className="vm-desc-k">
            {currentChannel.descKey}
          </div>
          <p ref={descPRef} className="vm-desc-p">
            {currentChannel.descText}
          </p>
          <div ref={descNumRef} className="vm-desc-num">
            {String(caseIdx + 1).padStart(2, '0')} / 03
          </div>
        </div>

        {/* Prev / Next Round Buttons */}
        <button
          type="button"
          onClick={handlePrev}
          className={`vm-nav-case prev${caseIdx === 0 ? ' dim' : ''}`}
          aria-label="Previous channel"
        >
          <span className="vm-nav-circle" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </span>
          <span className="vm-nav-label">
            previous <br />
            channel
          </span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="vm-nav-case next"
          aria-label="Next channel"
        >
          <span className="vm-nav-circle" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span className="vm-nav-label">
            next <br />
            channel
          </span>
        </button>
      </div>

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
