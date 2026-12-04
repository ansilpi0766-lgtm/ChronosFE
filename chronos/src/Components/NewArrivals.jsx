import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { api } from "../Services/api";
import { useLanguage } from "../Context/LanguageContext";

const NewArrivals = () => {
  const { t, isArabic } = useLanguage();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch latest products from backend
  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");

        const productData =
          response.data.products ||
          response.data.data ||
          (Array.isArray(response.data) ? response.data : []);

        // Sort newest products first
        const latestProducts = [...productData].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
        );

        setProducts(latestProducts.slice(0, 3));
      } catch (err) {
        console.error("New arrivals error:", err);
        setError("Unable to load new arrivals.");
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivals();
  }, []);

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full bg-white px-4 sm:px-6 md:px-10 lg:px-[39px] pt-8 sm:pt-10 md:pt-12 pb-10 sm:pb-12"
    >
      {/* Heading Section */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-7">
        <div>
          <p className="ml-0 sm:ml-2 md:ml-6 text-[11px] sm:text-[13px] md:text-[14px] tracking-[1.5px] text-black uppercase">
            {t("justArrived")}
          </p>

          <h2 className="ml-0 sm:ml-2 md:ml-6 mt-2 font-serif text-2xl sm:text-[25px] md:text-[27px] font-semibold text-[#171717] leading-tight">
            {t("newArrivals")}
          </h2>

          <p className="ml-0 sm:ml-2 md:ml-6 text-gray-500 text-xs sm:text-sm md:text-[15px] mt-3 leading-5 sm:leading-6 max-w-xl">
            {t("newArrivalsDescription")}
          </p>
        </div>

        {/* Desktop View All */}
        <Link
          to="/Collection"
          className="hidden sm:flex items-center gap-3 text-xs text-[#222] hover:text-[#a67c00] transition mb-1 shrink-0"
        >
          {t("viewAll")}
          <FaArrowRight
            className={`text-[10px] ${isArabic ? "rotate-180" : ""}`}
          />
        </Link>
      </div>

      {/* Loading */}
      {loading && (
        <p className="py-12 sm:py-16 text-center text-sm text-gray-500">
          {t("loadingNewArrivals")}
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="py-10 sm:py-12 text-center text-sm text-red-500">
          {t("newArrivalsError")}
        </p>
      )}

      {/* Empty Products */}
      {!loading && !error && products.length === 0 && (
        <p className="py-10 sm:py-12 text-center text-sm text-gray-500">
          {t("noNewProducts")}
        </p>
      )}

      {/* Products */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-5 md:gap-6">
          {products.map((product) => (
            <Link
              to={`/product/${product._id}`}
              key={product._id}
              className="relative group min-w-0"
            >
              {/* Image Frame */}
              <div className="relative aspect-[4/5] w-full overflow-hidden border border-gray-200 bg-white">
                {/* Product Image */}
                <img
                  src={
                    typeof product.image === "string"
                      ? product.image
                      : product.image?.url || product.images?.[0]?.url || ""
                  }
                  alt={product.name || "CHRONOS product"}
                  loading="lazy"
                  className="w-full h-full object-contain p-5 sm:p-6 md:p-7 transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Product Details */}
              <div className="text-center pt-4 sm:pt-5">
                <h3 className="text-sm sm:text-base tracking-wide text-[#222] line-clamp-2">
                  {product.name}
                </h3>

                <p className="text-sm sm:text-base font-semibold text-gray-500 mt-2">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Mobile View All */}
      <div className="flex sm:hidden justify-center mt-7">
        <Link
          to="/Collection"
          className="flex items-center gap-2 text-xs text-[#222] hover:text-[#a67c00] transition"
        >
          {t("viewAll")}
          <FaArrowRight
            className={`text-[10px] ${isArabic ? "rotate-180" : ""}`}
          />
        </Link>
      </div>
    </section>
  );
};

export default NewArrivals;
