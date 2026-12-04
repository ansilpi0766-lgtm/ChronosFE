import React from "react";
import { useNavigate } from "react-router-dom";
import { FaRegHeart, FaShoppingBag } from "react-icons/fa";
import { useCart } from "../../Context/CartContext";
import { toast } from "react-toastify";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  if (!product) return null;

  const handleProductClick = () => {
    if (!product._id) {
      toast.error("Product ID not found!");
      return;
    }

    navigate(`/product/${product._id}`);
  };

  const handleAddToCart = () => {
    addToCart(product);

    toast.success(`${product.name} added to cart!`, {
      position: "top-right",
      autoClose: 2000,
      theme: "dark",
    });
  };

  const handleBuyNow = () => {
    addToCart(product);
    navigate("/checkout");
  };

  const productImage =
    typeof product.image === "string"
      ? product.image
      : product.image?.url ||
        product.image?.secure_url ||
        product.images?.[0]?.url ||
        product.images?.[0] ||
        "";

  const formatPrice = (price) => `AED ${Number(price).toLocaleString("en-AE")}`;

  return (
    <div className="group min-w-0 border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-md">
      {/* PRODUCT IMAGE */}
      <div className="relative h-[220px] xs:h-[240px] sm:h-[260px] md:h-[280px] lg:h-[300px] overflow-hidden bg-white">
        <img
          onClick={handleProductClick}
          src={productImage}
          alt={product.name || "CHRONOS product"}
          loading="lazy"
          className="h-full w-full cursor-pointer object-contain p-3 sm:p-4 transition-transform duration-500 group-hover:scale-105"
        />

        {/* WISHLIST */}
        <button
          type="button"
          onClick={() => toast.info("Wishlist feature coming soon!")}
          aria-label="Add to wishlist"
          className="absolute right-2 top-2 sm:right-3 sm:top-3 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 text-lg sm:text-xl text-[#D9A900] shadow-sm transition hover:scale-110"
        >
          <FaRegHeart />
        </button>

        {/* ACTION BUTTONS */}
        <div className="absolute bottom-2 sm:bottom-4 left-0 right-0 flex items-center justify-center gap-2 sm:gap-3 px-2 sm:px-4 opacity-100 translate-y-0 transition-all duration-300 sm:opacity-0 sm:translate-y-3 sm:pointer-events-none sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-hover:pointer-events-auto">
          {/* BUY NOW */}
          <button
            type="button"
            onClick={handleBuyNow}
            className="min-w-0 flex-1 bg-[#FFC900] py-2 sm:py-2.5 text-[10px] sm:text-xs font-semibold text-black transition hover:bg-[#e6b500]"
          >
            BUY NOW
          </button>

          {/* ADD TO CART */}
          <button
            type="button"
            onClick={handleAddToCart}
            aria-label="Add to cart"
            title="Add to Cart"
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center bg-[#EEEEEE] text-[#421713] transition hover:bg-[#dddddd]"
          >
            <FaShoppingBag size={14} />
          </button>
        </div>
      </div>

      {/* PRODUCT INFORMATION */}
      <div className="px-2 sm:px-3 py-3 sm:py-4 text-center">
        <h3
          onClick={handleProductClick}
          className="cursor-pointer break-words text-sm sm:text-base tracking-wide text-[#222222] transition hover:text-[#8B6914] line-clamp-2"
        >
          {product.name}
        </h3>

        <p className="mt-2 text-sm sm:text-base font-semibold text-gray-600">
          {formatPrice(product.price)}
        </p>
      </div>
    </div>
  );
};

export default ProductCard;
