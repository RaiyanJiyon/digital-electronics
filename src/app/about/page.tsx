export const dynamic = "force-static"; // 🧊 Opt into SSG

import AboutCard from "@/app/about/components/about-card";
import FeaturesSection from "@/app/about/components/features-section";
import HeroSection from "@/app/about/components/hero-section";
import Testimonials from "@/app/about/components/testimonials";
import React from "react";

export default function AboutPage () {
  return (
    <div>
      <div>
        <HeroSection />
      </div>
      <div>
        <AboutCard />
      </div>
      <div className="mt-10">
        <FeaturesSection />
      </div>
      <div className="my-10">
        <Testimonials />
      </div>
    </div>
  );
};
