import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import imagebg from "../assets/imagebg.png";
import { useLanguage } from "../Context/LanguageContext";

const API_URL = "https://chronosbe.onrender.com/api/v1";

// GET PRODUCT IMAGE
const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || "";
};

const Hero = () => {
  const navigate = useNavigate();
  const { t, isArabic } = useLanguage();

  const [heroProduct, setHeroProduct] = useState(null);
  const [productLoading, setProductLoading] = useState(true);

  // FETCH REAL PRODUCTS
  useEffect(() => {
    const fetchHeroProduct = async () => {
      try {
        const response = await axios.get(`${API_URL}/products`);

        const data = response.data;

        const products = Array.isArray(data)
          ? data
          : data.products || data.data?.products || data.data || [];

        const activeProducts = products.filter(
          (product) =>
            product.isPublished !== false && product.isActive !== false,
        );

        // FEATURED PRODUCT FIRST
        const selectedProduct =
          activeProducts.find((product) => product.isFeatured) ||
          activeProducts[0];

        if (selectedProduct) {
          const image =
            getImageUrl(selectedProduct.image) ||
            getImageUrl(selectedProduct.images?.[0]);

          if (image) {
            setHeroProduct({
              ...selectedProduct,
              displayImage: image,
            });
          }
        }
      } catch (error) {
        console.error("Hero product error:", error);
      } finally {
        setProductLoading(false);
      }
    };

    fetchHeroProduct();
  }, []);

  // PRICE FORMAT
  const formatPrice = (price) => {
    if (price === undefined || price === null) return "";

    return `AED ${Number(price).toLocaleString("en-AE")}`;
  };

  return (
    <section
      dir="ltr"
      className="relative w-full h-[100svh] min-h-[560px] md:min-h-[650px] overflow-hidden bg-[#421713]"
    >
      {/* BACKGROUND WATCH IMAGE */}
      <img
        src={imagebg}
        alt={t("heroImageAlt")}
        className="absolute inset-0 w-full h-full object-cover object-[65%_center] sm:object-center"
      />

      {/* BURGUNDY GRADIENT - NEVER CHANGES DIRECTION */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#421713] via-[#421713]/95 via-50% to-[#421713]/10" />

      {/* DARK IMAGE BLEND */}
      <div className="absolute inset-0 bg-[#210806]/10" />

      {/* HERO CONTENT - ALWAYS LEFT */}
      <div className="relative z-10 flex items-center justify-start w-full h-full px-6 sm:px-10 md:px-16 lg:px-[7.8%]">
        <div className="w-full max-w-[550px] mt-[-10px] sm:mt-0 text-left">
          {/* BRAND NAME */}
          <p
            dir="ltr"
            className="text-[#FFEDD0] text-2xl sm:text-[27px] md:text-[29px] tracking-[2px] mb-4 sm:mb-5 text-left"
            style={{
              fontFamily: "'Playfair Display', serif",
            }}
          >
            CHRONOS
          </p>

          {/* MAIN HEADING */}
          <h1
            dir="ltr"
            className="text-white text-[40px] min-[480px]:text-5xl md:text-[54px] lg:text-[58px] xl:text-[62px] leading-[1.35] md:leading-[1.2] tracking-[-1.5px] font-semibold text-left"
            style={{
              fontFamily: isArabic
                ? "Arial, sans-serif"
                : "'Playfair Display', serif",
            }}
          >
            {t("heroHeadingLine1")}
            <br />
            {t("heroHeadingLine2")}
          </h1>

          {/* EXPLORE BUTTON */}
          <button
            type="button"
            onClick={() => navigate("/Collection")}
            className="mt-8 sm:mt-10 w-[195px] sm:w-[230px] h-[48px] sm:h-[51px] rounded-full border border-[#875047] bg-[#250907]/80 text-white text-sm font-medium hover:bg-[#FFEDD0] hover:text-[#421713] hover:border-[#FFEDD0] transition-all duration-300"
          >
            {t("explore")}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
