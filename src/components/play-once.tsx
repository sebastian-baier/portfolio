'use client';

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useMode } from './story-frame';

type Props = {
  stepCount: number;
  stepMs: number;
  delay?: number;
  className: string;
  /** Set when the text next to it says the same. */
  decorative?: boolean;
  children: ReactNode;
};

/** Plays its steps once when it comes into view, and again when the pointer enters. */
export function PlayOnce(props: Props) {
  const { stepCount, stepMs, delay = 0, className, decorative, children } = props;
  const mode = useMode();
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const playing = useRef(false);
  const [step, setStep] = useState(1);
  const [animate, setAnimate] = useState(false);

  const play = useCallback(
    (wait: number) => {
      for (const timer of timers.current) clearTimeout(timer);
      playing.current = true;
      setAnimate(false);
      setStep(1);
      timers.current = Array.from({ length: stepCount - 1 }, (_, i) =>
        window.setTimeout(
          () => {
            setAnimate(true);
            setStep(i + 2);
            if (i === stepCount - 2) playing.current = false;
          },
          wait + 150 + i * stepMs,
        ),
      );
    },
    [stepCount, stepMs],
  );

  useEffect(() => {
    const element = ref.current;
    if (mode !== 'live' || !element) return;
    const target: HTMLElement = element.closest('a') ?? element;
    // Only a mouse replays, and only a finished animation. A tap on a phone opens the link.
    const replay = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !playing.current) play(0);
    };

    // Plays once 60 percent is in view. A strip can be taller than a phone held sideways,
    // so the share is capped at what fits on the screen.
    const threshold = Math.min(0.6, (0.8 * window.innerHeight) / element.offsetHeight);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRatio < threshold - 0.01) return;
        observer.disconnect();
        play(delay);
        target.addEventListener('pointerenter', replay);
      },
      { threshold },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      target.removeEventListener('pointerenter', replay);
      for (const timer of timers.current) clearTimeout(timer);
    };
  }, [mode, play, delay]);

  const shown = mode === 'live' ? step : stepCount;

  return (
    <div
      ref={ref}
      aria-hidden={decorative}
      className={`${className} story-stage`}
      data-mode={mode}
      data-step={shown}
      data-animate={mode === 'live' && animate ? '' : undefined}
      style={{ '--step': shown } as CSSProperties}
    >
      {children}
    </div>
  );
}
