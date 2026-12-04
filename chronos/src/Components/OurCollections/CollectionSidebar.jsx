import React from "react";
import { ShieldCheck, Truck, Award, RefreshCcw } from "lucide-react";

const CollectionSidebar = ({
  activeCollection = "",
  onCollectionChange,
  maxPrice = 35000,
  onMaxPriceChange,
}) => {
  const collections = ["Best Sellers", "New Arrivals", "Featured"];

  const services = [
    {
      icon: ShieldCheck,
      title: "AUTHENTICITY GUARANTEED",
      description: "Every piece verified by our experts",
    },
    {
      icon: Truck,
      title: "WHITE GLOVE DELIVERY",
      description: "Complimentary worldwide shipping",
    },
    {
      icon: RefreshCcw,
      title: "30-DAY RETURNS",
      description: "No questions asked returns",
    },
    {
      icon: Award,
      title: "WARRANTY",
      description: "Coverage on all timepieces",
    },
  ];

  const formatPrice = (price) => `AED ${Number(price).toLocaleString("en-AE")}`;

  return (
    <aside className="w-full min-w-0 border-b border-gray-100 lg:border-b-0 lg:border-r">
      {/* COLLECTIONS */}
      <div className="border-b border-gray-100 px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6 lg:py-7">
        <h3 className="mb-4 sm:mb-5 text-xs sm:text-sm font-semibold tracking-wide">
          COLLECTIONS
        </h3>

        <div className="flex flex-wrap gap-2">
          {collections.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() =>
                onCollectionChange?.(activeCollection === item ? "" : item)
              }
              className={`rounded-sm px-3 py-2 text-xs sm:text-sm font-medium transition ${
                activeCollection === item
                  ? "bg-[#f2c035] text-black"
                  : "bg-gray-100 text-gray-700 hover:bg-[#f2c035]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* PRICE RANGE */}
      <div className="border-b border-gray-100 px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6 lg:py-7">
        <h3 className="mb-5 text-xs sm:text-sm font-semibold tracking-wide">
          PRICE RANGE
        </h3>

        <input
          type="range"
          min="0"
          max="35000"
          step="100"
          value={maxPrice}
          onChange={(e) => onMaxPriceChange?.(Number(e.target.value))}
          className="h-1 w-full cursor-pointer accent-[#421713]"
        />

        <div className="mt-3 flex justify-between text-[10px] sm:text-xs text-gray-500">
          <span>AED 0</span>
          <span>AED 35,000</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-gray-200 px-2 sm:px-3 py-2 text-[10px] sm:text-xs">
            AED 0
          </span>

          <span className="text-xs text-gray-400">To</span>

          <span className="rounded-full border border-gray-200 px-2 sm:px-3 py-2 text-[10px] sm:text-xs">
            {formatPrice(maxPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onMaxPriceChange?.(35000)}
          className="mt-3 text-xs text-gray-500 underline transition hover:text-black"
        >
          Reset price
        </button>
      </div>

      {/* SHIPPING AND DELIVERY */}
      <div className="px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-6 lg:py-7">
        <h3 className="mb-5 sm:mb-6 text-xs sm:text-sm font-semibold tracking-wide">
          SHIPPING & DELIVERY
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-6 lg:gap-7">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <div key={index} className="flex items-start gap-3 min-w-0">
                <Icon
                  size={19}
                  strokeWidth={1.5}
                  className="shrink-0 text-black"
                />

                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold tracking-wide">
                    {service.title}
                  </p>

                  <p className="mt-1 text-[10px] sm:text-xs leading-5 text-gray-500">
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
