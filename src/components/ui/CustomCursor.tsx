import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Shimmery golden & luminous white custom cursor for fine-pointer desktops.
 * Uses the native Popover Top Layer (`popover="manual"`) and automatically
 * re-promotes itself above newly opened `<dialog>` modals (Résumé, Command
 * Palette, Project Case Studies) so it stays visible across every page and modal.
 */
export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const layer = layerRef.current;

    // Promote cursor container to the browser's Top Layer above all <dialog:modal> elements
    const promoteToTopLayer = () => {
      if (!layer) return;
      const popEl = layer as HTMLDivElement & {
        showPopover?: () => void;
        hidePopover?: () => void;
      };
      if (typeof popEl.showPopover !== 'function') return;
      try {
        if (layer.matches(':popover-open')) {
          popEl.hidePopover?.();
        }
        popEl.showPopover();
      } catch {
        // Ignore if element is temporarily detached during unmount
      }
    };

    promoteToTopLayer();

    // Watch for any <dialog> opening (ResumeModal, CommandPalette, ProjectCaseStudyModal)
    // and immediately re-promote the cursor above it in the Top Layer
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && m.target instanceof HTMLDialogElement && m.target.open) {
          promoteToTopLayer();
          return;
        }
        if (m.type === 'childList') {
          for (const node of m.addedNodes) {
            if (
              node instanceof HTMLElement &&
              (node.tagName === 'DIALOG' || node.querySelector('dialog[open]'))
            ) {
              promoteToTopLayer();
              return;
            }
          }
        }
      }
    });
    mo.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open'],
    });

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isHovering = false;
    let isPressed = false;
    let visible = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, input, textarea, select, [role="button"], [role="tab"], [role="option"], [data-cursor-interactive]';

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
      }
      const target = e.target as Element | null;
      isHovering = Boolean(target?.closest(interactiveSelector));
    };

    const onPointerDown = () => {
      isPressed = true;
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onPointerLeave = () => {
      visible = false;
    };

    // Capture phase ensures modals or subpages calling stopPropagation never freeze the cursor
    window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true, capture: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const loop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      const opacity = visible ? '1' : '0';
      const ringScale = isPressed ? 0.78 : isHovering ? 1.55 : 1;
      const dotScale = isPressed ? 1.4 : isHovering ? 0.68 : 1;

      if (dotRef.current) {
        dotRef.current.style.opacity = opacity;
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      }

      if (ringRef.current) {
        ringRef.current.style.opacity = opacity;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.borderColor = isHovering
          ? 'rgba(235, 178, 52, 0.98)'
          : 'rgba(218, 165, 48, 0.86)';
      }

      if (glowRef.current) {
        glowRef.current.style.opacity = visible ? (isHovering ? '0.68' : '0.4') : '0';
        glowRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      mo.disconnect();
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('pointerup', onPointerUp, { capture: true });
      document.removeEventListener('mouseleave', onPointerLeave);
      if (layer) {
        const popEl = layer as HTMLDivElement & { hidePopover?: () => void };
        try {
          if (layer.matches(':popover-open')) {
            popEl.hidePopover?.();
          }
        } catch {
          // Ignore
        }
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={layerRef}
      popover="manual"
      aria-hidden="true"
      className="pointer-events-none z-[9999]"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        border: 0,
        background: 'transparent',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {/* Soft shimmering golden aura */}
      <div
        ref={glowRef}
        className="fixed top-0 left-0 h-28 w-28 rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(229, 189, 83, 0.34) 0%, rgba(255, 243, 196, 0.14) 45%, transparent 72%)',
          willChange: 'transform',
        }}
      />

      {/* Smooth trailing golden ring (high contrast on both dark & light/cream pages) */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-9 w-9 rounded-full border-2 border-amber-400/90 bg-amber-200/12 opacity-0 shadow-[0_0_18px_rgba(229,189,83,0.55),inset_0_0_0_1px_rgba(20,16,28,0.18)] transition-[opacity,border-color] duration-200"
        style={{ willChange: 'transform' }}
      />

      {/* Crisp luminous pure-white core dot with subtle contrast rim */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-2.5 w-2.5 rounded-full bg-white opacity-0 shadow-[0_0_0_1px_rgba(20,16,28,0.45),0_0_12px_rgba(247,218,124,0.95)]"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
