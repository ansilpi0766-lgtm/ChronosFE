import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";

const Cart = () => {
  const navigate = useNavigate();

  const { cart, removeFromCart, updateQuantity, cartTotal, cartCount } =
    useCart();

  const formatPrice = (price) =>
    `AED ${Number(price || 0).toLocaleString("en-AE")}`;

  // Get product image
  const getProductImage = (item) => {
    const selectedImage = item.selectedVariant?.images?.[0];

    if (selectedImage) {
      return typeof selectedImage === "string"
        ? selectedImage
        : selectedImage.url || selectedImage.secure_url || "";
    }

    if (item.image) {
      return typeof item.image === "string"
        ? item.image
        : item.image.url || item.image.secure_url || "";
    }

    if (Array.isArray(item.images) && item.images.length > 0) {
      const firstImage = item.images[0];

      return typeof firstImage === "string"
        ? firstImage
        : firstImage?.url || firstImage?.secure_url || "";
    }

    return "";
  };

  const goToCollection = () => navigate("/Collection");

  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-5 py-16 text-center text-[#421713]">
        <ShoppingBag size={45} strokeWidth={1} className="text-gray-400 mb-5" />

        <h1 className="text-2xl sm:text-3xl font-semibold">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-xs sm:text-sm text-gray-500 max-w-sm leading-6">
          Explore our collection and find your perfect timepiece.
        </p>

        <button
          onClick={goToCollection}
          className="mt-6 bg-[#421713] text-white px-6 sm:px-8 py-3 sm:py-4 text-[10px] sm:text-xs tracking-wider hover:bg-[#f2c035] hover:text-black transition"
        >
          EXPLORE COLLECTION
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-4 sm:px-6 md:px-10 py-8 sm:py-10 md:py-14 text-[#421713]">
      <div className="max-w-[1200px] mx-auto">
        {/* HEADER */}
        <div className="flex items-end justify-between gap-3 mb-7 sm:mb-10">
          <div>
            <p className="text-[9px] sm:text-[10px] tracking-[2px] sm:tracking-[3px] text-gray-400">
              YOUR SELECTION
            </p>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-2">
              Shopping Cart
            </h1>
          </div>

          <p className="text-[10px] sm:text-xs text-gray-500 whitespace-nowrap">
            {cartCount} {cartCount === 1 ? "ITEM" : "ITEMS"}
          </p>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* CART ITEMS */}
          <div className="lg:col-span-2 space-y-5 sm:space-y-7 min-w-0">
            {cart.map((item) => {
              const itemId = item.cartItemId;
              const image = getProductImage(item);
              const stock = item.cartStock;

              return (
                <div
                  key={itemId}
                  className="flex gap-3 sm:gap-5 md:gap-6 border-b border-gray-200 pb-5 sm:pb-7 min-w-0"
                >
                  {/* PRODUCT IMAGE */}
                  <div className="w-24 h-28 sm:w-32 sm:h-36 md:w-36 md:h-40 shrink-0 bg-gray-50">
                    {image ? (
                      <img
                        src={image}
                        alt={item.name || item.productName || "Product"}
                        loading="lazy"
                        className="w-full h-full object-contain p-2 sm:p-3"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="text-gray-300" size={25} />
                      </div>
                    )}
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="text-[8px] sm:text-[9px] tracking-[1.5px] sm:tracking-[2px] text-gray-400 uppercase">
                          {item.brand || "CHRONOS"}
                        </p>

                        <h2 className="text-xs sm:text-sm md:text-base font-semibold mt-2 uppercase leading-5 break-words">
                          {item.name || item.productName}
                        </h2>
                      </div>

                      {/* REMOVE */}
                      <button
                        onClick={() => removeFromCart(itemId)}
                        className="text-gray-400 hover:text-red-600 transition p-1 shrink-0"
                        aria-label="Remove product"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* SIZE */}
                    {item.size && (
                      <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
                        Size:{" "}
                        <span className="font-semibold text-[#421713]">
                          {item.size}
                        </span>
                      </p>
                    )}

                    {/* VARIANT */}
                    {item.selectedVariant?.options?.map((option, index) => (
                      <p
                        key={index}
                        className="text-[10px] sm:text-xs text-gray-500 mt-1"
                      >
                        {option.name}: {option.value}
                      </p>
                    ))}

                    {/* PRICE */}
                    <p className="text-xs sm:text-sm font-semibold mt-3">
                      {formatPrice(item.price)}
                    </p>

                    {/* QUANTITY AND TOTAL */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-3 sm:mt-4">
                      <div className="flex items-center border border-gray-200">
                        <button
                          onClick={() =>
                            updateQuantity(itemId, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="px-3 sm:px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-30 transition"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span className="text-xs px-2 sm:px-3 min-w-[32px] text-center">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(itemId, item.quantity + 1)
                          }
                          disabled={
                            Number.isFinite(stock) &&
                            stock > 0 &&
                            item.quantity >= stock
                          }
                          className="px-3 sm:px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-30 transition"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold">
                        {formatPrice(Number(item.price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* WISHLIST */}
          <Link
            to="/wishlist"
            className="relative flex items-center justify-center"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={19} />

            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFC400] text-[9px] text-black">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* CART */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center justify-center"
            aria-label={t("cart")}
          >
            <ShoppingCart size={19} />

            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFC400] text-[9px] text-black">
                {cartCount}
              </span>
            )}
          </button>

          {/* ORDER SUMMARY */}
          <div className="bg-[#f8f6f2] p-4 sm:p-6 md:p-7 h-fit w-full min-w-0 lg:sticky lg:top-24">
            <h2 className="text-lg sm:text-xl font-serif mb-6">
              Order Summary
            </h2>

            <div className="flex justify-between gap-3 text-xs sm:text-sm mb-4">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium">{formatPrice(cartTotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-xs sm:text-sm mb-4">
              <span className="text-gray-500">Shipping</span>
              <span className="text-green-700">Complimentary</span>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center gap-3">
              <span className="font-semibold text-sm">Total</span>

              <span className="font-semibold text-base sm:text-lg">
                {formatPrice(cartTotal)}
              </span>
            </div>

            {/* CHECKOUT */}
            <button
              onClick={() => navigate("/checkout")}
              className="w-full bg-[#421713] text-white py-3.5 sm:py-4 mt-7 text-[9px] sm:text-[10px] tracking-[1.5px] sm:tracking-[2px] flex items-center justify-center gap-2 sm:gap-3 hover:bg-[#f2c035] hover:text-black transition"
            >
              PROCEED TO CHECKOUT
              <ArrowRight size={14} />
            </button>

            {/* CONTINUE SHOPPING */}
            <button
              onClick={goToCollection}
              className="w-full border border-gray-300 py-3 mt-3 text-[9px] sm:text-[10px] tracking-wider hover:border-[#421713] transition"
            >
              CONTINUE SHOPPING
            </button>

            <p className="text-[9px] sm:text-[10px] text-gray-400 text-center mt-5 leading-5">
              Secure checkout · Authentic products · Complimentary shipping
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
