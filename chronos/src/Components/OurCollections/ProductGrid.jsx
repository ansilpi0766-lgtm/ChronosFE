import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

const ProductGrid = ({
  products = [],
  loading,
  error,
  activeGender,
  activeCollection,
}) => {
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    setVisibleCount(4);
  }, [products, activeGender, activeCollection]);

  if (loading) {
    return (
      <div className="flex min-h-[250px] items-center justify-center px-4">
        <p className="text-sm text-gray-400">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[250px] items-center justify-center px-4">
        <p className="text-center text-sm text-red-500">{error}</p>
      </div>
    );
  }

  const missingDataMessage =
    activeGender !== "All"
      ? "Gender filtering needs a gender field in your product database."
      : activeCollection === "Featured"
        ? "Featured filtering needs an isFeatured field in your product database."
        : activeCollection === "Best Sellers"
          ? "Best Sellers needs sales information in your product database."
          : "";

  return (
    <div className="min-w-0 w-full flex-1">
      {/* PRODUCT COUNT */}
      <div className="flex items-center justify-between border-b border-gray-100 px-3 sm:px-5 py-3 sm:py-4">
        <p className="text-[10px] sm:text-xs text-gray-500">
          {products.length} products found
        </p>
      </div>

      {/* PRODUCT GRID */}
      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 md:gap-6 p-3 sm:p-4 md:p-5">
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
                className="w-full max-w-[200px] bg-[#f2c035] px-6 sm:px-8 py-3 text-[10px] sm:text-xs font-semibold tracking-wide transition hover:bg-black hover:text-white"
              >
                LOAD MORE
              </button>
            </div>
          )}
        </>
      ) : (
        /* EMPTY STATE */
        <div className="flex min-h-[250px] flex-col items-center justify-center px-4 sm:px-5 py-12 sm:py-16 text-center">
          <p className="text-sm sm:text-base text-gray-500">
            No products found.
          </p>

          {missingDataMessage && (
            <p className="mt-3 max-w-md text-xs sm:text-sm leading-5 text-gray-400">
              {missingDataMessage}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
