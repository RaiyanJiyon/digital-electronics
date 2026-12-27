export const dynamic = "force-dynamic";

import PageCover from "@/components/shared/page-cover";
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
      <div className="mt-12">
        <PageCover prev="Smart Phones" next="Blogs" />
      </div>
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
