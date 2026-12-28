"use client";

import React from "react";
import BlogCard from "@/app/blog/components/blog-card";
import SearchWidget from "@/app/blog/components/search-widget";
import { Blog } from "@/app/types/types";

type Props = {
  blogs: Blog[];
  activeCategory?: string;
  children?: React.ReactNode; // sidebar widgets below the search
};

export default function BlogLayoutClient({ blogs, activeCategory, children }: Props) {
  const [query, setQuery] = React.useState("");

  const normalized = (s: string) => s.toLowerCase();
  const filtered = React.useMemo(() => {
    const q = normalized(query).trim();
    if (!q) return blogs;
    return blogs.filter((b) => {
      const inTitle = normalized(b.title).includes(q);
      const inExcerpt = normalized(b.excerpt ?? "").includes(q);
      const inAuthor = normalized(b.author ?? "").includes(q);
      const inCategory = normalized(b.category ?? "").includes(q);
      const inTags = (b.tags ?? []).some((t) => normalized(t).includes(q));
      return inTitle || inExcerpt || inAuthor || inCategory || inTags;
    });
  }, [blogs, query]);

  return (
    <div className="container px-4 mx-auto my-14">
      <h1 className="text-3xl font-bold mb-6">Technology Blog</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Blog Cards Section */}
      <div className="order-2 lg:order-1 grid min-w-0 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 lg:col-span-3">
        {filtered.length > 0 ? (
          filtered.map((blog) => <BlogCard key={blog._id} blog={blog} />)
        ) : (
          <div className="col-span-full text-center text-gray-500 py-10 border rounded-md">
            {activeCategory
              ? `No posts found in ${activeCategory}.`
              : `No posts found for "${query}".`}
          </div>
        )}
      </div>

      {/* Sidebar Section */}
      <div className="order-1 lg:order-2 space-y-6">
        <SearchWidget value={query} onChange={setQuery} onSubmit={() => {}} />
        {children}
      </div>
      </div>
    </div>
  );
}
