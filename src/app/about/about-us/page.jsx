import { getAboutData, getHomeData } from "@/apis/getData";
import Heading from "@/components/heading";
import AboutHero from "@/sections/about/aboutHero";
import OurMissionVision from "@/sections/about/ourMissionVision";
import WhyChooseUs from "@/sections/whyChooseUs";
import Image from "next/image";

const getValueItems = (html = "") => {
    const paragraphs = html.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [];

    return paragraphs
        .map((paragraph) =>
            paragraph
                .replace(/<[^>]+>/g, " ")
                .replace(/&nbsp;/gi, " ")
                .replace(/&amp;/gi, "&")
                .replace(/&ndash;/gi, "–")
                .replace(/&mdash;/gi, "—")
                .replace(/\s+/g, " ")
                .replace(/^\s*[*•]\s*/, "")
                .trim(),
        )
        .filter(Boolean)
        .map((item) => {
            const separatorIndex = item.search(/\s+[–—]\s+/);
            if (separatorIndex === -1) {
                return { title: item, description: "" };
            }

            return {
                title: item.slice(0, separatorIndex).trim(),
                description: item
                    .slice(separatorIndex)
                    .replace(/^\s*[–—]\s*/, "")
                    .trim(),
            };
        });
};

const AboutUs = async () => {
    const { data } = await getAboutData("about", 60);
    const { home } = await getHomeData("home", 60);
    const ourValues = data.blocks.find(
        (block) => block.block_type === "our-values",
    );
    const elements = ourValues?.elements || [];
    return (
        <div>
            <AboutHero heroData={data.blocks} />
            <OurMissionVision missionVisionData={data.blocks} />
            <WhyChooseUs chooseUs={home.why_choose_us} />

            {elements.length > 0 && (
                <section className="bg-white px-4 py-12 sm:px-6 lg:px-8 md:py-16">
                    <div className="mx-auto max-w-6xl">
                        <Heading
                            title={ourValues?.section_title || "Our Values"}
                            paragraph={ourValues?.section_description}
                            color={false}
                            titleClassName="!my-3 !text-3xl !leading-tight"
                        />

                        <div className="mt-8 grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                            {elements.map((value) => (
                                <article
                                    key={value.id}
                                    className="relative flex min-h-72 flex-col justify-center overflow-hidden rounded-2xl border border-brand-primary/10 bg-[linear-gradient(145deg,#ffffff_0%,#f8fafc_100%)] px-5 py-6 shadow-[0_10px_32px_rgba(15,23,42,0.09)] sm:px-7"
                                >
                                    <div className="absolute right-0 top-0 h-24 w-24 -translate-y-1/3 translate-x-1/3 rounded-full bg-brand-accent/8" />
                                    <h2 className="relative mb-5 max-w-lg text-xl font-bold leading-[1.35] text-brand-primary sm:text-[22px]">
                                        {value.section_title ||
                                            value.element_title}
                                    </h2>

                                    {(() => {
                                        const valueItems = getValueItems(
                                            value.section_description ||
                                                value.element_body ||
                                                "",
                                        );

                                        return valueItems.length > 0 ? (
                                            <div className="relative space-y-2">
                                                {valueItems.map((item, index) => (
                                                    <div
                                                        key={`${item.title}-${index}`}
                                                        className="group flex items-start gap-3 rounded-xl px-2 py-2 transition-colors duration-200 hover:bg-white"
                                                    >
                                                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-brand-accent/20 bg-brand-accent/10 text-sm font-bold text-brand-accent">
                                                            ✓
                                                        </span>
                                                        <p className="min-w-0 text-[14px] leading-6 text-gray-700 sm:text-[15px]">
                                                            <span className="font-bold text-brand-primary underline decoration-brand-accent/55 decoration-2 underline-offset-3">
                                                                {item.title}
                                                            </span>
                                                            {item.description && (
                                                                <>
                                                                    {" "}
                                                                    <span className="text-brand-accent">
                                                                        —
                                                                    </span>{" "}
                                                                    {item.description}
                                                                </>
                                                            )}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div
                                                className="prose relative max-w-none text-[15px] leading-6 text-gray-700 prose-p:my-1"
                                                dangerouslySetInnerHTML={{
                                                    __html:
                                                        value.section_description ||
                                                        value.element_body ||
                                                        "",
                                                }}
                                            />
                                        );
                                    })()}
                                </article>
                            ))}
                            <div className="relative min-h-72 overflow-hidden rounded-xl shadow-[0_5px_20px_rgba(15,23,42,0.10)]">
                                <Image
                                    src={"/images/our-values-illustration.png"}
                                    alt="Our values illustrated by an education support team"
                                    fill
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default AboutUs;
