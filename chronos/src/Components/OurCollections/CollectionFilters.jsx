import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useLanguage } from "../../Context/LanguageContext";

const CollectionFilters = ({
  activeCategory = "All Collections",
  activeGender = "All",
  onCategoryChange,
  onGenderChange,
  onSearch,
  onSortChange,
}) => {
  const { t, isArabic } = useLanguage();

  const [selectedCategory, setSelectedCategory] = useState(activeCategory);
  const [selectedGender, setSelectedGender] = useState(activeGender);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");

  const categories = [
    { value: "All Collections", label: t("allCollections") },
    { value: "Watches", label: t("watches") },
    { value: "Bags", label: t("bags") },
    { value: "Travel Bags", label: t("travelBags") },
    { value: "Fine Art", label: t("fineArt") },
    { value: "Winter Collection", label: t("winterCollection") },
    { value: "Burgundy Room", label: t("burgundyRoom") },
  ];

  const genders = [
    { value: "All", label: t("all") },
    { value: "Her", label: t("her") },
    { value: "His", label: t("his") },
  ];

  useEffect(() => {
    setSelectedCategory(activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    setSelectedGender(activeGender);
  }, [activeGender]);

  const handleCategory = (category) => {
    setSelectedCategory(category);
    onCategoryChange?.(category);

    if (category === "All Collections") {
      setSelectedGender("All");
      onGenderChange?.("All");
      setSearchTerm("");
      onSearch?.("");
    }
  };

  const handleGender = (gender) => {
    setSelectedGender(gender);
    onGenderChange?.(gender);
  };

  const handleSearch = () => {
    onSearch?.(searchTerm.trim());
  };

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full min-w-0 border-b border-gray-200 bg-white"
    >
      {/* CATEGORIES */}
      <div className="border-b border-gray-200 px-3 py-4 sm:px-6 sm:py-5 md:px-10 lg:px-12">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => handleCategory(category.value)}
              className={`shrink-0 whitespace-nowrap rounded-sm border px-3 py-2.5 text-[11px] transition sm:px-4 sm:py-3 sm:text-xs md:px-5 md:text-sm ${
                selectedCategory === category.value
                  ? "border-[#f2c035] bg-[#f2c035] text-black"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#f2c035] hover:text-black"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* GENDER FILTER */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 px-3 py-4 sm:gap-3 sm:px-6 sm:py-5 md:px-10 lg:px-12">
        {genders.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => handleGender(item.value)}
            className={`min-w-[60px] rounded-sm border px-4 py-2 text-xs transition sm:min-w-[80px] sm:px-5 sm:py-2.5 sm:text-sm ${
              selectedGender === item.value
                ? "border-[#f2c035] bg-[#f2c035] text-black"
                : "border-gray-200 bg-white text-gray-600 hover:border-[#f2c035]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SEARCH AND SORT */}
      <div className="flex flex-col gap-4 px-3 py-5 sm:px-6 sm:py-6 md:px-10 md:py-7 lg:px-12">
        {/* SEARCH */}
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:gap-3">
          <div className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-lg border border-gray-300 px-3 transition focus-within:border-[#f2c035] sm:h-12 sm:px-4">
            <Search size={18} className="shrink-0 text-gray-400" />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value;
                setSearchTerm(value);

                if (!value.trim()) {
                  onSearch?.("");
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchProducts")}
              className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>

          <button
            type="button"
            onClick={handleSearch}
            className="h-11 w-full rounded-lg bg-[#f2c035] px-6 text-sm font-medium text-black transition hover:bg-[#e5b52d] sm:h-12 sm:w-auto sm:px-7"
          >
            {t("search")}
          </button>
        </div>

        {/* SORT */}
        <div className="flex w-full justify-start sm:justify-end">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              onSortChange?.(e.target.value);
            }}
            aria-label={t("sortProducts")}
            className="h-11 w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#f2c035] sm:h-12 sm:w-[220px] sm:px-4"
          >
            <option value="">{t("sort")}</option>
            <option value="price-low">{t("lowToHigh")}</option>
            <option value="price-high">{t("highToLow")}</option>
            <option value="name-asc">{t("nameAZ")}</option>
            <option value="name-desc">{t("nameZA")}</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default CollectionFilters;
