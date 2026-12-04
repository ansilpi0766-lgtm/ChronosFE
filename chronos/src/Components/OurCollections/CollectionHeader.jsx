import React from "react";
import { useLanguage } from "../../Context/LanguageContext";

const CollectionHeader = () => {
  const { t } = useLanguage();

  return (
    <section className="w-full border-b border-gray-100 bg-white px-4 py-8 text-center sm:px-6 sm:py-10 md:px-10 md:py-12 lg:py-14">
      <p className="text-[9px] font-medium tracking-[2px] text-gray-500 sm:text-[10px] sm:tracking-[3px]">
        {t("discover")}
      </p>

      <h1 className="mt-2 font-serif text-2xl text-[#421713] sm:text-3xl md:text-4xl lg:text-[42px]">
        {t("ourCollection")}
      </h1>

      <p className="mx-auto mt-2 max-w-xl text-[10px] leading-relaxed text-gray-400 sm:text-xs md:text-sm">
        {t("collectionDescription")}
      </p>
    </section>
  );
};

export default CollectionHeader;
