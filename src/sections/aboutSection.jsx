"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

const AboutSection = ({ aboutCompany }) => {
    const aboutBlock = aboutCompany?.blocks?.[0];
    const aboutElement = aboutBlock?.elements?.[0];
    const { section_title, section_description } = aboutBlock ?? {};
    const { element_title, element_body } = aboutElement ?? {};
    const imagePath =
        aboutElement?.image_paths?.[0] || aboutBlock?.settings?.section_image;
    const aboutImage = imagePath
        ? /^https?:\/\//i.test(imagePath)
            ? imagePath
            : `${(process.env.NEXT_PUBLIC_SITE_URL || "https://apps.peceduglobal.com").replace(/\/+$/, "")}${
                  imagePath.startsWith("/storage/")
                      ? imagePath
                      : `/storage/${imagePath.replace(/^\/+/, "")}`
              }`
        : "/images/about-section-illustration-caps-removed.png";

    return (
        <section className="relative min-h-[390px] overflow-hidden bg-[#0e1e38] text-brand-contrast transition-colors duration-300">
            <div className="relative mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-12 lg:px-10">
                <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
                    <motion.div
                        initial={{ opacity: 0, x: -28 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5 }}
                        className="relative"
                    >
                        {section_title && (
                            <p className="mb-4 inline-flex rounded-full bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
                                {section_title}
                            </p>
                        )}

                        <h1 className="max-w-2xl text-2xl font-bold leading-[1.25] tracking-tight text-white md:text-3xl lg:text-[30px]">
                            {element_title}
                        </h1>

                        {section_description && (
                            <p className="mt-4 max-w-xl text-sm font-semibold leading-6 text-white/95">
                                {section_description.replace(/<[^>]*>/g, "")}
                            </p>
                        )}

                        <div
                            className="mt-4 max-w-xl text-sm leading-6 text-white/85"
                            dangerouslySetInnerHTML={{
                                __html: element_body,
                            }}
                        />

                        <Link
                            href="/about/about-us"
                            className="mt-6 inline-flex items-center justify-center rounded-md bg-brand-contrast px-7 py-3 text-sm font-bold text-brand-accent shadow-[0_16px_35px_-18px_rgba(0,0,0,0.45)] transition duration-300 hover:-translate-y-1 hover:bg-brand-secondary hover:text-brand-accent focus:outline-none focus:ring-4 focus:ring-brand-contrast/20"
                        >
                            Read about us
                        </Link>
                    </motion.div>

                    {/*
                    <motion.div
                        initial={{ opacity: 0, x: 28 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        className="relative mx-auto flex min-h-[260px] w-full max-w-[390px] items-end justify-center md:min-h-[270px]"
                    >
                        <div className="absolute inset-x-2 bottom-0 top-0 overflow-hidden rounded-[56px_56px_22px_22px] border-[8px] border-[#5a79b2]/40 bg-[#dcecff] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.65)]">
                            <Image
                                src={primaryImage}
                                alt={element_title || "About PEC EDU Global"}
                                fill
                                sizes="(max-width: 1024px) 90vw, 430px"
                                className="object-cover"
                            />
                        </div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.85, y: 20 }}
                            whileInView={{ opacity: 1, scale: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.45, delay: 0.18 }}
                            className="absolute bottom-[-28px] left-[-8px] h-[96px] w-[96px] overflow-hidden rounded-full border-[5px] border-white bg-white shadow-[0_18px_45px_-20px_rgba(0,0,0,0.55)] md:h-[112px] md:w-[112px]"
                        >
                            <Image
                                src={secondaryImage}
                                alt={element_title || "PEC EDU Global"}
                                fill
                                sizes="150px"
                                className="object-cover"
                            />
                        </motion.div>
                    </motion.div>
                    */}
                    <motion.div
                        initial={{ opacity: 0, x: 28 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        className="relative mx-auto w-full max-w-[680px] lg:scale-125"
                    >
                        <div className="relative w-full">
                            <Image
                                src={aboutImage}
                                alt="Students celebrating their study abroad success"
                                width={1344}
                                height={756}
                                sizes="(max-width: 1024px) 90vw, 560px"
                                className="block h-auto w-full object-contain"
                            />
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;
