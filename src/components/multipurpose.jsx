import Heading from "./heading";

const Multipurpose = ({ data }) => {
    if (!data) {
        return null;
    }

    // console.log("Multipurpose data:", data);

    const { section_title, section_description, elements = [] } = data;

    if (!section_title && !section_description && elements.length === 0) {
        return null;
    }

    return (
        <section className="relative overflow-hidden bg-white px-4 py-12 sm:px-6 md:py-16 lg:px-8">
            <svg
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-0 h-20 w-full text-brand-primary/12"
                viewBox="0 0 1440 100"
                preserveAspectRatio="none"
                fill="currentColor"
            >
                <path d="M0 66C180 20 340 94 520 52C700 10 860 86 1040 46C1220 6 1320 62 1440 34V100H0V66Z" />
            </svg>
            <div className="relative mx-auto max-w-6xl">
                <Heading
                    title={section_title}
                    paragraph={section_description}
                    color={false}
                    titleClassName="!mb-3 !mt-0 !text-2xl !leading-tight md:!text-3xl"
                />

                {elements.length > 0 && (
                    <div
                        className={`mt-8 grid gap-5 ${
                            elements.length === 1
                                ? "mx-auto max-w-3xl grid-cols-1"
                                : "grid-cols-1 md:grid-cols-2"
                        }`}
                    >
                        {elements.map((el) => {
                            const hasImage =
                                Array.isArray(el.image_paths) &&
                                el.image_paths.length > 0 &&
                                el.image_paths[0];
                            const imageUrl = hasImage
                                ? `${process.env.NEXT_PUBLIC_SITE_URL}/storage/${el.image_paths[0]}`
                                : null;

                            return (
                                <div
                                    key={el.id}
                                    className="group relative w-full overflow-hidden rounded-2xl border border-brand-primary/8 bg-[linear-gradient(145deg,#ffffff_0%,#f8fafc_100%)] px-5 py-6 shadow-[0_8px_26px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent/25 hover:shadow-[0_14px_34px_rgba(15,23,42,0.12)] sm:px-7"
                                >
                                    <div className="absolute right-0 top-0 h-20 w-20 -translate-y-1/2 translate-x-1/3 rounded-full bg-brand-accent/6" />
                                    <div
                                        className={
                                            imageUrl
                                                ? "relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12"
                                                : ""
                                        }
                                    >
                                        <div
                                            className={
                                                imageUrl
                                                    ? "w-full lg:col-span-8"
                                                    : "relative w-full"
                                            }
                                        >
                                            <h2 className="mb-3 text-lg font-bold leading-snug text-brand-primary sm:text-xl">
                                                {el.element_title}
                                            </h2>
                                            <div className="mb-5 h-1 w-12 rounded-full bg-brand-accent/80 transition-all duration-300 group-hover:w-16" />
                                            <div
                                                className="text-[15px] leading-7 text-gray-600
                                                           [&_ul]:my-2 [&_ul]:space-y-2 [&_ul]:pl-0
                                                           [&_ol]:my-2 [&_ol]:space-y-2 [&_ol]:pl-5
                                                           [&_li]:relative [&_li]:pl-5 [&_li]:text-gray-700
                                                           [&_ul_li]:before:absolute [&_ul_li]:before:left-0 [&_ul_li]:before:top-[10px] [&_ul_li]:before:size-1.5 [&_ul_li]:before:rounded-full [&_ul_li]:before:bg-brand-accent
                                                           [&_strong]:text-slate-900"
                                                dangerouslySetInnerHTML={{
                                                    __html: el.element_body,
                                                }}
                                            />
                                        </div>
                                        {imageUrl && (
                                            <div className="lg:col-span-4 w-full overflow-hidden rounded-2xl relative shadow-md aspect-4/3 max-h-80">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={imageUrl}
                                                    alt={
                                                        el.element_title ||
                                                        "Image"
                                                    }
                                                    className="w-full h-full object-cover rounded-2xl transition-transform duration-500 hover:scale-105"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Multipurpose;
