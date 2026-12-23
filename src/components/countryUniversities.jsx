"use client";
import Link from "next/link";
import Image from "next/image";
import Heading from "./heading";
import { getUniversitiesByCountry } from "@/apis/getUniversitiesByCountry";
import { useEffect, useState } from "react";

const CountryUniversities = ({ universities, countryID, countryObject }) => {
    const [apiUniversities, setApiUniversities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const run = async function () {
            try {
                if (!countryID?.id) {
                    setLoading(false);
                    return;
                }
                const res = await getUniversitiesByCountry(countryID?.id);
                // Support both { data: { data: [] } } and { data: [] }
                const list = res?.data?.data || res?.data || [];
                setApiUniversities(list);
            } catch (e) {
                console.error("Error fetching universities:", e);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [countryID?.id]);

    const { section_title, section_description, elements } = universities || {};
    const apiUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
    const getImageUrl = (image) => {
        if (!image) return "";
        if (image.startsWith("http://") || image.startsWith("https://")) {
            return image;
        }
        if (image.startsWith("/")) {
            return `${apiUrl}${image}`;
        }
        return `${apiUrl}/storage/${image}`;
    };
    const cards =
        apiUniversities.length > 0
            ? apiUniversities.map((uni, index) => ({
                  id: uni.id || index,
                  name: uni.name,
                  location: uni.location,
                  countryName: uni.country?.name,
                  description: uni.description,
                  image: getImageUrl(uni.banner),
                  href: uni.website || "#",
              }))
            : (elements || []).map((uni, index) => ({
                  id: uni.id || index,
                  name: uni.element_title || uni.name,
                  location: uni.location,
                  countryName: countryObject?.name,
                  description:
                      uni.element_body ||
                      uni.description ||
                      "Explore this university and discover study opportunities.",
                  image: getImageUrl(uni.image_paths?.[0]),
                  href: uni.link_url || uni.url || "#",
              }));

    return (
        <section className="bg-[#f6f8fc]">
            <section className="max-w-7xl md:py-20 py-10 mx-auto lg:px-6 px-4">
                <Heading
                    title={
                        section_title ||
                        "We're proud to partner with Top Universities"
                    }
                    paragraph={section_description}
                    color={false}
                    titleClassName="!mb-3 !mt-0 !text-3xl !leading-tight md:!text-4xl"
                />

                {loading && (
                    <p className="text-center text-gray-500 mt-12">
                        Loading universities...
                    </p>
                )}

                {!loading &&
                    apiUniversities.length === 0 &&
                    (elements || []).length === 0 && (
                        <p className="text-center text-gray-500 mt-12">
                            No universities found for this country yet.
                        </p>
                    )}

                <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {cards.map((uni) => (
                        <article
                            key={uni.id}
                            className="group flex h-full min-h-[430px] origin-center flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] transition-all duration-400 ease-out hover:z-20 hover:-translate-y-3 hover:scale-[1.18] hover:border-brand-accent/40 hover:shadow-[0_28px_55px_rgba(15,23,42,0.22)]"
                        >
                            <div className="relative h-52 shrink-0 overflow-hidden bg-brand-primary">
                                {uni.image ? (
                                    <Image
                                        src={uni.image}
                                        alt={uni.name || "University"}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#102d66_0%,#1e4c99_100%)] px-6 text-center">
                                        <span className="text-lg font-bold text-white">
                                            {uni.name}
                                        </span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_48%,rgba(7,24,57,0.38)_100%)]" />
                                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-brand-primary shadow-sm">
                                    Top University
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col px-5 pb-5 pt-5">
                                <h3 className="line-clamp-2 min-h-14 text-[19px] font-bold leading-[1.35] text-[#172033] transition-colors duration-300 group-hover:text-brand-primary">
                                    {uni.name}
                                </h3>

                                {(uni.location || uni.countryName) && (
                                    <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
                                        <span className="size-1.5 rounded-full bg-brand-accent" />
                                        {[uni.location, uni.countryName]
                                            .filter(Boolean)
                                            .join(", ")}
                                    </p>
                                )}

                                {uni.description && (
                                    <div
                                        className="mt-4 line-clamp-3 text-sm leading-6 text-gray-600 [&_*]:m-0 [&_*]:text-sm [&_*]:leading-6"
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                typeof uni.description ===
                                                "string"
                                                    ? uni.description
                                                    : "",
                                        }}
                                    />
                                )}

                                <div className="mt-auto pt-5">
                                    <Link
                                        href={uni.href}
                                        target={
                                            uni.href &&
                                            uni.href !== "#"
                                                ? "_blank"
                                                : "_self"
                                        }
                                        rel="noopener noreferrer"
                                        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-primary/60 bg-white text-sm font-bold text-brand-primary transition-all duration-300 group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white"
                                    >
                                        Explore University
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </section>
    );
};

export default CountryUniversities;
