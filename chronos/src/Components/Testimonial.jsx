import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../Context/LanguageContext";

const Testimonial = () => {
  const { t, isArabic } = useLanguage();

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full bg-[#f5f5f5] px-4 sm:px-6 py-14 sm:py-16 md:py-20"
    >
      <div className="mx-auto max-w-[800px] text-center">
        {/* Quote Icon */}
        <div className="mb-4 sm:mb-5 font-serif text-4xl sm:text-5xl leading-none text-[#d5a73b]">
          “
        </div>

        {/* Review */}
        <p className="mx-auto max-w-[700px] font-serif text-base sm:text-lg md:text-xl font-semibold leading-relaxed sm:leading-[1.4] text-[#292929]">
          {t("testimonialReview")}
        </p>

        {/* Stars */}
        <div
          className="mt-6 sm:mt-7 flex justify-center gap-[2px] text-sm text-[#ffc400]"
          aria-label={t("fiveStars")}
        >
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        {/* Customer Name */}
        <h3 className="mt-2 text-xs sm:text-[12px] font-medium text-[#222]">
          {t("testimonialCustomer")}
        </h3>

        {/* Customer Type */}
        <p className="mt-1 text-[9px] sm:text-[10px] text-gray-400">
          {t("testimonialLocation")}
        </p>

        {/* Slider Controls */}
        <div className="mt-7 sm:mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label={t("previousTestimonial")}
            className="text-gray-400 transition hover:text-gray-700 p-1"
          >
            {isArabic ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>

          {/* Dots */}
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d5a73b]" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
          </div>

          <button
            type="button"
            aria-label={t("nextTestimonial")}
            className="text-gray-400 transition hover:text-gray-700 p-1"
          >
            {isArabic ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Testimonial;
