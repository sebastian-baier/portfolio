'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

/** Printing and reduced motion show the finished story. */
const FINAL_QUERY = 'print, (prefers-reduced-motion: reduce)';

/** Same breakpoint as the side-by-side layout in story.css. */
const WIDE_QUERY = '(min-width: 64rem), (min-width: 40rem) and (orientation: landscape)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(FINAL_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Without JavaScript the page stays in `server` mode, which shows the final state. */
export function useMode(): 'server' | 'final' | 'live' {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(FINAL_QUERY).matches ? 'final' : 'live'),
    () => 'server',
  );
}

/**
 * Turns transitions on after the first painted frame, so nothing plays backwards on load,
 * or after printing.
 */
export function useAnimateAfterPaint(mode: ReturnType<typeof useMode>) {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    if (mode !== 'live') {
      setAnimate(false);
      return;
    }
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [mode]);
  return animate;
}

type Props = { stepCount: number; visual: ReactNode; children: ReactNode };

export function StoryFrame({ stepCount, visual, children }: Props) {
  const mode = useMode();
  const animate = useAnimateAfterPaint(mode);
  const textRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(1);

  useEffect(() => {
    const steps = Array.from(textRef.current?.querySelectorAll('[data-story-step]') ?? []);
    const wide = window.matchMedia(WIDE_QUERY);
    const update = () => {
      // Where a reader's eyes are: above the middle next to the visual, below the band on phones.
      // Checked on every update, because turning a phone changes the layout.
      const line = wide.matches ? 0.38 : 0.65;
      const passed = steps.filter((s) => s.getBoundingClientRect().top < window.innerHeight * line);
      setActive(Math.max(1, passed.length));
    };
    // A scroll listener, because an observer misses jumps past the whole story.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const step = mode === 'live' ? active : stepCount;

  return (
    <div className="story" data-mode={mode}>
      <div className="story-visual">
        <div
          className="story-stage"
          data-step={step}
          data-animate={mode === 'live' && animate ? '' : undefined}
          style={{ '--step': step } as CSSProperties}
        >
          {visual}
        </div>
      </div>
      <div ref={textRef} className="story-steps">
        {children}
      </div>
    </div>
  );
}
