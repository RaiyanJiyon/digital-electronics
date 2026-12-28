import type React from "react"
import Link from "next/link"

interface CategoriesListProps {
  categories: string[]
  activeCategory?: string
}

const CategoriesList: React.FC<CategoriesListProps> = ({
  categories,
  activeCategory,
}) => {
  return (
    <div className="border border-gray-300 rounded-md overflow-hidden">
      <div className="bg-red-500 text-white text-sm font-bold py-3 px-4">CATEGORIES</div>
      <div className="p-4">
        <ul className="divide-y divide-gray-200 border border-gray-200 px-4">
          <li>
            <Link
              href="/blog"
              aria-current={!activeCategory ? "page" : undefined}
              className={`block py-3 text-sm transition-colors hover:text-red-500 ${!activeCategory ? "font-semibold text-red-500" : "text-gray-800"}`}
            >
              All posts
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category}>
              <Link
                href={`/blog?category=${encodeURIComponent(category)}`}
                aria-current={activeCategory === category ? "page" : undefined}
                className={`block py-3 text-sm transition-colors hover:text-red-500 ${activeCategory === category ? "font-semibold text-red-500" : "text-gray-800"}`}
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default CategoriesList

