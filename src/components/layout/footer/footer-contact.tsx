import Link from "next/link";

const FooterContact = () => (
  <div>
    <h3 className="text-white font-bold mb-2">CONTACT US</h3>
    <div className="w-10 h-1 bg-red-500 mb-6" />
    <p className="text-gray-400 leading-6">
      Have a question about a product or order? Our team can help.
    </p>
    <Link href="/contact" className="inline-block mt-4 text-gray-300 hover:text-white underline">
      Visit the contact page
    </Link>
  </div>
);

export default FooterContact;
