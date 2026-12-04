import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { api } from "../Services/api";
import { useLanguage } from "../Context/LanguageContext";

const Categories = () => {
  const navigate = useNavigate();
  const { t, isArabic } = useLanguage();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // POPUP STATE
  const [selectedCategory, setSelectedCategory] = useState(null);

  // FETCH CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/categories");

        const categoryData =
          response.data.categories ||
          response.data.data ||
          (Array.isArray(response.data) ? response.data : []);

        setCategories(categoryData);
      } catch (err) {
        console.error("Categories fetch error:", err);
        setError("Unable to load categories.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // CLOSE POPUP WITH ESCAPE
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setSelectedCategory(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // OPEN POPUP
  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
  };

  // CLOSE POPUP
  const closePopup = () => {
    setSelectedCategory(null);
  };

  // NAVIGATE TO COLLECTION
  const handleCollectionSelect = (gender = "") => {
    if (!selectedCategory) return;

    const params = new URLSearchParams();

    params.set("category", selectedCategory.name);

    if (gender) {
      params.set("gender", gender);
    }

    navigate(`/Collection?${params.toString()}`);

    setSelectedCategory(null);
  };

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full bg-white px-4 sm:px-6 md:px-8 lg:px-10 pb-14 sm:pb-16 md:pb-20 pt-10 sm:pt-12 md:pt-[55px]"
    >
      {/* HEADING */}
      <div className="mt-2 sm:mt-4 text-center">
        <h2 className="font-serif text-[27px] sm:text-[34px] md:text-[40px] lg:text-[44px] font-semibold leading-tight text-black">
          {t("exploreCategories")}
        </h2>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="mt-12 sm:mt-16 text-center text-sm sm:text-base text-gray-500">
          {t("loadingCategories")}
        </p>
      )}

      {/* ERROR */}
      {!loading && error && (
        <p className="mt-12 sm:mt-16 text-center text-sm sm:text-base text-red-500">
          {t("categoriesError")}
        </p>
      )}

      {/* EMPTY CATEGORIES */}
      {!loading && !error && categories.length === 0 && (
        <p className="mt-12 sm:mt-16 text-center text-sm sm:text-base text-gray-500">
          {t("noCategories")}
        </p>
      )}

      {/* CATEGORY CARDS */}
      {!loading && !error && categories.length > 0 && (
        <div className="mx-auto mt-10 sm:mt-12 md:mt-[65px] w-full max-w-[1482px] px-0 sm:px-2 md:px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 sm:gap-x-6 lg:gap-x-10 xl:gap-x-[60px] gap-y-5 sm:gap-y-6 lg:gap-y-10 xl:gap-y-[60px]">
            {categories.map((category) => (
              <button
                type="button"
                onClick={() => handleCategoryClick(category)}
                key={category._id}
                className="
                  group
                  flex
                  min-h-[175px]
                  sm:min-h-[195px]
                  md:min-h-[210px]
                  lg:h-[220px]
                  xl:h-[230px]
                  w-full
                  flex-col
                  items-center
                  justify-center
                  rounded-[6px]
                  border-2 sm:border-[3px]
                  border-[#B89445]
                  bg-[#421713]
                  px-4 sm:px-5
                  py-6
                  text-center
                  shadow-md
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-xl
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#B89445]
                  focus-visible:ring-offset-2
                "
              >
                {/* CATEGORY NAME */}
                <h3 className="font-serif text-xl sm:text-2xl md:text-[27px] lg:text-[29px] font-medium text-white transition-colors duration-300 group-hover:text-[#D9B96E]">
                  {category.name}
                </h3>

                {/* GOLD DIVIDER */}
                <div className="my-3 sm:my-[17px] h-[1px] w-[50px] sm:w-[60px] bg-[#C5A45D] shrink-0" />

                {/* CATEGORY DESCRIPTION */}
                <p className="text-xs sm:text-sm md:text-base lg:text-[17px] font-normal leading-5 sm:leading-6 text-white">
                  {category.description || t("luxuryCollection")}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* COLLECTION SELECTION POPUP */}
      {selectedCategory && (
        <div
          onClick={closePopup}
          className="
            fixed
            inset-0
            z-[9999]
            flex
            items-center
            justify-center
            overflow-y-auto
            bg-black/60
            px-4
            py-6
            sm:py-8
            backdrop-blur-md
            animate-[fadeIn_0.3s_ease]
          "
        >
          {/* CLOSE BUTTON */}
          <button
            type="button"
            onClick={closePopup}
            aria-label={t("close")}
            className={`
              absolute
              top-4
              sm:top-8
              ${isArabic ? "left-4 sm:left-8" : "right-4 sm:right-8"}
              flex
              h-9
              w-9
              sm:h-11
              sm:w-11
              items-center
              justify-center
              rounded-full
              border
              border-white/30
              bg-white/10
              text-white
              transition
              hover:rotate-90
              hover:bg-white/20
            `}
          >
            <X size={20} />
          </button>

          {/* POPUP CONTENT */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="
              my-auto
              w-full
              max-w-[590px]
              py-10
              sm:py-8
              text-center
              animate-[popupIn_0.35s_ease]
            "
          >
            {/* CATEGORY NAME */}
            <p className="mb-3 sm:mb-5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[3px] sm:tracking-[4px] text-[#D9B96E]">
              {selectedCategory.name}
            </p>

            {/* POPUP HEADING */}
            <h2
              className="
                mb-7
                sm:mb-10
                font-serif
                text-[27px]
                sm:text-[36px]
                md:text-[42px]
                font-medium
                text-[#FFEDD0]
              "
            >
              {t("shopByCollection")}
            </h2>

            {/* GOLD DIVIDER */}
            <div className="mx-auto mb-8 sm:mb-12 h-[1px] w-[55px] sm:w-[65px] bg-[#C5A45D]" />

            {/* HIS AND HER COLLECTION */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* HIS COLLECTION */}
              <button
                type="button"
                onClick={() => handleCollectionSelect("His")}
                className="
                  flex
                  min-h-[135px]
                  sm:min-h-[160px]
                  md:min-h-[170px]
                  flex-col
                  items-center
                  justify-center
                  rounded-[6px]
                  border-2 sm:border-[3px]
                  border-[#B89445]
                  bg-[#421713]
                  px-4
                  py-6
                  text-center
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:bg-[#57221B]
                  hover:shadow-xl
                "
              >
                <h3 className="font-serif text-xl sm:text-2xl md:text-[27px] font-medium text-[#FFEDD0]">
                  {t("hisCollection")}
                </h3>

                <div className="my-3 sm:my-4 h-[1px] w-[50px] sm:w-[55px] bg-[#C5A45D]" />

                <p className="font-serif text-sm sm:text-[15px] text-[#FFEDD0]">
                  {t("exploreCollection")}
                </p>
              </button>

              {/* HER COLLECTION */}
              <button
                type="button"
                onClick={() => handleCollectionSelect("Her")}
                className="
                  flex
                  min-h-[135px]
                  sm:min-h-[160px]
                  md:min-h-[170px]
                  flex-col
                  items-center
                  justify-center
                  rounded-[6px]
                  border-2 sm:border-[3px]
                  border-[#B89445]
                  bg-[#421713]
                  px-4
                  py-6
                  text-center
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:bg-[#57221B]
                  hover:shadow-xl
                "
              >
                <h3 className="font-serif text-xl sm:text-2xl md:text-[27px] font-medium text-[#FFEDD0]">
                  {t("herCollection")}
                </h3>

                <div className="my-3 sm:my-4 h-[1px] w-[50px] sm:w-[55px] bg-[#C5A45D]" />

                <p className="font-serif text-sm sm:text-[15px] text-[#FFEDD0]">
                  {t("exploreCollection")}
                </p>
              </button>
            </div>

            {/* VIEW ALL PRODUCTS */}
            <button
              type="button"
              onClick={() => handleCollectionSelect()}
              className="
                mt-7
                sm:mt-10
                border-b
                border-white/50
                pb-1
                text-[11px]
                sm:text-[13px]
                font-medium
                tracking-[1.5px]
                sm:tracking-[2px]
                text-white/80
                transition
                hover:border-[#D9B96E]
                hover:text-[#D9B96E]
              "
            >
              {t("viewAllProducts")}
            </button>
          </div>

          {/* ANIMATIONS */}
          <style>{`
            @keyframes fadeIn {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }

            @keyframes popupIn {
              from {
                opacity: 0;
                transform: translateY(20px) scale(0.96);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}</style>
        </div>
      )}
    </section>
  );
};

export default Categories;
