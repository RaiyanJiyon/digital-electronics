import { Blog } from "@/app/types/types";
import Image from "next/image";
import Link from "next/link";
import React from "react";

// Update the interface
interface BlogCardTypes {
  blog: Blog; // No more nested `data` field!
}

const BlogCard: React.FC<BlogCardTypes> = ({ blog }) => {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg bg-white shadow-md">
      <Link
        href={`/blog/${blog._id}`}
        className="relative block h-48 w-full shrink-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
        aria-label={`Read ${blog.title}`}
      >
        <Image
          className="object-cover transition-transform duration-300 hover:scale-105"
          src={blog.coverImage?.trim() || "/placeholder.svg?height=200&width=400"}
          alt={`${blog.title} image`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="mb-2 min-h-14 text-xl font-bold leading-7 tracking-tight text-gray-900 line-clamp-2 transition-colors hover:text-red-500">
          <Link href={`/blog/${blog._id}`}>{blog?.title}</Link>
        </h2>
        <p className="mb-4 min-h-[3.75rem] text-sm leading-5 text-gray-600 line-clamp-3">
          {blog?.excerpt}
        </p>
        <div className="mt-auto flex items-center justify-between text-xs text-gray-500">
          <span>{blog?.date}</span>
          <span>{blog?.readTime}</span>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;
