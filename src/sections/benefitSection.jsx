"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import Heading from "@/components/heading";

const BenefitsSection = () => {
    const [allPagesData, setAllPagesData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllPromotionalPages = async () => {
            try {
                // Fetch all 4 pages
                const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
                const baseUrl = `${siteUrl}${process.env.NEXT_PUBLIC_BASE_URL}`;
                const pageUrls = [
                    `${baseUrl}/pages/promotional-page-1`,
                    `${baseUrl}/pages/promotional-page-2`,
                    `${baseUrl}/pages/promotional-page-3`,
                    `${baseUrl}/pages/promotional-page-4`,
                ];

                const fetchPromises = pageUrls.map(url =>
                    fetch(url).then(res => res.json())
                );

                const results = await Promise.all(fetchPromises);

                const processedData = results.map((data, index) => {
                    const pageData = data?.data;
                    if (!pageData) return null;

                    const offerBlock = pageData?.blocks?.find(
                        (block) => block.block_type === "offer-summary"
                    );

                    const resolveImage = (img) => {
                        if (!img || img === "null") return null;
                        if (img.startsWith("http")) return img;
                        return `${process.env.NEXT_PUBLIC_SITE_URL}${img}`;
                    };
                    const pageImage = resolveImage(pageData.image || pageData.featured_image || pageData.thumbnail || null);

                    if (offerBlock) {
                        const hasContent = offerBlock.section_description &&
                            offerBlock.section_description.replace(/<[^>]*>/g, '').trim().length > 0;
                        const hasImage = offerBlock?.settings?.section_image;

                        if (!hasContent && !hasImage && !pageImage) return null;
                    }

                    return {
                        id: pageData.id || `page-${index + 1}`,
                        slug: pageData.slug || `promotional-page-${index + 1}`,
                        title: pageData.title || `Promotional Page ${index + 1}`,
                        section_title: offerBlock?.section_title || pageData.title || "What We Offer For You",
                        section_description: offerBlock?.section_description || "",
                        section_image: resolveImage(offerBlock?.settings?.section_image) || pageImage || null,
                        blocks: pageData.blocks || [],
                    };
                });

                const filteredData = processedData.filter(item => item !== null);
                setAllPagesData(filteredData);

            } catch (error) {
                console.error("Failed to fetch promotional data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllPromotionalPages();
    }, []);

    // Show loading state
    if (loading) {
        return (
            <section className="lg:py-20 py-10 px-4 bg-foreground text-brand-contrast min-h-[400px] flex items-center justify-center">
                <div className="text-white/50 text-center">
                    <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p>Loading...</p>
                </div>
            </section>
        );
    }

    // If no data, don't render the section
    if (allPagesData.length === 0) {
        return null;
    }

    const getPlainText = (html) => {
        if (!html) return "";
        return html
            .replace(/<[^>]*>/g, " ")
            .replace(/[✔✅☑✓]\uFE0F?\s*/gu, ", ")
            .replace(/:\s*,\s*/g, ": ")
            .replace(/\|\s*,\s*/g, " | ")
            .replace(/\s*\+\s*many more/gi, " and many more")
            .replace(/\s*,\s*/g, ", ")
            .replace(/\s+/g, " ")
            .trim();
    };

    return (
        <section className="roboto-section relative overflow-hidden bg-foreground px-4 py-12 text-brand-contrast lg:py-20">
            <div className="pointer-events-none absolute left-[-80px] top-16 h-56 w-56 rounded-full bg-brand-primary/[0.04] blur-3xl" />
            <div className="pointer-events-none absolute right-[-80px] bottom-16 h-56 w-56 rounded-full bg-brand-accent/[0.05] blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                <Heading
                    title="Explore Our Programs"
                    paragraph="Discover study abroad opportunities across multiple countries"
                    color={true}
                />
            </div>
            <div className="relative mx-auto mt-12 grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {allPagesData.map((pageData, idx) => (
                    <motion.div
                        key={pageData.id || idx}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.55,
                            delay: idx * 0.08,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        viewport={{ once: true }}
                        className="group relative z-0 mx-auto flex w-full max-w-[300px] flex-col overflow-hidden rounded-[10px] border border-gray-100 bg-white shadow-[0_18px_45px_-24px_rgba(15,53,103,0.55)] transition duration-500 hover:z-20 hover:-translate-y-2 hover:scale-[1.25] hover:shadow-[0_34px_80px_-34px_rgba(0,22,84,0.65)]"
                    >
                        <div className="relative h-[190px] w-full overflow-hidden">
                            {pageData.section_image ? (
                                <Image
                                    src={pageData.section_image}
                                    alt={pageData.section_title || pageData.title}
                                    fill
                                    sizes="(max-width: 640px) 280px, (max-width: 1024px) 50vw, 280px"
                                    className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-secondary to-brand-muted" />
                            )}
                        </div>

                        <div className="relative flex flex-1 flex-col px-5 pb-5 pt-12 text-center">
                            <div className="absolute left-1/2 top-0 h-20 w-20 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[5px] border-white bg-white shadow-[0_8px_22px_-12px_rgba(15,53,103,0.6)] transition-[transform,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[58%] group-hover:shadow-[0_12px_28px_-14px_rgba(15,53,103,0.75)]">
                                <Image
                                    src="/logo/pecedu.webp"
                                    alt="PEC EDU Global"
                                    fill
                                    sizes="80px"
                                    className="object-contain p-2"
                                />
                            </div>

                            <h3 className="min-h-[28px] text-lg font-medium leading-6 tracking-[0.01em] text-[#10182b]">
                                {pageData.section_title || pageData.title}
                            </h3>

                            {pageData.section_description && (
                                <p className="mt-2 line-clamp-5 text-[13px] font-normal leading-5 text-gray-600">
                                    {getPlainText(pageData.section_description)}
                                </p>
                            )}

                            <Link
                                href={`/promotional/${pageData.slug}`}
                                className="mt-auto flex w-full items-center justify-center rounded-md border-2 border-brand-primary/90 bg-transparent py-3 text-sm font-medium text-[#10182b] transition-[background-color,color,border-color,box-shadow,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-primary hover:text-white group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white group-hover:shadow-[0_12px_28px_-14px_rgba(37,99,235,0.75)]"
                            >
                                Explore
                            </Link>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
};

export default BenefitsSection;
