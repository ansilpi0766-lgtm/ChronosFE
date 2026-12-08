import React from "react";
import { ShieldCheck, Truck, Award, RefreshCcw } from "lucide-react";

import { useLanguage } from "../../Context/LanguageContext";

const CollectionSidebar = ({
  activeCollection = "",
  onCollectionChange,
  maxPrice = 35000,
  onMaxPriceChange,
}) => {
  const { t, isArabic } = useLanguage();

  const collections = [
    { label: t("bestSellers"), value: "Best Sellers" },
    { label: t("newArrivals"), value: "New Arrivals" },
    { label: t("featured"), value: "Featured" },
  ];

  const services = [
    {
      icon: ShieldCheck,
      title: t("authenticityGuaranteed"),
      description: t("authenticityDescription"),
    },
    {
      icon: Truck,
      title: t("whiteGloveDelivery"),
      description: t("deliveryDescription"),
    },
    {
      icon: RefreshCcw,
      title: t("thirtyDayReturns"),
      description: t("returnsDescription"),
    },
    {
      icon: Award,
      title: t("warranty"),
      description: t("warrantyDescription"),
    },
  ];

  const formatPrice = (price) => `AED ${Number(price).toLocaleString("en-AE")}`;

  return (
    <aside
      className={`w-full min-w-0 border-b border-gray-100 lg:border-b-0 ${
        isArabic ? "lg:border-l" : "lg:border-r"
      }`}
    >
      {/* COLLECTIONS */}
      <div className="border-b border-gray-100 px-4 py-5 sm:px-6 sm:py-6 lg:px-6 xl:px-8">
        <h3 className="mb-4 text-xs font-semibold tracking-wider sm:text-sm">
          {t("collections")}
        </h3>

        <div className="flex flex-wrap gap-2">
          {collections.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                onCollectionChange?.(
                  activeCollection === item.value ? "" : item.value,
                )
              }
              className={`rounded-sm px-3 py-2 text-xs font-medium transition sm:text-sm ${
                activeCollection === item.value
                  ? "bg-[#f2c035] text-black"
                  : "bg-gray-100 text-gray-700 hover:bg-[#f2c035] hover:text-black"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* PRICE RANGE */}
      <div className="border-b border-gray-100 px-4 py-5 sm:px-6 sm:py-6 lg:px-6 xl:px-8">
        <h3 className="mb-5 text-xs font-semibold tracking-wider sm:text-sm">
          {t("priceRange")}
        </h3>

        <input
          type="range"
          min="0"
          max="35000"
          step="100"
          value={Math.min(maxPrice, 35000)}
          onChange={(e) => onMaxPriceChange?.(Number(e.target.value))}
          className="h-1 w-full cursor-pointer accent-[#421713]"
        />

        <div className="mt-3 flex justify-between text-[10px] text-gray-500 sm:text-xs">
          <span>AED 0</span>
          <span>AED 35,000</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-gray-200 px-2 py-2 text-[10px] sm:px-3 sm:text-xs">
            AED 0
          </span>

          <span className="text-xs text-gray-400">{t("to")}</span>

          <span className="rounded-full border border-gray-200 px-2 py-2 text-[10px] sm:px-3 sm:text-xs">
            {formatPrice(maxPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onMaxPriceChange?.(35000)}
          className="mt-3 text-xs text-gray-500 underline transition hover:text-black"
        >
          {t("resetPrice")}
        </button>
      </div>

      {/* SHIPPING AND DELIVERY */}
      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-6 xl:px-8">
        <h3 className="mb-5 text-xs font-semibold tracking-wider sm:mb-6 sm:text-sm">
          {t("shippingDelivery")}
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-1 lg:gap-7">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <div key={index} className="flex min-w-0 items-start gap-3">
                <Icon
                  size={19}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-black"
                />

                <div className="min-w-0">
                  <p className="break-words text-[10px] font-semibold tracking-wide sm:text-xs">
                    {service.title}
                  </p>

                  <p className="mt-1 break-words text-[10px] leading-5 text-gray-500 sm:text-xs">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default CollectionSidebar;
