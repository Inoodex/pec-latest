"use client";
import Heading from "@/components/heading";
import { motion } from "motion/react";
import Image from "next/image";
import { cardVariants } from "@/animation/animation";

const WorkingProcess = ({ proccess }) => {
    if (!proccess) {
        return null;
    }

    const {
        section_description,
        elements = [],
        settings,
    } = proccess;

    return (
        <section className="relative overflow-hidden bg-[#f7f9fc]">
            <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[260px] w-full text-white"
                viewBox="0 0 1440 260"
                preserveAspectRatio="none"
                fill="currentColor"
            >
                <path d="M-120 72C20 112 150 148 290 162C470 180 590 126 720 96C870 62 1040 78 1160 112C1280 146 1380 154 1560 94V172C1380 232 1280 224 1160 190C1040 156 870 140 720 174C590 204 470 258 290 240C150 226 20 190-120 150V72Z" />
            </svg>

            <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[260px] w-full rotate-180 text-white"
                viewBox="0 0 1440 260"
                preserveAspectRatio="none"
                fill="currentColor"
            >
                <path d="M-120 72C20 112 150 148 290 162C470 180 590 126 720 96C870 62 1040 78 1160 112C1280 146 1380 154 1560 94V172C1380 232 1280 224 1160 190C1040 156 870 140 720 174C590 204 470 258 290 240C150 226 20 190-120 150V72Z" />
            </svg>

            <section className="relative mx-auto max-w-7xl px-4 py-10 md:py-20 xl:px-10 2xl:px-0">
                <Heading
                    subtitle={settings?.subtitle || ""}
                    color={false}
                    paragraph={section_description}
                />
                <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {elements.map((element, idx) => (
                        <motion.div
                            variants={cardVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            key={element.id}
                            className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_18px_45px_-28px_rgba(15,23,42,0.35)] transition-all duration-500 hover:-translate-y-2 hover:border-brand-primary/25 hover:shadow-[0_28px_55px_-24px_rgba(15,23,42,0.28)]"
                        >
                            <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-primary transition-transform duration-500 group-hover:scale-x-100" />

                            <div className="relative h-52 overflow-hidden bg-brand-secondary">
                                {element.image_paths?.[0] ? (
                                    <Image
                                        src={`${process.env.NEXT_PUBLIC_SITE_URL}/storage/${element.image_paths[0]}`}
                                        alt={element.element_title}
                                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                        height={1000}
                                        width={1000}
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-brand-primary/30">
                                        PECEDU
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                            </div>

                            <div className="relative p-5 sm:p-6">
                                <div className="absolute right-4 top-[-22px] flex h-11 w-11 items-center justify-center rounded-full border-3 border-white bg-brand-primary text-sm font-bold text-white shadow-[0_8px_20px_-10px_rgba(15,23,42,0.55)]">
                                    {String(idx + 1).padStart(2, "0")}
                                </div>
                                <h2 className="mb-3 text-xl font-bold leading-7 text-slate-900">
                                    {element.element_title}
                                </h2>
                                <div
                                    className="text-sm leading-6 text-slate-600 prose max-w-none prose-p:my-0"
                                    dangerouslySetInnerHTML={{
                                        __html: element.element_body,
                                    }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>
        </section>
    );
};

export default WorkingProcess;
