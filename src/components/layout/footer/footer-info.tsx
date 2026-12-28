import Link from "next/link";

const categories = [
  { label: "Smartphones", slug: "smartphones" },
  { label: "Laptops", slug: "laptop" },
  { label: "Computers", slug: "computers" },
  { label: "Smart Televisions", slug: "smart-televisions" },
  { label: "Digital Cameras", slug: "digital-cameras" },
  { label: "Audio Equipment", slug: "audio-theaters" },
];

const FooterInfo = () => (
  <div>
    <h3 className="text-white font-bold mb-2">SHOP BY CATEGORY</h3>
    <div className="w-10 h-1 bg-red-500 mb-6" />
    <ul className="space-y-3">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link
            href={`/shop?category=${category.slug}`}
            className="text-gray-400 hover:text-white"
          >
            {category.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export default FooterInfo;
