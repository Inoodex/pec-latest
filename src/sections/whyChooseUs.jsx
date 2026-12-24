"use client";
import Image from "next/image";
import { motion } from "motion/react";
import {
    Clock3,
    GraduationCap,
    Globe2,
    Headset,
    Sparkles,
    UsersRound,
} from "lucide-react";
import Heading from "@/components/heading";

const getSectionImage = (settings) => {
    const image = settings?.section_image || settings?.image;
    if (typeof image !== "string" || !image || image === "null") return null;
    if (/^https?:\/\//i.test(image)) {
        return image;
    }
    const siteUrl = (
        process.env.NEXT_PUBLIC_SITE_URL || "https://apps.peceduglobal.com"
    ).replace(/\/+$/, "");
    if (image.startsWith("/")) {
        return `${siteUrl}${image}`;
    }
    return `${siteUrl}/storage/${image}`;
};

const getFeatureIcon = (title = "") => {
    const normalizedTitle = title.toLowerCase();

    if (normalizedTitle.includes("priorit") || normalizedTitle.includes("process")) {
        return Clock3;
    }
    if (normalizedTitle.includes("global") || normalizedTitle.includes("recognition")) {
        return Globe2;
    }
    if (normalizedTitle.includes("team")) {
        return UsersRound;
    }
    if (normalizedTitle.includes("universit")) {
        return GraduationCap;
    }
    if (
        normalizedTitle.includes("personalized") ||
        normalizedTitle.includes("assistance")
    ) {
        return Headset;
    }

    return Sparkles;
};

export default function WhyChooseUs({ chooseUs }) {
    if (!chooseUs || !chooseUs.blocks || !chooseUs.blocks[0]) {
        return null;
    }

    const { section_title, section_description } = chooseUs.blocks[0];
    const features = chooseUs.blocks[0].elements || [];
    const sectionImage = getSectionImage(chooseUs.blocks[0].settings);
    return (
        <section className="relative w-full overflow-hidden bg-white px-4 py-14 sm:px-6 md:py-20 lg:px-8">
            <div className="absolute left-0 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-accent/5 blur-3xl" />
            <div className="relative z-10 mx-auto max-w-7xl">
                <Heading
                    title={chooseUs.title}
                    subtitle={section_title}
                    color={false}
                    titleClassName="!mb-3 !mt-3 !text-3xl !leading-tight md:!text-4xl"
                />
                <motion.div
                    initial={{
                        x: 50,
                        opacity: 0,
                    }}
                    transition={{
                        duration: 0.8,
                        delay: 0.2,
                    }}
                    whileInView={{
                        x: 0,
                        opacity: 1,
                    }}
                    className="mx-auto mb-8 max-w-6xl text-left text-[14px] leading-6 text-gray-600 prose max-w-none [&_p]:mb-4 [&_p]:mt-0 [&_p:last-child]:mb-0 sm:text-[15px] sm:leading-7"
                    dangerouslySetInnerHTML={{
                        __html: section_description,
                    }}
                />

                <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
                    <div className="flex flex-col justify-center gap-4">
                        {features.map((feature, index) => {
                            const FeatureIcon = getFeatureIcon(
                                feature.element_title,
                            );

                            return (
                            <motion.div
                                initial={{ opacity: 0, x: -100 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{
                                    duration: 0.4,
                                    delay: index * 0.08,
                                }}
                                key={feature.id}
                                className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-brand-primary/8 bg-white px-5 py-5 shadow-[0_10px_28px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent/30 hover:shadow-[0_16px_36px_rgba(15,23,42,0.13)]"
                            >
                                <div className="absolute right-0 top-0 h-16 w-16 -translate-y-1/2 translate-x-1/3 rounded-full bg-brand-accent/5" />
                            <div className="relative flex size-14 shrink-0 items-center justify-center rounded-xl border border-brand-accent/15 bg-[linear-gradient(135deg,#f1f7ff_0%,#eaf3fa_100%)] p-2.5 transition-transform duration-300 group-hover:scale-105">
                                <FeatureIcon
                                    aria-hidden="true"
                                    className="text-brand-primary"
                                    size={28}
                                    strokeWidth={1.8}
                                />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <h3 className="mb-1.5 text-base font-bold leading-snug text-brand-primary sm:text-lg">
                                        {feature.element_title}
                                    </h3>

                                    <div
                                        className="text-sm leading-6 text-gray-600 prose max-w-none prose-p:my-0"
                                        dangerouslySetInnerHTML={{
                                            __html: feature.element_body,
                                        }}
                                    />
                                </div>
                            </motion.div>
                            );
                        })}
                    </div>

                    <div className="relative flex items-center justify-center lg:justify-end">
                        <motion.div
                            initial={{ opacity: 0, x: 100 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{
                            duration: 0.6,
                                delay: 0.2,
                            }}
                        className="relative aspect-[6/5] w-full max-w-[600px] overflow-hidden rounded-[28px] border-8 border-white bg-white shadow-[0_20px_48px_rgba(15,23,42,0.16)] lg:max-w-full"
                        >
                            <Image
                                src={sectionImage || "/images/why-choose-us-illustration.png"}
                                alt="Students and advisors discussing study abroad"
                                className="object-cover"
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}
