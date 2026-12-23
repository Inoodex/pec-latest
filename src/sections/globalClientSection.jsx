"use client";
import { useEffect, useRef } from "react";
import { animate, inView } from "motion/react";
import { Users, Landmark, Globe2, Trophy } from "lucide-react";

const IMPACT_ICONS = [Users, Landmark, Globe2, Trophy];

const GlobalClients = ({ statistics }) => {
  const { section_title } = statistics.blocks[0];
  const elements = statistics.blocks[0].elements;
  const refs = useRef([]);
  const globalScore = elements;

  useEffect(() => {
    refs.current.forEach((el, idx) => {
      if (!el) return;
      const raw = globalScore[idx]?.element_title || "";
      const m = raw.match(/(\d+)(.*)/);
      if (!m) return;
      const target = parseInt(m[1], 10);
      const suffix = m[2] || "";

      inView(
        el,
        () => {
          animate(0, target, {
            duration: 1.4,
            onUpdate(value) {
              el.textContent = `${Math.round(value)}${suffix}`;
            },
          });
        },
        { once: false, amount: 0.5 },
      );
    });
  }, [globalScore]);
  return (
    <section className="relative isolate overflow-hidden bg-[#eef6ff] py-14 md:py-20">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/impact-background.png')" }}
      />
      <div className="absolute inset-0 bg-white/20" />

      <div className="relative mx-auto max-w-7xl px-4">
        <div className="text-center">
          {section_title && (
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-brand-secondary px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-primary shadow-sm">
              <Globe2 size={18} />
              {section_title}
            </div>
          )}
          {statistics.title && (
            <h2 className="mt-5 text-3xl font-bold leading-tight text-[#102d73] md:text-5xl">
              {statistics.title}
            </h2>
          )}
        </div>

        <section className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {globalScore.map((score, idx) => {
            const Icon = IMPACT_ICONS[idx % IMPACT_ICONS.length];
            return (
              <section
                key={score.id || idx}
                className="group flex min-h-[108px] items-center gap-3 rounded-[14px] border border-white/80 bg-white/95 px-4 py-4 shadow-[0_14px_36px_-24px_rgba(15,53,103,0.48)] transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-primary/15 hover:shadow-[0_22px_50px_-26px_rgba(15,53,103,0.62)]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-secondary/60 text-brand-primary">
                  <Icon size={26} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 border-l border-brand-primary/30 pl-4">
                  <h3
                    ref={(el) => (refs.current[idx] = el)}
                    className="text-2xl font-bold leading-none text-[#102d73] md:text-3xl"
                  >
                    0
                  </h3>
                  <div
                    className="mt-2 text-sm font-medium leading-5 text-gray-600"
                    dangerouslySetInnerHTML={{
                      __html: score?.element_body,
                    }}
                  />
                </div>
              </section>
            );
          })}
        </section>
      </div>
    </section>
  );
};

export default GlobalClients;
