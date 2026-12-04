import React from "react";

const CollectionHeader = () => {
  return (
    <section className="w-full border-b border-gray-100 px-4 sm:px-6 md:px-10 py-8 sm:py-10 md:py-12 text-center">
      <p className="text-[9px] sm:text-[10px] tracking-[2px] sm:tracking-[3px] text-gray-500">
        DISCOVER
      </p>

      <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-serif text-[#421713]">
        Our Collection
      </h1>

      <p className="mt-2 text-[10px] sm:text-xs md:text-sm text-gray-400 leading-relaxed">
        12 exquisite pieces curated for the discerning collector
      </p>
    </section>
  );
};

export default CollectionHeader;
