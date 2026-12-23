import Heading from "@/components/heading";
import { Check, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const ScholarshipSection = ({ scholarInfo }) => {
    const { section_title, section_description, settings, elements } =
        scholarInfo;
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

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-28 top-16 h-72 w-72 rounded-full border border-brand-primary/5"
            >
                <div className="absolute inset-10 rounded-full border border-brand-primary/5" />
                <div className="absolute inset-20 rounded-full border border-brand-primary/5" />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 py-8 md:py-14">
                <Heading
                    title={section_title}
                    subtitle={settings.subtitle}
                    color={false}
                    titleClassName="!text-[24px] md:!text-[30px] !leading-[1.15] !my-2"
                    subtitleClassName="!px-5 !py-1.5 !text-[13px] !bg-brand-secondary"
                />
                <div
                    className="mx-auto max-w-5xl text-left text-[15px] leading-5 text-slate-600 md:text-[16px] md:leading-6 prose max-w-none [&_p]:text-[15px] [&_p]:leading-5 md:[&_p]:text-[16px] md:[&_p]:leading-6 [&_p]:my-0"
                    dangerouslySetInnerHTML={{
                        __html: section_description,
                    }}
                />
                <div className="mt-10 grid overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_24px_60px_-38px_rgba(15,23,42,0.45)] lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="relative min-h-[300px] overflow-hidden bg-[#eef7fb] md:min-h-[420px]">
                        <Image
                            src={settings?.section_image || "/images/scholarship-illustration.png"}
                            alt="Students celebrating and receiving scholarship awards"
                            fill
                            sizes="(max-width: 1024px) 100vw, 45vw"
                            className="object-contain"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/15 via-transparent to-transparent" />
                    </div>
                    <div className="flex flex-col px-5 py-6 sm:px-7 md:px-9 md:py-8">
                        <div className="mb-6">
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-primary">
                                Requirements
                            </p>
                            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                                Eligibility Criteria
                            </h2>
                        </div>
                        <ul className="flex-1 space-y-3">
                            {elements?.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-start gap-3 rounded-lg border border-slate-100 bg-[#f9fafc] px-4 py-3"
                                >
                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white">
                                        <Check size={14} strokeWidth={2.5} />
                                    </span>
                                    <p className="text-sm leading-6 text-slate-700 md:text-[15px]">
                                        {item.element_title}
                                    </p>
                                </li>
                            ))}
                        </ul>
                        <Link
                            href="/apply-now"
                            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-accent sm:w-fit"
                        >
                            Free Consultation
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ScholarshipSection;
