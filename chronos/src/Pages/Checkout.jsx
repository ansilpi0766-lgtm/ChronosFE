import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

import CheckoutStep from "../Components/Components/CheckoutStep";
import ShippingForm from "../Components/Components/ShippingForm";
import PaymentForm from "../Components/Components/PaymentForm";
import OrderSummery from "../Components/Components/OrderSummery";

import { useCart } from "../Context/CartContext";
import { useLanguage } from "../Context/LanguageContext";
import { api } from "../Services/api";

const normalize = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const Checkout = () => {
  const navigate = useNavigate();

  const { cart } = useCart();
  const { t, isArabic } = useLanguage();

  const [step, setStep] = useState(() => {
    return Number(sessionStorage.getItem("checkoutStep")) || 1;
  });

  const [shipping, setShipping] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("checkoutShipping")) || null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // ========================================
  // SAVE CHECKOUT DATA
  // ========================================

  useEffect(() => {
    sessionStorage.setItem("checkoutStep", String(step));
  }, [step]);

  useEffect(() => {
    if (shipping) {
      sessionStorage.setItem("checkoutShipping", JSON.stringify(shipping));
    }
  }, [shipping]);

  // ========================================
  // PRICE FORMAT
  // ========================================

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
    }).format(Number(price) || 0);

  // ========================================
  // SHIPPING NEXT
  // ========================================

  const handleShippingNext = () => {
    if (!shipping) {
      setError(
        t("pleaseCompleteShippingDetails") ||
          "Please complete your shipping details.",
      );
      return;
    }

    setError("");
    setStep(2);
  };

  // ========================================
  // PLACE ORDER / STRIPE CHECKOUT
  // ========================================

  const handlePlaceOrder = async () => {
    if (isLoading) return;

    setError("");

    // Check shipping
    if (!shipping) {
      setError(
        t("pleaseCompleteShippingDetails") ||
          "Please complete your shipping details.",
      );
      setStep(1);
      return;
    }

    // Check cart
    if (!cart || cart.length === 0) {
      setError(t("cartEmptyError") || "Your cart is empty.");
      return;
    }

    // Check authentication
    const token = localStorage.getItem("token");

    if (!token) {
      sessionStorage.setItem("checkoutShipping", JSON.stringify(shipping));

      sessionStorage.setItem("checkoutStep", "3");

      navigate("/login", {
        state: { from: "/checkout" },
      });

      return;
    }

    try {
      setIsLoading(true);

      // ========================================
      // PREPARE PRODUCTS
      // ========================================

      const products = cart.map((item) => {
        const selectedVariant = item.selectedVariant || null;

        const variantOptions =
          selectedVariant?.options || item.variantOptions || [];

        const selectedSize =
          variantOptions.find((option) => normalize(option.name) === "size")
            ?.value ||
          item.size ||
          "";

        const selectedColor =
          variantOptions.find((option) =>
            ["color", "colour"].includes(normalize(option.name)),
          )?.value || "";

        // Product with variants must have a selection.
        const hasVariants =
          Array.isArray(item.variants) && item.variants.length > 0;

        if (hasVariants && !selectedVariant?.sku && !item.sku) {
          throw new Error(
            `Please select a variant for ${
              item.name || item.productName || "this product"
            }. Remove it from your cart and select the options again.`,
          );
        }

        return {
          product: item._id,
          quantity: Number(item.quantity),
          size: selectedSize,
          variantSku: selectedVariant?.sku || item.sku || "",
          variantOptions,
          selectedColor,
        };
      });

      console.log("========== CHECKOUT PRODUCTS ==========");
      console.log(JSON.stringify(products, null, 2));

      // ========================================
      // SHIPPING ADDRESS
      // ========================================

      const shippingAddress = [
        shipping.firstName,
        shipping.lastName,
        shipping.phone,
        shipping.email,
        shipping.address,
        shipping.city,
        shipping.postalCode,
        shipping.country,
      ]
        .filter(Boolean)
        .join(", ");

      if (!shippingAddress.trim()) {
        throw new Error("Please enter a valid shipping address.");
      }

      // ========================================
      // CREATE STRIPE SESSION
      // ========================================

      const response = await api.post("/payments/create-checkout-session", {
        products,
        shippingAddress,
      });

      console.log("STRIPE RESPONSE:", response.data);

      if (!response.data?.url) {
        throw new Error("Stripe checkout URL was not received.");
      }

      // Redirect to Stripe
      window.location.assign(response.data.url);
    } catch (err) {
      console.error("========== STRIPE CHECKOUT ERROR ==========");

      console.error("Status:", err.response?.status);
      console.error("Backend response:", err.response?.data);
      console.error("Error:", err.message);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment. Please try again.",
      );

      setIsLoading(false);
    }
  };

  // ========================================
  // STRIPE RETURN HANDLING
  // ========================================

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const payment = params.get("payment");
    const sessionId = params.get("session_id");

    if (payment === "success" && sessionId) {
      navigate(`/payment-success?session_id=${encodeURIComponent(sessionId)}`, {
        replace: true,
      });
    }

    if (payment === "cancel") {
      setError(
        t("paymentCancelled") || "Payment was cancelled. You can try again.",
      );

      setStep(3);
    }
  }, [navigate, t]);

  // ========================================
  // DISPLAY VARIANT INFORMATION
  // ========================================

  const getVariantDetails = (item) => {
    const options = item.selectedVariant?.options || item.variantOptions || [];

    const size =
      options.find((option) => normalize(option.name) === "size")?.value ||
      item.size ||
      "";

    const color =
      options.find((option) =>
        ["color", "colour"].includes(normalize(option.name)),
      )?.value || "";

    return { size, color };
  };

  // ========================================
  // JSX
  // ========================================

  return (
    <div
      dir="ltr"
      className="min-h-screen w-full overflow-x-hidden bg-white px-4 py-8 text-[#421713] sm:px-6 sm:py-10 md:py-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* BREADCRUMB */}

        <p
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-6 text-xs text-gray-400 sm:mb-8 sm:text-sm"
        >
          {t("home") || "Home"} <span className="px-1">&gt;</span>
          <span className="text-gray-600">{t("checkout") || "Checkout"}</span>
        </p>

        {/* PAGE TITLE */}

        <h1
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-6 text-2xl font-medium sm:text-3xl"
        >
          {t("checkoutTitle") || "Checkout"}
        </h1>

        {/* CHECKOUT STEPS */}

        <div className="mb-8 flex w-full justify-start sm:mb-12">
          <CheckoutStep step={step} />
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            dir={isArabic ? "rtl" : "ltr"}
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {/* MAIN CONTENT */}

        <div className="flex min-w-0 flex-col items-start gap-8 lg:flex-row lg:gap-10 xl:gap-12">
          {/* LEFT SIDE */}

          <div className="w-full min-w-0 flex-1">
            {/* STEP 1: SHIPPING */}

            {step === 1 && (
              <ShippingForm
                onNext={handleShippingNext}
                onShippingChange={(data) => {
                  setShipping(data);
                  setError("");
                }}
              />
            )}

            {/* STEP 2: PAYMENT */}

            {step === 2 && (
              <PaymentForm
                onNext={() => {
                  setError("");
                  setStep(3);
                }}
                onBack={() => {
                  setError("");
                  setStep(1);
                }}
              />
            )}

            {/* STEP 3: ORDER REVIEW */}

            {step === 3 && (
              <div className="w-full min-w-0">
                {/* BACK BUTTON */}

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(2);
                  }}
                  className="mb-6 flex items-center gap-2 text-sm text-gray-400 transition hover:text-gray-700"
                >
                  <span>←</span>
                  <span>{t("back") || "Back"}</span>
                </button>

                {/* SHIPPING DETAILS */}

                <h2
                  dir={isArabic ? "rtl" : "ltr"}
                  className="mb-5 flex items-center gap-2 text-lg font-medium sm:text-xl"
                >
                  <FaMapMarkerAlt />
                  {t("shippingTo") || "Shipping To"}
                </h2>

                {shipping && (
                  <div
                    dir={isArabic ? "rtl" : "ltr"}
                    className="mb-8 break-words text-sm leading-7 text-gray-600"
                  >
                    <p>
                      {shipping.firstName} {shipping.lastName}
                    </p>

                    <p>{shipping.email}</p>

                    <p dir="ltr" className="text-left">
                      {shipping.phone}
                    </p>

                    <p>{shipping.address}</p>

                    <p>
                      {shipping.city}, {shipping.postalCode}
                    </p>

                    <p>{shipping.country}</p>
                  </div>
                )}

                {/* ORDER ITEMS */}

                <div className="mb-6 border-y border-gray-200 py-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#421713]">
                    {t("orderItems") || "Order Items"} ({cart.length})
                  </h3>

                  {cart.map((item) => {
                    const { size, color } = getVariantDetails(item);

                    return (
                      <div
                        key={item.cartItemId || item._id}
                        className="flex items-start justify-between gap-4 border-b border-gray-100 py-4 last:border-0"
                      >
                        {/* PRODUCT DETAILS */}

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm font-medium text-gray-800">
                            {item.name || item.productName || "Product"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {t("quantity") || "Quantity"}: {item.quantity}
                          </p>

                          {size && (
                            <p className="mt-1 text-xs text-gray-500">
                              {t("size") || "Size"}: {size}
                            </p>
                          )}

                          {color && (
                            <p className="mt-1 text-xs text-gray-500">
                              {t("color") || "Color"}: {color}
                            </p>
                          )}

                          {item.selectedVariant?.sku && (
                            <p className="mt-1 text-[10px] text-gray-400">
                              SKU: {item.selectedVariant.sku}
                            </p>
                          )}
                        </div>

                        {/* PRICE */}

                        <p
                          dir="ltr"
                          className="shrink-0 whitespace-nowrap text-sm font-medium text-[#421713]"
                        >
                          {formatPrice(
                            Number(item.price) * Number(item.quantity),
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* PLACE ORDER BUTTON */}

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isLoading || cart.length === 0}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#FFC400] px-4 text-sm font-semibold tracking-wide text-black transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading
                    ? "Redirecting to Stripe..."
                    : t("placeOrder") || "Place Order"}

                  <span>🔒</span>
                </button>

                {/* SECURE PAYMENT */}

                <p className="mt-4 text-center text-xs text-gray-400">
                  {t("securePaymentPoweredByStripe") ||
                    "Secure payment powered by Stripe"}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: ORDER SUMMARY */}

          <div className="w-full min-w-0 lg:sticky lg:top-6 lg:w-[320px] lg:flex-none xl:w-[350px]">
            <OrderSummery />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
