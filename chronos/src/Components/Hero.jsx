import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Home from "../assets/Home.jpg";

const API_URL = "https://chronosbe.onrender.com/api/v1";

// GET PRODUCT IMAGE
const getImageUrl = (image) => {
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || "";
};

const Hero = () => {
  const navigate = useNavigate();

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

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* BACKGROUND IMAGE */}
      <img src={Home} alt="Chronos" className="w-full h-full object-cover" />

      {/* HERO CONTENT */}
      <div className="absolute left-6 md:left-16 top-1/2 -translate-y-1/2 max-w-2xl">
        <p className="inline-block rounded-full border border-[#FFEDD0] px-5 py-2 text-sm text-[#FFEDD0] mb-2">
          Curated Excellence Since 1892
        </p>

        <h1
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-4xl md:text-7xl font-semibold leading-tight mb-6"
        >
          <span className="text-white">Not just another</span>
          <br />
          <span className="text-[#f2c035] italic text-5xl md:text-8xl">
            luxury store.
          </span>
        </h1>

        <p className="text-sm md:text-base leading-7 text-white/90 mb-5">
          Discover an extraordinary collection of luxury timepieces, bespoke
          <br className="hidden md:block" />
          accessories, and museum-quality paintings crafted for the discerning
          <br className="hidden md:block" />
          collector.
        </p>

        {/* EXPLORE COLLECTION */}
        <button
          onClick={() => navigate("/Collection")}
          className="border border-[#FFEDD0] text-white px-8 py-3 rounded-full text-sm tracking-widest hover:bg-[#FFEDD0] hover:text-black transition duration-300"
        >
          Explore Collection
        </button>
      </div>

      {/* REAL DATABASE PRODUCT */}
      {!productLoading && heroProduct && (
        <div
          onClick={() => navigate(`/product/${heroProduct._id}`)}
          className="absolute bottom-10 right-5 md:bottom-16 md:right-28 flex flex-col items-center cursor-pointer group"
        >
          {/* PRODUCT IMAGE */}
          <div className="w-36 h-36 md:w-52 md:h-52 border border-white/20 bg-black/20 overflow-hidden">
            <img
              src={heroProduct.displayImage}
              alt={heroProduct.name}
              className="w-full h-full object-contain p-2 group-hover:scale-110 transition duration-500"
            />
          </div>

          {/* BRAND */}
          <p className="text-[#f2c035] text-xs md:text-sm tracking-wider font-medium mt-3 uppercase">
            {heroProduct.brand || heroProduct.category || "CHRONOS"}
          </p>

          {/* REAL PRODUCT NAME */}
          <p className="text-white text-sm md:text-lg tracking-wider mt-2 text-center">
            {heroProduct.name || heroProduct.productName}
          </p>

          {/* REAL PRICE */}
          <p className="text-white/80 text-sm mt-2">
            {formatPrice(heroProduct.price)}
          </p>
        </div>
      )}

      {/* NO PRODUCT */}
      {!productLoading && !heroProduct && (
        <div className="absolute bottom-16 right-10 text-white text-sm">
          No products available
        </div>
      )}
    </div>
  );
};

export default Hero;
