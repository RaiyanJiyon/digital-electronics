"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Quote } from "lucide-react"; // Importing the Quote icon from lucide-react

interface Testimonial {
  id: number;
  name: string;
  image: string;
  quote: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    image: "/assets/images/user-2.jpg",
    quote: "I found it easy to browse phones and laptops, compare the product details, and choose what suited my needs.",
  },
  {
    id: 2,
    name: "Tom Cerny",
    image: "/assets/images/user-1.jpg",
    quote: "The product pages make it simple to check prices, availability, and key details before adding something to my cart.",
  },
  {
    id: 3,
    name: "Emily Chen",
    image: "/assets/images/user-3.jpg",
    quote: "I like being able to save electronics to my wishlist while I decide which one is right for me.",
  },
];

const TestimonialSlider = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Function to change the active testimonial
  const goToSlide = (index: number) => {
    setActiveIndex(index);
  };

  // Autoplay: advance every 3s, pause on hover
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 3000);
    return () => clearInterval(id);
  }, [paused]);

  const activeTestimonial = testimonials[activeIndex];

  return (
    <div
      className="border border-gray-200 rounded-lg overflow-hidden shadow-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Header */}
      <div className="bg-red-500 text-white py-3 px-4 font-bold text-center">
        TESTIMONIALS
      </div>

      {/* Content */}
      <div className="p-6 bg-white flex flex-col items-center">
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-sm mb-4">
          <Image
            src={activeTestimonial.image}
            alt={activeTestimonial.name}
            width={96}
            height={96}
            className="w-full h-full object-cover"
          />
        </div>
        <h3 className="text-xl font-bold text-gray-800">
          {activeTestimonial.name}
        </h3>
        {/* Quote */}
        <div className="relative">
          <span className="absolute -left-2 -top-6 text-red-500 text-xl">
            <Quote /> {/* Using the Quote icon from Lucide */}
          </span>
          <p className="text-gray-600 text-sm text-center mb-2">
            {activeTestimonial.quote}
          </p>
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center space-x-2 mt-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className="grid h-11 w-11 place-items-center"
              aria-label={`Go to sample review ${index + 1}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  index === activeIndex ? "bg-red-500" : "bg-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TestimonialSlider;
