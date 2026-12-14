import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";

import { useWishlist } from "../Context/WishlistContext";
import { useCart } from "../Context/CartContext";
import { useLanguage } from "../Context/LanguageContext";

const getImageUrl = (product) => {
  const image = product.image || product.images?.[0];

  if (typeof image === "string") return image;

  return image?.url || image?.secure_url || image?.image || "";
};

const Wishlist = () => {
  const navigate = useNavigate();

  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();

  const { addToCart } = useCart();
  const { isArabic, t } = useLanguage();

  // REMOVE PRODUCT
  const handleRemove = (id) => {
    removeFromWishlist(id);
    toast.info(t("removeFromWishlist"));
  };

  // ADD TO CART
  const handleAddToCart = (product) => {
    try {
      addToCart(product);
      toast.success(t("productAddedToCart"));
    } catch (error) {
      console.error("Wishlist cart error:", error);
      toast.error(t("error"));
    }
  };

  // CLEAR WISHLIST
  const handleClearWishlist = () => {
    clearWishlist();
    toast.success(t("wishlistCleared"));
  };

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      lang={isArabic ? "ar" : "en"}
      className="min-h-screen w-full bg-[#F8F5EF] px-4 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <div className="mx-auto max-w-[1250px]">
        {/* HEADER */}
        <div className="mb-10 border-b border-[#421713]/20 pb-6">
          <div className="flex items-center gap-3">
            <Heart size={25} className="text-[#421713]" />

            <h1 className="font-serif text-3xl font-semibold text-[#421713] sm:text-4xl">
              {t("wishlist")}
            </h1>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            {t("wishlistDescription")}
          </p>

          <p className="mt-2 text-xs font-medium tracking-wider text-[#A17B32]">
            {wishlist.length} {t("savedProducts")}
          </p>
        </div>

        {/* EMPTY WISHLIST */}
        {wishlist.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <Heart size={55} strokeWidth={1} className="text-[#421713]/40" />

            <h2 className="mt-6 font-serif text-2xl text-[#421713]">
              {t("emptyWishlist")}
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
              {t("wishlistDescription")}
            </p>

            <Link
              to="/Collection"
              className="mt-7 inline-flex items-center gap-2 bg-[#421713] px-7 py-3 text-xs font-semibold tracking-wider text-white transition hover:bg-[#A17B32]"
            >
              <ArrowLeft size={15} />
              {t("exploreCollection")}
            </Link>
          </div>
        ) : (
          <>
            {/* WISHLIST PRODUCTS */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-8">
              {wishlist.map((product) => {
                const id = product._id || product.id;
                const image = getImageUrl(product);

                return (
                  <article
                    key={id}
                    className="group flex flex-col overflow-hidden bg-white shadow-sm transition hover:shadow-lg"
                  >
                    {/* PRODUCT IMAGE */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F7F5]">
                      {image ? (
                        <img
                          src={image}
                          alt={product.name || "CHRONOS product"}
                          onClick={() => navigate(`/product/${id}`)}
                          className="h-full w-full cursor-pointer object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                          Image unavailable
                        </div>
                      )}

                      {/* REMOVE HEART */}
                      <button
                        type="button"
                        onClick={() => handleRemove(id)}
                        aria-label={t("removeFromWishlist")}
                        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow transition hover:bg-[#421713] hover:text-white"
                      >
                        <Heart size={17} fill="currentColor" />
                      </button>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="flex flex-1 flex-col p-3 text-center sm:p-4">
                      <h3
                        onClick={() => navigate(`/product/${id}`)}
                        className="flex min-h-10 cursor-pointer items-center justify-center text-xs font-medium text-[#421713] hover:text-[#A17B32] sm:text-sm"
                      >
                        {product.name || "CHRONOS Product"}
                      </h3>

                      {/* PRICE */}
                      <p className="mt-2 text-sm font-semibold text-[#421713]">
                        AED {Number(product.price || 0).toLocaleString("en-AE")}
                      </p>

                      {/* ACTION BUTTONS */}
                      <div className="mt-auto flex gap-2 pt-4">
                        {/* ADD TO CART */}
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className="flex min-h-10 flex-1 items-center justify-center gap-2 bg-[#F2C035] px-2 text-[9px] font-semibold text-black transition hover:bg-[#421713] hover:text-white sm:text-[10px]"
                        >
                          <ShoppingBag size={14} />
                          {t("addToCart")}
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => handleRemove(id)}
                          aria-label={t("removeFromWishlist")}
                          className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#421713] text-[#421713] transition hover:bg-[#421713] hover:text-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* CLEAR ALL */}
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleClearWishlist}
                className="border border-[#421713] px-7 py-3 text-xs font-semibold tracking-wider text-[#421713] transition hover:bg-[#421713] hover:text-white"
              >
                {t("clearWishlist")}
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default Wishlist;
