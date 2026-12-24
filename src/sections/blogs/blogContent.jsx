"use client";

import { motion } from "motion/react";
import {
    CalendarDays,
    ChevronRight,
    Clock,
    Share2,
    Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
    FaFacebook,
    FaLinkedin,
    FaTelegram,
    FaTwitter,
    FaWhatsapp,
} from "react-icons/fa";

export default function BlogContent({ blogDetails, allBlogs }) {
    const blog = blogDetails?.data;
    const fullBlog = allBlogs?.find((b) => b.slug === blog?.slug) || {};
    const content = blog?.content || fullBlog?.content || "";
    const currentUrl = `https://www.peceduglobal.com/blogs/${blog?.slug}`;
    const readTime = Math.ceil(content.split(/\s+/).length / 200) || 1;
    const recentPosts = allBlogs
        ?.filter((item) => item.slug !== blog?.slug)
        .slice(0, 4) || [];

    const getImageUrl = (path, fallback = "/logo.png") => {
        if (!path) return fallback;
        if (/^https?:\/\//i.test(path)) return path;
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
        return path.startsWith("/") ? `${siteUrl}${path}` : `${siteUrl}/${path}`;
    };

    const renderContent = (text) => {
        if (!text) return <p className="text-gray-500 italic">No content available.</p>;

        const isHtml = /<[a-z][\s\S]*>/i.test(text);
        
        if (isHtml) {
            return (
                <div
                className="blog-rich-content prose prose-lg max-w-none prose-headings:text-[#18233c] prose-p:text-[#4e5b70] prose-p:leading-8 prose-li:text-[#4e5b70] prose-strong:text-brand-primary prose-a:text-brand-primary prose-img:rounded-2xl prose-img:shadow-lg"
                    dangerouslySetInnerHTML={{ __html: text }}
                />
            );
        }

        const blocks = text.split(/\n\n+/);
        const elements = [];
        let listBuffer = [];
        let listType = null;

        const flushList = (key) => {
            if (listBuffer.length > 0) {
                const Tag = listType === "ol" ? "ol" : "ul";
                elements.push(
                    <Tag key={key} className={`${listType === "ol" ? "list-decimal" : "list-disc"} space-y-2 my-6 pl-6`}>
                        {listBuffer.map((item, i) => (
                            <li key={i} className="text-gray-700 leading-relaxed">{item}</li>
                        ))}
                    </Tag>
                );
                listBuffer = [];
                listType = null;
            }
        };

        blocks.forEach((block, i) => {
            const lines = block.trim().split("\n").map(l => l.trim()).filter(Boolean);
            if (lines.length === 0) return;
            
            const firstLine = lines[0] || "";

            if (lines.every(l => l.startsWith("* ") || l.startsWith("- "))) {
                listType = "ul";
                lines.forEach(l => listBuffer.push(l.replace(/^[*-]\s/, "")));
                return;
            }

            if (lines.every(l => /^\d+[.)]\s/.test(l))) {
                listType = "ol";
                lines.forEach(l => listBuffer.push(l.replace(/^\d+[.)]\s/, "")));
                return;
            }

            flushList(`list-${i}`);

            if (firstLine.startsWith("### ")) {
                elements.push(<h3 key={i} className="text-xl font-bold text-gray-800 mt-8 mb-4">{firstLine.replace(/^###\s/, "")}</h3>);
                if (lines.length > 1) {
                    elements.push(<p key={`${i}-p`} className="text-gray-700 leading-8 mb-5 text-lg">{lines.slice(1).join(" ")}</p>);
                }
            } else if (firstLine.startsWith("## ")) {
                elements.push(<h2 key={i} className="text-2xl font-bold text-gray-800 mt-10 mb-5 border-l-4 border-brand-primary pl-4">{firstLine.replace(/^##\s/, "")}</h2>);
                if (lines.length > 1) {
                    elements.push(<p key={`${i}-p`} className="text-gray-700 leading-8 mb-5 text-lg">{lines.slice(1).join(" ")}</p>);
                }
            } else if (firstLine.startsWith("# ")) {
                elements.push(<h1 key={i} className="text-3xl font-bold text-gray-800 mt-12 mb-6">{firstLine.replace(/^#\s/, "")}</h1>);
                if (lines.length > 1) {
                    elements.push(<p key={`${i}-p`} className="text-gray-700 leading-8 mb-5 text-lg">{lines.slice(1).join(" ")}</p>);
                }
            } else if (firstLine.startsWith("> ")) {
                elements.push(
                    <blockquote key={i} className="border-l-4 border-brand-primary pl-6 py-4 my-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-r-xl">
                        <p className="text-gray-700 italic text-lg">{firstLine.replace(/^>\s/, "")}</p>
                        {lines.slice(1).map((line, idx) => (
                            <p key={`${i}-q-${idx}`} className="text-gray-700 italic text-lg mt-2">{line}</p>
                        ))}
                    </blockquote>
                );
            } else if (firstLine.startsWith("**") && firstLine.endsWith("**")) {
                elements.push(<h4 key={i} className="text-lg font-bold text-gray-800 mt-6 mb-3">{firstLine.replace(/\*\*/g, "")}</h4>);
                if (lines.length > 1) {
                    elements.push(<p key={`${i}-p`} className="text-gray-700 leading-8 mb-5 text-lg">{lines.slice(1).join(" ")}</p>);
                }
            } else if (/^\d+[.)]\s/.test(firstLine)) {
                elements.push(<h3 key={i} className="text-xl font-bold text-gray-800 mt-8 mb-3">{firstLine}</h3>);
                if (lines.length > 1) {
                    elements.push(<p key={`${i}-p`} className="text-gray-700 leading-8 mb-5 text-lg">{lines.slice(1).join(" ")}</p>);
                }
            } else {
                elements.push(<p key={i} className="text-gray-700 leading-8 mb-5 text-lg">{lines.join(" ")}</p>);
            }
        });
        flushList("list-end");

        return elements;
    };

    const shareLinks = [
        {
            Icon: FaFacebook,
            color: "hover:bg-[#1877F2]",
            label: "Facebook",
            url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`
        },
        {
            Icon: FaTwitter,
            color: "hover:bg-[#000000]",
            label: "Twitter",
            url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(blog?.title || '')}`
        },
        {
            Icon: FaLinkedin,
            color: "hover:bg-[#0A66C2]",
            label: "LinkedIn",
            url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`
        },
        {
            Icon: FaWhatsapp,
            color: "hover:bg-[#25D366]",
            label: "WhatsApp",
            url: `https://api.whatsapp.com/send?text=${encodeURIComponent(blog?.title || '')} - ${encodeURIComponent(currentUrl)}`
        },
        {
            Icon: FaTelegram,
            color: "hover:bg-[#0088CC]",
            label: "Telegram",
            url: `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(blog?.title || '')}`
        }
    ];

    return (
        <section className="roboto-section min-h-screen bg-[#f4f7fb]">
            <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-32 sm:px-6 sm:pt-36 lg:px-8 lg:pb-24 lg:pt-40">
                <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-[13px] text-slate-500 sm:mb-9">
                    <Link href="/" className="transition hover:text-brand-primary">Home</Link>
                    <ChevronRight size={14} className="text-slate-400" />
                    <Link href="/blogs" className="transition hover:text-brand-primary">Blogs</Link>
                    <ChevronRight size={14} className="text-slate-400" />
                    <span className="max-w-[220px] truncate font-semibold text-brand-primary">
                        {blog?.title || "Blog Post"}
                    </span>
                </nav>

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10 xl:grid-cols-[minmax(0,760px)_300px]">
                    <motion.article
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: "easeOut" }}
                        className="min-w-0"
                    >
                        {blog?.category?.name && (
                            <span className="mb-4 inline-flex items-center rounded-full bg-[#edf2fb] px-4 py-2 text-sm font-semibold text-[#4d648b]">
                                {blog.category.name}
                            </span>
                        )}

                        <h1 className="mb-5 max-w-[760px] text-[36px] font-bold leading-[1.12] tracking-[-0.02em] text-[#172445] sm:text-[46px] lg:text-[52px]">
                            {blog?.title}
                        </h1>

                        {blog?.excerpt && (
                            <p className="mb-6 max-w-[760px] text-[15px] leading-7 text-[#596780] sm:text-[17px]">
                                {blog.excerpt}
                            </p>
                        )}

                        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#dde4ef] py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white shadow-sm">
                                    {blog?.author?.name?.charAt(0) || "P"}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#263550]">
                                        {blog?.author?.name || "PECEDU Team"}
                                    </p>
                                    <p className="mt-0.5 text-xs font-medium text-slate-500">Study abroad expert</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                <span className="flex items-center gap-1.5">
                                    <CalendarDays size={14} className="text-[#5d7298]" />
                                    {blog?.published_at}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock size={14} className="text-[#5d7298]" />
                                    {readTime} min read
                                </span>
                            </div>
                        </div>

                        {blog?.featured_image && (
                            <div className="relative mb-8 h-64 overflow-hidden rounded-[20px] bg-slate-200 shadow-[0_16px_40px_-24px_rgba(30,48,82,0.35)] sm:h-80 lg:h-[390px]">
                                <Image
                                    src={getImageUrl(blog.featured_image)}
                                    alt={blog?.featured_image_alt || blog?.title || "Blog article"}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 100vw, 760px"
                                    priority
                                />
                            </div>
                        )}

                        <div className="rounded-[20px] border border-[#edf0f5] bg-white px-5 py-6 shadow-[0_12px_35px_-28px_rgba(30,48,82,0.5)] sm:px-8 sm:py-8 lg:px-10 lg:py-10">
                            <article className="blog-rich-content prose prose-lg max-w-none">
                                {content ? renderContent(content) : (
                                    <p className="italic text-slate-500">No content available.</p>
                                )}
                            </article>

                            {blog?.meta?.keyword && (
                                <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-[#edf0f5] pt-7">
                                    <span className="mr-1 flex items-center gap-1.5 text-sm font-bold text-[#263550]">
                                        <Tag size={16} className="text-brand-primary" /> Tags:
                                    </span>
                                    {blog.meta.keyword.split(",").slice(0, 6).map((tag, i) => (
                                        <span key={i} className="rounded-full border border-[#dfe5ef] bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-[#66738a]">
                                            #{tag.trim()}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="mt-8 flex items-center justify-between border-t border-[#edf0f5] pt-6">
                                <span className="flex items-center gap-2 text-sm font-bold text-[#263550]">
                                    <Share2 size={18} className="text-brand-primary" /> Share
                                </span>
                                <div className="flex gap-2">
                                    {shareLinks.map(({ Icon, color, label, url }) => (
                                        <a
                                            key={label}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Share on ${label}`}
                                            className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#dde4ef] bg-white text-[#66738a] transition ${color} hover:border-transparent hover:text-white`}
                                        >
                                            <Icon size={15} />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.article>

                    <aside className="space-y-6 lg:sticky lg:top-32">
                        {recentPosts.length > 0 && (
                            <div className="rounded-[18px] border border-[#edf0f5] bg-white p-5 shadow-[0_12px_35px_-26px_rgba(30,48,82,0.45)]">
                                <h3 className="mb-5 flex items-center gap-2 text-[17px] font-bold text-[#263550]">
                                    <Clock size={18} className="text-brand-primary" />
                                    Recent Posts
                                </h3>
                                <div className="space-y-4">
                                    {recentPosts.map((item) => (
                                        <Link
                                            href={`/blogs/${item.slug}`}
                                            key={item.id}
                                            className="group grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3"
                                        >
                                            <div className="relative h-[64px] w-[64px] overflow-hidden rounded-[10px] bg-slate-100">
                                                <Image
                                                    src={getImageUrl(item.featured_image)}
                                                    alt={item.featured_image_alt || item.title || "Blog"}
                                                    fill
                                                    className="object-cover transition duration-300 group-hover:scale-[1.05]"
                                                    sizes="64px"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="line-clamp-2 text-[13px] font-bold leading-[1.35] text-[#263550] transition group-hover:text-brand-primary">
                                                    {item.title}
                                                </h4>
                                                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                                                    <CalendarDays size={11} />
                                                    {item.published_at}
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {blog?.category?.name && (
                            <div className="rounded-[18px] border border-[#edf0f5] bg-white p-5 shadow-[0_12px_35px_-26px_rgba(30,48,82,0.45)]">
                                <h3 className="mb-4 flex items-center gap-2 text-[17px] font-bold text-[#263550]">
                                    <Tag size={18} className="text-brand-primary" />
                                    Categories
                                </h3>
                                <div className="flex items-center justify-between rounded-[10px] border border-[#edf0f5] px-3 py-3">
                                    <span className="flex items-center gap-2 text-sm font-semibold text-[#4f5d74]">
                                        <span className="h-2 w-2 rounded-full bg-brand-primary" />
                                        {blog.category.name}
                                    </span>
                                    <span className="rounded-full bg-[#edf2fb] px-2.5 py-1 text-xs font-bold text-brand-primary">
                                        {allBlogs?.filter((b) => b.category?.name === blog.category.name).length || 1}
                                    </span>
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </section>
    );
}