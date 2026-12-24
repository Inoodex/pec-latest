"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { CalendarDays } from "lucide-react";

export default function Blog({ blog, index = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className="group relative z-0 mx-auto h-full w-full max-w-[270px] hover:z-20"
        >
            <Link
                href={`/blogs/${blog?.slug}`}
                className="group/card flex h-full min-h-[410px] flex-col overflow-hidden rounded-[14px] border border-white/90 bg-white shadow-[0_18px_42px_-26px_rgba(15,53,103,0.52)] ring-1 ring-brand-primary/[0.04] transition-[transform,scale,box-shadow,border-color] duration-500 ease-in-out hover:z-20 hover:scale-[1.06] hover:-translate-y-2 hover:border-brand-primary/15 hover:shadow-[0_28px_60px_-30px_rgba(15,53,103,0.68)]"
            >
                <div className="relative aspect-[16/10] shrink-0 overflow-hidden">
                    <Image
                        src={
                            blog?.featured_image
                                ? process.env.NEXT_PUBLIC_SITE_URL + blog.featured_image
                                : "/logo/logo.png"
                        }
                        alt={blog?.featured_image_alt || "blog image"}
                        className="object-cover transition-[transform,scale] duration-700 ease-in-out group-hover/card:scale-[1.03]"
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 310px"
                    />
                </div>
                <div className="flex min-h-0 flex-1 flex-col px-5 pb-5 pt-4">
                    <h3 className="min-h-[44px] line-clamp-2 text-[16px] font-bold leading-[22px] text-foreground transition-colors duration-300 group-hover/card:text-brand-primary">
                        {blog?.title}
                    </h3>

                    <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-gray-500">
                        <CalendarDays size={14} className="text-brand-primary" />
                        {blog?.published_at}
                    </div>

                    {blog?.excerpt && (
                        <p className="mt-3 line-clamp-3 text-[12px] leading-5 text-gray-600">
                            {blog.excerpt}
                        </p>
                    )}

                    <div className="mt-auto flex w-full items-center justify-center rounded-md border-2 border-brand-primary/90 py-2.5 text-[12px] font-medium text-[#10182b] transition-[background-color,color,border-color] duration-500 group-hover/card:border-brand-primary group-hover/card:bg-brand-primary group-hover/card:text-white">
                        Read More
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
