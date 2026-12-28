"use client";

import React from "react";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import "swiper/css";

import Image from "next/image";
import { Quote } from "lucide-react";

const testimonials = [
  {
    image: "/assets/images/user-1.jpg",
    name: "Jane Doe",
    quote: "I enjoyed browsing the range of phones, computers, and home electronics to find what I needed.",
  },
  {
    image: "/assets/images/user-3.jpg",
    name: "John Smith",
    quote: "The product information helped me check important features and availability before making a choice.",
  },
  {
    image: "/assets/images/user-2.jpg",
    name: "Emily Johnson",
    quote: "The wishlist is useful for keeping track of the electronics I want to come back to later.",
  },
  {
    image: "/assets/images/user-1.jpg",
    name: "Michael Brown",
    quote: "I could browse different categories and keep the items I was considering together in my cart.",
  },
];

interface TestimonialCardProps {
  name: string;
  quote: string;
  imageUrl: string;
  className?: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  name,
  quote,
  imageUrl,
  className = "",
}) => {
  return (
    <div
      className={`relative max-w-2xl mx-auto bg-red-500 rounded-bl-4xl ${className}`}
    >
      {/* Main card */}
      <div className="relative bg-gray-50 rounded-3xl pt-16 pb-20 px-8">
        {/* Quote mark */}
        <div className="absolute left-8 top-8">
          <Quote className="h-16 w-16 text-gray-200 rotate-180" />
        </div>

        {/* Content */}
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <h3 className="text-2xl font-semibold text-gray-900">{name}</h3>
          <p className="text-gray-600 leading-relaxed">{quote}</p>
        </div>

        {/* Profile Image */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2">
          <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-white">
            <Image
              src={imageUrl}
              alt={name}
              width={96}
              height={96}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const Testimonials: React.FC = () => {
  return (
    <div className="w-11/12 max-w-[1920px] mx-auto">
      <h2 className="mb-8 text-center text-3xl font-bold text-gray-900">
        Sample customer reviews
      </h2>
      <Swiper
        className="mySwiper"
        breakpoints={{
          640: {
            slidesPerView: 1,
            spaceBetween: 10,
          },
          768: {
            slidesPerView: 2,
            spaceBetween: 20,
          },
        }}
      >
        {testimonials.map((testimonial, index) => (
          <SwiperSlide key={index}>
            <TestimonialCard
              name={testimonial.name}
              quote={testimonial.quote}
              imageUrl={testimonial.image}
              className="mb-8"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Testimonials;
