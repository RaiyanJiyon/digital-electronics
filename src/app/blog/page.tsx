export const dynamic = "force-dynamic";

import BlogLayoutClient from "@/app/blog/components/blog-layout-client";
import CategoriesList from "@/app/blog/components/categories-list";
import ArchiveSection from "@/app/blog/components/archive-section";
import RecentPosts from "@/app/blog/components/recent-posts";
import { getBlogList } from "@/lib/blog-data";

export const metadata: Metadata = {
  title: "Technology Blog | Digital Electronics",
  description: "Guides, product advice, and news about digital electronics.",
};

const BlogPage = async () => {
  const blogs = await getBlogList();

  return (
    <div>
      <BlogLayoutClient blogs={blogs}>
        <CategoriesList />
        <RecentPosts blogs={blogs} />
        <ArchiveSection />
      </BlogLayoutClient>
    </div>
  );
};

export default BlogPage;
import type { Metadata } from "next";
