import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { useLanguage } from "../../Context/LanguageContext";

const ProductGrid = ({
  products = [],
  loading,
  error,
  activeGender,
  activeCollection,
}) => {
  const { t } = useLanguage();

  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    setVisibleCount(4);
  }, [products, activeGender, activeCollection]);

  // LOADING STATE
  if (loading) {
    return (
      <div className="flex min-h-[250px] w-full items-center justify-center px-4">
        <p className="text-center text-xs text-gray-400 sm:text-sm">
          {t("loadingProducts")}
        </p>
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="flex min-h-[250px] w-full items-center justify-center px-4">
        <p className="text-center text-xs text-red-500 sm:text-sm">{error}</p>
      </div>
    );
  }

  // FILTER DATA MESSAGES
  const missingDataMessage =
    activeGender !== "All"
      ? t("genderFilteringMessage")
      : activeCollection === "Featured"
        ? t("featuredFilteringMessage")
        : activeCollection === "Best Sellers"
          ? t("bestSellersFilteringMessage")
          : "";

  return (
    <div className="flex min-w-0 w-full flex-1 flex-col">
      {/* PRODUCT COUNT */}
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4">
        <p className="text-[10px] text-gray-500 sm:text-xs">
          {products.length} {t("productsFound")}
        </p>
      </div>

      {/* PRODUCT GRID */}
      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4 p-3 min-[420px]:grid-cols-2 sm:gap-5 sm:p-4 md:gap-6 md:p-5 lg:grid-cols-2 xl:grid-cols-3">
            {products.slice(0, visibleCount).map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>

          {/* LOAD MORE */}
          {visibleCount < products.length && (
            <div className="flex justify-center px-4 py-6 sm:py-8">
              <button
                type="button"
                onClick={() => setVisibleCount((previous) => previous + 4)}
                className="w-full max-w-[200px] bg-[#f2c035] px-6 py-3 text-[10px] font-semibold tracking-wide transition duration-300 hover:bg-black hover:text-white sm:text-xs"
              >
                {t("loadMore")}
              </button>
            </div>
          )}
        </>
      ) : (
        /* EMPTY STATE */
        <div className="flex min-h-[250px] flex-col items-center justify-center px-4 py-12 text-center sm:px-5 sm:py-16">
          <p className="text-sm text-gray-500 sm:text-base">
            {t("noProducts")}
          </p>

          {missingDataMessage && (
            <p className="mt-3 max-w-md text-xs leading-5 text-gray-400 sm:text-sm">
              {missingDataMessage}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
