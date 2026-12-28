export const dynamic = "force-static"; // 🧊 Opt into SSG

import ContactForm from "@/app/contact/components/contact-form";
import GoogleMap from "@/app/contact/components/google-map";
import Locations from "@/app/contact/components/location";
import React from "react";

const ContactPage: React.FC = () => {
  return (
    <div>
      <h1 className="container mx-auto px-4 pt-8 text-3xl font-bold">Contact Us</h1>
      <div className="mt-14">
        <ContactForm />
      </div>
      <div className="mb-10">
        <GoogleMap />
      </div>
      <div className="mb-10">
        <Locations />
      </div>
    </div>
  );
};

export default ContactPage;
