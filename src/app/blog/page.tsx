export const dynamic = "force-dynamic";

import BlogLayoutClient from "@/app/blog/components/blog-layout-client";
import CategoriesList from "@/app/blog/components/categories-list";
import ArchiveSection from "@/app/blog/components/archive-section";
import RecentPosts from "@/app/blog/components/recent-posts";
import { getBlogList } from "@/lib/blog-data";

interface BlogPageProps {
  searchParams: Promise<{ category?: string }>;
}

export const metadata: Metadata = {
  title: "Technology Blog | Digital Electronics",
  description: "Guides, product advice, and news about digital electronics.",
};

const BlogPage = async ({ searchParams }: BlogPageProps) => {
  const { category } = await searchParams;
  const blogs = await getBlogList();
  const categories = [...new Set(blogs.map((blog) => blog.category).filter(Boolean))].sort();
  const filteredBlogs = category
    ? blogs.filter((blog) => blog.category.toLowerCase() === category.toLowerCase())
    : blogs;

  return (
    <div>
      <BlogLayoutClient blogs={filteredBlogs} activeCategory={category}>
        <CategoriesList categories={categories} activeCategory={category} />
        <RecentPosts blogs={blogs} />
        <ArchiveSection />
      </BlogLayoutClient>
    </div>
  );
};

export default BlogPage;
import type { Metadata } from "next";
