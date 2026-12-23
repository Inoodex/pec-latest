import Blog from "@/components/blog";
import Heading from "@/components/heading";
import Link from "next/link";

export default async function BlogsSection({ blogs = [] }) {
  return (
    <section className="relative w-full overflow-hidden px-4 py-14 md:py-16">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/blog-background.png')" }}
      />
      <div className="absolute inset-0 bg-white/35" />

      <section className="relative mx-auto max-w-7xl">
        <Heading
          subtitle="Blogs & News"
          title="Today's News & "
          highlight="Updates"
          paragraph="Catch up on today’s latest news, important
                              updates, and announcements everything you need to
                              stay informed."
          color={false}
        />
        <section className="mx-auto mt-8 grid max-w-[860px] grid-cols-1 gap-5 px-2 sm:grid-cols-2 lg:grid-cols-3">
          {blogs?.slice(0, 3).map((blog) => (
            <Blog key={blog.id} blog={blog} />
          ))}
        </section>
        <div className="mt-8 flex justify-center">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-3 rounded-lg bg-brand-accent px-7 py-3 text-sm font-semibold text-brand-contrast shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-brand-primary"
          >
            View All Blogs
            <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#102d73]">
              →
            </span>
          </Link>
        </div>
      </section>
    </section>
  );
}
