import React from "react";
import picture from "../../assets/picture.png";
import { useCart } from "../../Context/CartContext";

const OrderSummery = () => {
  const { cart } = useCart();

  // Calculate subtotal
  const subtotal = cart.reduce((total, item) => {
    return total + Number(item.price || 0) * Number(item.quantity || 0);
  }, 0);

  // Existing 15% tax
  const tax = subtotal * 0.15;

  const shipping = 0;
  const total = subtotal + tax + shipping;

  const formatPrice = (price) => {
    return `$${Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <div className="h-fit w-full min-w-0 bg-gray-200 p-4 sm:p-5">
      {/* Heading */}
      <h2 className="mb-5 flex flex-wrap items-center gap-2 text-sm font-semibold sm:text-base">
        Order Summary
        <span className="text-xs font-normal text-gray-500 sm:text-sm">
          ({cart.length} {cart.length === 1 ? "item" : "items"})
        </span>
      </h2>

      {/* Cart Products */}
      <div className="max-h-[320px] space-y-4 overflow-y-auto pr-1">
        {cart.length === 0 ? (
          <p className="py-5 text-center text-xs text-gray-500 sm:text-sm">
            Your cart is empty.
          </p>
        ) : (
          cart.map((item, index) => {
            const productName = item.name || item.productName || "Product";

            const rawImage =
              item.selectedVariant?.images?.[0] ||
              item.image ||
              item.images?.[0];

            const productImage =
              typeof rawImage === "string"
                ? rawImage
                : rawImage?.url || rawImage?.secure_url || picture;

            const selectedSize =
              item.selectedVariant?.options?.find(
                (option) => option.name?.toLowerCase() === "size",
              )?.value || item.size;

            return (
              <div
                key={item.cartItemId || `${item._id}-${item.size || index}`}
                className="flex min-w-0 gap-3 border-b border-gray-400 pb-4"
              >
                {/* Product Image */}
                <img
                  src={productImage}
                  alt={productName}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = picture;
                  }}
                  className="h-14 w-14 shrink-0 bg-white object-contain p-1 sm:h-16 sm:w-16"
                />

                {/* Product Details */}
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-[10px] font-semibold uppercase sm:text-xs">
                    {productName}
                  </h3>

                  {item.brand && (
                    <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                      {item.brand}
                    </p>
                  )}

                  {selectedSize && (
                    <p className="mt-1 text-[10px] text-gray-600 sm:text-xs">
                      Size: {selectedSize}
                    </p>
                  )}

                  <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                    Qty: {item.quantity}
                  </p>

                  <p className="mt-1 text-xs font-medium sm:text-sm">
                    {formatPrice(Number(item.price) * Number(item.quantity))}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Price Details */}
      <div className="mt-5 space-y-3 border-b border-gray-400 pb-4 text-[11px] text-gray-600 sm:text-xs">
        <div className="flex justify-between gap-3">
          <span>Subtotal</span>
          <span className="shrink-0">{formatPrice(subtotal)}</span>
        </div>

        <div className="flex justify-between gap-3">
          <span>Shipping</span>
          <span className="shrink-0 font-medium text-green-700">Free</span>
        </div>

        <div className="flex justify-between gap-3">
          <span>Tax (15%)</span>
          <span className="shrink-0">{formatPrice(tax)}</span>
        </div>
      </div>

      {/* Final Total */}
      <div className="mt-4 flex items-center justify-between gap-3 text-sm font-semibold sm:text-base">
        <span>Total</span>
        <span className="shrink-0">{formatPrice(total)}</span>
      </div>

      {/* Secure Checkout */}
      <p className="mt-4 text-center text-[9px] leading-relaxed text-gray-500 sm:text-[10px]">
        Secure checkout · Your order is protected
      </p>
    </div>
  );
};

export default OrderSummery;
