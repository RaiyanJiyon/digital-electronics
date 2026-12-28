"use client";
import type React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import FooterInfo from "./footer-info";
import FooterCustomerService from "./footer-customer-service";
import FooterStoreLocation from "./footer-store-location";
import FooterContact from "./footer-contact";
import FooterNewsletter from "./footer-newsletter";

const Footer = () => {
  const pathname = usePathname();
  // Hide Navbar for dashboard pages
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/buyer")
  ) {
    return null;
  }
  return (
    <footer className="bg-[#1a1a1a] text-white">
      {/* Main Footer */}
      <div className="w-11/12 max-w-[1920px] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-8">
          <FooterInfo />
          <FooterCustomerService />
          <FooterStoreLocation />
          <FooterContact />
          <FooterNewsletter />
        </div>
      </div>

      {/* Trust Badges */}
      <div className="border-t border-gray-500 py-6">
        <div className="w-11/12 mx-auto px-4 flex justify-center">
          <div className="flex flex-wrap justify-center gap-4">
            <Image
              src="/assets/images/footer-images/item-1.png"
              alt="BBB"
              width={143}
              height={55}
              className="h-[50px] w-auto object-contain"
            />
            <Image
              src="/assets/images/footer-images/item-2.png"
              alt="TrustWave"
              width={96}
              height={54}
              className="h-[50px] w-auto object-contain"
            />
            <Image
              src="/assets/images/footer-images/item-3.png"
              alt="Norton"
              width={104}
              height={55}
              className="h-[50px] w-auto object-contain"
            />
            <Image
              src="/assets/images/footer-images/item-4.png"
              alt="TRUSTe"
              width={146}
              height={55}
              className="h-[50px] w-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="py-4">
        <div className="w-11/12 mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4 text-sm mb-6">
            <Link href="/about" className="text-gray-400 hover:text-white">
              ABOUT US
            </Link>
            <span className="text-gray-600">|</span>
            <Link href="/services" className="text-gray-400 hover:text-white">
              CUSTOMER SERVICE
            </Link>
            <span className="text-gray-600">|</span>
            <Link href="/policy" className="text-gray-400 hover:text-white">
              PRIVACY POLICY
            </Link>
            <span className="text-gray-600">|</span>
            <Link href="/sitemap" className="text-gray-400 hover:text-white">
              SITE MAP
            </Link>
            <span className="text-gray-600">|</span>
            <Link href="/track-order" className="text-gray-400 hover:text-white">
              TRACK AN ORDER
            </Link>
            <span className="text-gray-600">|</span>
            <Link href="/contact" className="text-gray-400 hover:text-white">
              CONTACT US
            </Link>
          </div>

          <p className="text-gray-400 text-center text-sm mb-6">
            Product prices and availability are listed on each product page. Review your order details at checkout.
          </p>

          <div className="flex justify-center">
            <Image
              src="/assets/images/footer-images/payment-footer.png"
              alt="payment footer"
              width={398}
              height={26}
              className="h-auto w-full max-w-[398px]"
            />
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-500 py-4 mt-6">
        <div className="container mx-auto px-4 text-center text-gray-400 text-sm">
          Digital Electronics © {new Date().getFullYear()}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
