import React from "react";
import { Send } from "lucide-react";
import { useLanguage } from "../Context/LanguageContext";

const Newsletter = () => {
  const { t, isArabic } = useLanguage();

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full border-t border-gray-200 bg-white px-4 py-16 sm:px-6 sm:py-20 md:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[700px] text-center">
        {/* Small Heading */}
        <p className="mb-3 text-[10px] tracking-[2px] text-[#333] sm:text-[11px]">
          {t("stayConnected")}
        </p>

        {/* Main Heading */}
        <h2 className="font-serif text-2xl font-semibold leading-tight text-[#333] sm:text-3xl md:text-4xl">
          {t("joinInnerCircle")}
        </h2>

        {/* Description */}
        <p className="mx-auto mt-4 max-w-[520px] text-xs leading-relaxed text-gray-400 sm:text-sm">
          {t("newsletterDescription")}
        </p>

        {/* Subscribe Form */}
        <div className="mx-auto mt-6 flex w-full max-w-[480px] flex-col justify-center gap-3 sm:flex-row sm:gap-2">
          {/* Email Input */}
          <input
            type="email"
            placeholder={t("enterEmail")}
            aria-label={t("email")}
            className="h-11 w-full min-w-0 rounded-sm bg-[#eeeeee] px-4 text-xs text-gray-700 outline-none transition focus:ring-1 focus:ring-[#ffc400] placeholder:text-gray-500 sm:h-10 sm:flex-1"
          />

          {/* Subscribe Button */}
          <button
            type="button"
            className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-sm bg-[#ffc400] px-5 text-[10px] font-medium tracking-wide text-black transition hover:bg-[#eab500] sm:h-10 sm:w-[165px]"
          >
            <Send size={13} />
            {t("subscribe")}
          </button>
        </div>

        {/* Privacy Text */}
        <p className="mx-auto mt-4 max-w-[480px] text-[9px] leading-relaxed text-gray-400 sm:text-[10px]">
          {t("newsletterPrivacy")}
        </p>
      </div>
    </section>
  );
};

export default Newsletter;
