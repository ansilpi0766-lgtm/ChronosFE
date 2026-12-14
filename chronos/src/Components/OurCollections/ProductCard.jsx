import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaRegHeart, FaHeart, FaShoppingBag } from "react-icons/fa";
import { X } from "lucide-react";

import { useCart } from "../../Context/CartContext";
import { useWishlist } from "../../Context/WishlistContext";
import { toast } from "react-toastify";

// ========================================
// PRODUCT IMAGE HELPER
// ========================================

const getImageUrl = (product) => {
  const rawImage = product.image || product.images?.[0];

  if (!rawImage) return "";

  if (typeof rawImage === "string") {
    return rawImage;
  }

  return rawImage.url || rawImage.secure_url || rawImage.image || "";
};

// ========================================
// PRODUCT CARD
// ========================================

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [imageError, setImageError] = useState(false);
  const [showBuyNowModal, setShowBuyNowModal] = useState(false);

  if (!product) return null;

  const productId = product._id || product.id;
  const imageUrl = getImageUrl(product);

  const price = Number(product.price || 0);

  const formattedPrice = `AED ${price.toLocaleString("en-AE")}`;

  // Check whether this product has selectable variants
  const hasVariants =
    Array.isArray(product.variants) && product.variants.length > 0;

  const isProductWishlisted = isWishlisted(productId);

  // ========================================
  // PRODUCT NAVIGATION
  // ========================================

  const handleProductClick = () => {
    if (!productId) return;

    navigate(`/product/${productId}`);
  };

  // ========================================
  // ADD TO CART
  // ========================================

  const handleAddToCart = (event) => {
    event.stopPropagation();

    if (!productId) {
      toast.error("Product information is unavailable.");
      return;
    }

    // Variant products must go through Product Details
    if (hasVariants) {
      toast.info("Please select your size and color first.");

      navigate(`/product/${productId}`);

      return;
    }

    try {
      addToCart(product);
      toast.success("Product added to cart!");
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Unable to add product to cart.");
    }
  };

  // ========================================
  // BUY NOW
  // ========================================

  const handleBuyNow = (event) => {
    event.stopPropagation();

    if (!productId) {
      toast.error("Product information is unavailable.");
      return;
    }

    // Variant products must be selected first
    if (hasVariants) {
      toast.info("Please select your product options first.");

      navigate(`/product/${productId}`, {
        state: { buyNow: true },
      });

      return;
    }

    setShowBuyNowModal(true);
  };

  // ========================================
  // CONTINUE TO CHECKOUT
  // ========================================

  const handleContinueCheckout = () => {
    try {
      addToCart(product);

      setShowBuyNowModal(false);

      navigate("/checkout");
    } catch (error) {
      console.error("Buy now error:", error);
      toast.error("Unable to proceed.");
    }
  };

  // ========================================
  // WISHLIST
  // ========================================

  const handleWishlist = (event) => {
    event.stopPropagation();

    if (!productId) {
      toast.error("Unable to save this product.");
      return;
    }

    const added = toggleWishlist(product);

    if (added) {
      toast.success("Added to wishlist!");
    } else {
      toast.info("Removed from wishlist.");
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <>
      <article className="group flex h-full min-w-0 flex-col overflow-hidden bg-white">
        {/* PRODUCT IMAGE */}

        <div
          onClick={handleProductClick}
          className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F8F7F5]"
        >
          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={product.name || "CHRONOS product"}
              loading="lazy"
              onError={() => setImageError(true)}
              className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 sm:p-4"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="text-xs text-gray-400">Image unavailable</span>
            </div>
          )}

          {/* WISHLIST HEART */}

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              isProductWishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            aria-pressed={isProductWishlisted}
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm transition hover:bg-[#421713] hover:text-white sm:right-3 sm:top-3 sm:h-9 sm:w-9"
          >
            {isProductWishlisted ? (
              <FaHeart className="text-sm text-red-500" />
            ) : (
              <FaRegHeart className="text-sm text-gray-700" />
            )}
          </button>
        </div>

        {/* PRODUCT DETAILS */}

        <div className="flex flex-1 flex-col items-center px-2 pb-3 pt-4 text-center sm:px-3 sm:pb-4">
          {/* PRODUCT NAME */}

          <h3
            onClick={handleProductClick}
            className="flex min-h-[42px] w-full cursor-pointer items-center justify-center text-center text-[11px] font-medium leading-5 text-[#421713] transition hover:text-[#a17b32] sm:min-h-[48px] sm:text-sm"
          >
            {product.name || "Untitled Product"}
          </h3>

          {/* PRICE */}

          <p className="mt-2 w-full text-center text-xs font-semibold text-[#421713] sm:text-sm">
            {formattedPrice}
          </p>

          {/* ACTION BUTTONS */}

          <div className="mt-auto flex w-full items-center justify-center gap-2 pt-4">
            {/* BUY NOW */}

            <button
              type="button"
              onClick={handleBuyNow}
              className="flex min-h-[40px] flex-1 items-center justify-center bg-[#f2c035] px-2 py-2 text-[9px] font-semibold tracking-wide text-black transition duration-300 hover:bg-black hover:text-white sm:text-[10px]"
            >
              BUY NOW
            </button>

            {/* ADD TO CART */}

            <button
              type="button"
              onClick={handleAddToCart}
              aria-label="Add to cart"
              title="Add to cart"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#421713] text-[#421713] transition duration-300 hover:bg-[#421713] hover:text-white"
            >
              <FaShoppingBag className="text-sm" />
            </button>
          </div>
        </div>
      </article>

      {/* BUY NOW POPUP */}

      {showBuyNowModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setShowBuyNowModal(false)}
        >
          <div
            className="relative w-full max-w-[420px] bg-white p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={() => setShowBuyNowModal(false)}
              aria-label="Close popup"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center text-gray-500 transition hover:bg-gray-100 hover:text-[#421713]"
            >
              <X size={20} />
            </button>

            <p className="text-center text-[10px] font-semibold tracking-[3px] text-[#a17b32]">
              CHRONOS
            </p>

            <h2 className="mt-3 text-center text-xl font-semibold text-[#421713]">
              Ready to purchase?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Review your selected product before continuing.
            </p>

            {/* PRODUCT DETAILS */}

            <div className="mt-6 flex items-center gap-4 border-y border-gray-100 py-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center bg-[#F8F7F5]">
                {imageUrl && !imageError ? (
                  <img
                    src={imageUrl}
                    alt={product.name}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <span className="text-xs text-gray-400">No image</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-[#421713]">
                  {product.name}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#421713]">
                  {formattedPrice}
                </p>
              </div>
            </div>

            {/* CHECKOUT BUTTON */}

            <button
              type="button"
              onClick={handleContinueCheckout}
              className="mt-6 flex min-h-[46px] w-full items-center justify-center bg-[#f2c035] px-4 py-3 text-xs font-semibold tracking-wider text-black transition hover:bg-[#421713] hover:text-white"
            >
              CONTINUE TO CHECKOUT
            </button>

            {/* CONTINUE SHOPPING */}

            <button
              type="button"
              onClick={() => setShowBuyNowModal(false)}
              className="mt-3 w-full py-2 text-xs font-medium text-gray-500 transition hover:text-[#421713]"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductCard;
