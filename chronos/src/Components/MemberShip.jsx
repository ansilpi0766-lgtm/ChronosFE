import React from "react";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Award,
  UserRoundPlus,
} from "lucide-react";

import { useLanguage } from "../Context/LanguageContext";

const Membership = () => {
  const { t, isArabic } = useLanguage();

  const benefits = [
    {
      icon: ShieldCheck,
      title: t("authenticity"),
      description: t("authenticityDescription"),
    },
    {
      icon: Truck,
      title: t("whiteGlove"),
      description: t("whiteGloveDescription"),
    },
    {
      icon: RotateCcw,
      title: t("returns"),
      description: t("returnsDescription"),
    },
    {
      icon: Award,
      title: t("warranty"),
      description: t("warrantyDescription"),
    },
  ];

  return (
    <section
      id="about"
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full scroll-mt-20 border-t border-gray-200 bg-white px-4 sm:px-6 md:px-8 lg:px-10 py-14 sm:py-16 md:py-20 lg:py-24"
    >
      {/* MEMBERSHIP CONTENT */}
      <div className="mx-auto max-w-[700px] text-center">
        <p className="mb-3 text-[10px] sm:text-[11px] font-medium tracking-[2px] sm:tracking-[3px] text-red-500">
          {t("exclusiveMembership")}
        </p>

        <h2 className="font-serif text-[27px] sm:text-3xl md:text-4xl font-semibold leading-tight text-[#333]">
          {t("joinTheCircle")}
          <br />
          <span className="text-[#666]">{t("distinguishedCollectors")}</span>
        </h2>

        <p className="mx-auto mt-4 sm:mt-5 max-w-[600px] text-xs sm:text-sm leading-6 sm:leading-7 text-gray-400">
          {t("membershipDescription")}
        </p>

        {/* REQUEST MEMBERSHIP */}
        <button
          type="button"
          className="mx-auto mt-6 sm:mt-7 flex items-center justify-center gap-2 bg-[#ffc400] px-5 sm:px-6 py-3 text-[10px] sm:text-[11px] font-semibold tracking-wider text-black transition duration-300 hover:bg-[#eab500]"
        >
          <UserRoundPlus size={14} />
          {t("requestMembership")}
        </button>
      </div>

      {/* BENEFITS */}
      <div className="mx-auto mt-12 sm:mt-14 md:mt-16 grid max-w-[1100px] grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-9 sm:gap-10 lg:gap-8">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;

          return (
            <div key={index} className="flex flex-col items-center text-center">
              <Icon
                size={25}
                strokeWidth={1.5}
                className="text-black sm:w-7 sm:h-7"
              />

              <h3 className="mt-4 sm:mt-5 text-[11px] sm:text-xs font-semibold tracking-[1.5px] sm:tracking-widest text-[#333]">
                {benefit.title}
              </h3>

              <p className="mt-2 sm:mt-3 text-xs leading-5 sm:leading-6 text-gray-400">
                {benefit.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Membership;
