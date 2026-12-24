import Image from "next/image";
import Heading from "./heading";

const aboutImage = "/images/about-image.png";

const OverviewSummary = ({ overviewSummary, imageOverride }) => {
    if (!overviewSummary) {
        return null;
    }

    const { section_title, section_description, settings } = overviewSummary;

    if (!section_title && !section_description) {
        return null;
    }

    // fallback image path
    const sectionImage =
        imageOverride || settings?.section_image || settings?.image || aboutImage;

    return (
        <section className="w-full bg-white px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <div
                className={`mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-2 ${
                    imageOverride ? "md:gap-28" : "md:gap-12"
                }`}
            >
                <div
                    className={`relative mx-auto flex min-h-72 w-full max-w-xl items-center justify-center sm:min-h-80 ${
                        imageOverride ? "md:min-h-[420px]" : ""
                    } ${
                        imageOverride ? "overflow-visible" : "overflow-hidden"
                    }`}
                >
                    <Image
                        src={sectionImage}
                        className={`object-contain ${
                            imageOverride ? "md:scale-110" : ""
                        }`}
                        alt={section_title || "Overview Section Image"}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        priority
                    />
                </div>

                <div className="w-full">
                    <Heading
                        color={false}
                        title={section_title}
                        titleClassName="!mx-0 !my-0 !w-full !text-left !text-3xl !leading-[1.2] md:!text-4xl"
                    />
                    <div
                        className="mt-5 max-w-xl text-base leading-7 text-gray-600
                                   [&_p]:mb-3 [&_p:last-child]:mb-0
                                   [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                                   [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                                   [&_li]:text-gray-600 [&_strong]:text-slate-900"
                        dangerouslySetInnerHTML={{
                            __html: section_description,
                        }}
                    />
                </div>
            </div>
        </section>
    );
};

export default OverviewSummary;
