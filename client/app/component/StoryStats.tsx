"use client";

import { useEffect, useRef } from "react";

const stats = [
  ["27", "Rooms"],
  ["3", "Floors"],
  ["24 / 7", "Front desk"],
  ["100%", "CCTV coverage"],
];

export default function StoryStats() {
  const listRef = useRef<HTMLDListElement>(null);
  const played = useRef(false);

  useEffect(() => {
    const list = listRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!list || played.current || reduceMotion) return;

    const numbers = list.querySelectorAll("dt");
    const render = (progress: number) => {
      numbers.forEach((el, i) => {
        el.textContent = stats[i][0].replace(/\d+/g, (n) =>
          String(Math.round(Number(n) * progress)),
        );
      });
    };

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        played.current = true;

        let start: number | undefined;
        const step = (time: number) => {
          start ??= time;
          const t = Math.min((time - start) / 1500, 1);
          render(1 - Math.pow(1 - t, 3));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );

    render(0);
    observer.observe(list);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      render(1);
    };
  }, []);

  return (
    <dl className="story-stats" ref={listRef}>
      {stats.map(([value, label]) => (
        <div key={label}>
          <dt>{value}</dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  );
}
