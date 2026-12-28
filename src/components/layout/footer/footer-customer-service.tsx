import Link from "next/link";

const links = [
  { label: "Contact Us", href: "/contact" },
  { label: "Services", href: "/services" },
  { label: "Track Your Order", href: "/track-order" },
  { label: "Privacy Policy", href: "/policy" },
  { label: "About Us", href: "/about" },
  { label: "Site Map", href: "/sitemap" },
];

const FooterCustomerService = () => (
  <div>
    <h3 className="text-white font-bold mb-2">CUSTOMER SERVICE</h3>
    <div className="w-10 h-1 bg-red-500 mb-6" />
    <ul className="space-y-3">
      {links.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="text-gray-400 hover:text-white">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export default FooterCustomerService;
