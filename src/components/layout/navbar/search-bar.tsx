"use client";

import React from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Search entire store here...",
  className = "",
  onSearch,
}) => {
  const [query, setQuery] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    }
  };

  return (
    <div className={`${className}`}>
      <form onSubmit={handleSubmit} className="bg-white relative m-4">
        <input
          type="text"
          placeholder={placeholder}
          aria-label="Search products"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-11 w-full py-2 px-4 pr-14 border border-gray-300 rounded-md text-gray-500 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
        />
        <button
          type="submit"
          className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-gray-500 hover:text-gray-700"
          aria-label="Submit product search"
        >
          <Search className="h-6 w-6" />
        </button>
      </form>
    </div>
  );
};

export default SearchBar;
