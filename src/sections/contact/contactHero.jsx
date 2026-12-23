"use client";

import { motion } from "motion/react";

export default function ContactHero() {
  return (
    <section className="overflow-hidden bg-[#17264d] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-30 pb-14 md:pt-48 md:pb-32">
        <div className="grid items-center gap-8 lg:min-h-[405px] lg:grid-cols-[0.86fr_1.14fr]">
          <div className="w-full">
            <h1 className="contact-hero-title font-bold leading-tight">
              Hello! We&apos;re Here to Help You
            </h1>
            <p className="contact-hero-copy mt-2 font-semibold leading-6 text-white">
              We offer you with many options to get in touch with us.
            </p>
            <p className="contact-hero-copy mt-5 max-w-[420px] text-justify leading-6 text-white">
              Our team is always ready to guide you on your future study abroad
              journey. We consistently work harder to smooth up the process and
              experience for you. We are here to help with everything!
            </p>
          </div>

          <div className="w-full">
            <motion.div
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="relative mx-auto max-w-[720px] lg:scale-125">
                <svg
                  viewBox="0 0 1024 768"
                  role="img"
                  aria-label="Students discussing their study abroad plans"
                  className="h-auto w-full"
                >
                  <defs>
                    <clipPath id="contact-hero-blob">
                      <path d="M108 642C84 619 66 593 63 563C60 530 82 503 110 480C140 454 155 422 158 389C160 361 145 336 151 309C157 275 193 246 230 241C276 235 318 257 354 251C393 245 413 214 444 181C474 148 512 127 551 127C589 127 616 149 640 180C666 214 675 245 713 264C751 283 801 285 831 311C861 337 870 375 886 411C903 451 928 483 944 520C959 553 961 588 957 615C955 627 949 637 942 642Z" />
                    </clipPath>
                  </defs>
                  <image
                    href="/images/contact-hero.png"
                    width="1024"
                    height="768"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="url(#contact-hero-blob)"
                  />
                </svg>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
