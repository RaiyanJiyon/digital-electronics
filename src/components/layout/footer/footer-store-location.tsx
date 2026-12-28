import Link from "next/link";

const FooterStoreLocation = () => (
  <div>
    <h3 className="text-white font-bold mb-2">STORE INFORMATION</h3>
    <div className="w-10 h-1 bg-red-500 mb-6" />
    <p className="text-gray-400 leading-6">
      For current store and contact information, get in touch with our team.
    </p>
    <Link href="/contact" className="inline-block mt-4 text-gray-300 hover:text-white underline">
      Contact the store
    </Link>
  </div>
);

export default FooterStoreLocation;
