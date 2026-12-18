import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

import { CustomEase } from 'gsap/CustomEase';
import { CustomBounce } from 'gsap/CustomBounce';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { RoughEase, ExpoScaleEase, SlowMo } from 'gsap/EasePack';

import { Draggable } from 'gsap/Draggable';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { EaselPlugin } from 'gsap/EaselPlugin';
import { Flip } from 'gsap/Flip';
import { GSDevTools } from 'gsap/GSDevTools';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { MotionPathHelper } from 'gsap/MotionPathHelper';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { Observer } from 'gsap/Observer';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { PhysicsPropsPlugin } from 'gsap/PhysicsPropsPlugin';
import { PixiPlugin } from 'gsap/PixiPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { TextPlugin } from 'gsap/TextPlugin';

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window === 'undefined' || registered) return;
  registered = true;

  gsap.registerPlugin(
    useGSAP,
    Draggable,
    DrawSVGPlugin,
    EaselPlugin,
    Flip,
    GSDevTools,
    InertiaPlugin,
    MotionPathHelper,
    MotionPathPlugin,
    MorphSVGPlugin,
    Observer,
    Physics2DPlugin,
    PhysicsPropsPlugin,
    PixiPlugin,
    ScrambleTextPlugin,
    ScrollTrigger,
    ScrollSmoother,
    ScrollToPlugin,
    SplitText,
    TextPlugin,
    RoughEase,
    ExpoScaleEase,
    SlowMo,
    CustomEase,
    CustomBounce,
    CustomWiggle
  );

  CustomEase.create('shriOut', 'M0,0 C0.22,1 0.36,1 1,1');
}

if (typeof window !== 'undefined') {
  ensureGsapRegistered();
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function smoothScrollToTarget(
  target: string | number | Element,
  offsetY = 76,
  duration = 0.85
) {
  if (typeof window === 'undefined') return;
  ensureGsapRegistered();

  if (prefersReducedMotion()) {
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else {
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    return;
  }

  gsap.to(window, {
    duration,
    ease: 'shriOut',
    scrollTo: {
      y: target,
      offsetY: typeof target === 'number' ? 0 : offsetY,
      autoKill: true,
    },
  });
}

export { gsap, useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, Flip };
