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

const Checkout = () => {
  const navigate = useNavigate();
  const { t, isArabic } = useLanguage();

  // Checkout step
  const [step, setStep] = useState(() => {
    return Number(sessionStorage.getItem("checkoutStep")) || 1;
  });

  // Shipping details
  const [shipping, setShipping] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("checkoutShipping")) || null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { cart } = useCart();

  // Save checkout progress
  useEffect(() => {
    sessionStorage.setItem("checkoutStep", String(step));
  }, [step]);

  useEffect(() => {
    if (shipping) {
      sessionStorage.setItem("checkoutShipping", JSON.stringify(shipping));
    }
  }, [shipping]);

  // AED currency formatter
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
    }).format(Number(price) || 0);
  };

  // START STRIPE CHECKOUT
  const handlePlaceOrder = async () => {
    if (isLoading) return;

    if (!shipping) {
      setError(t("pleaseCompleteShippingDetails"));
      setStep(1);
      return;
    }

    if (!cart || cart.length === 0) {
      setError(t("cartEmptyError"));
      return;
    }

    const token = localStorage.getItem("token");

    // Login verification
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
      setError("");

      // Prepare products for backend
      const products = cart.map((item) => ({
        product: item._id,
        quantity: Number(item.quantity),

        size:
          item.selectedVariant?.options?.find(
            (option) => option.name?.toLowerCase() === "size",
          )?.value ||
          item.size ||
          "",

        variantSku: item.selectedVariant?.sku || "",
      }));

      // Create Stripe Checkout Session
      const response = await api.post("/payments/create-checkout-session", {
        products,

        shippingAddress: [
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
          .join(", "),
      });

      if (!response.data?.url) {
        throw new Error(t("stripeUrlMissing"));
      }

      sessionStorage.setItem("pendingStripeCheckout", "true");

      // Redirect to Stripe hosted checkout
      window.location.assign(response.data.url);
    } catch (err) {
      console.error("========== STRIPE CHECKOUT ERROR ==========");
      console.error("Status:", err.response?.status);
      console.error("Backend response:", err.response?.data);
      console.error("Error message:", err.message);
      console.error("Error code:", err.code);
      console.error("============================================");

      setError(err.response?.data?.message || t("unableToStartPayment"));

      setIsLoading(false);
    }
  };

  // CHECKOUT SUCCESS / CANCEL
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
      setError(t("paymentCancelled"));
      setStep(3);
    }
  }, [navigate, t]);

  // SHIPPING NEXT
  const handleShippingNext = () => {
    if (!shipping) {
      setError(t("pleaseEnterShippingInformation"));
      return;
    }

    setError("");
    setStep(2);
  };

  // RENDER
  return (
    <div
      dir="ltr"
      className="min-h-screen w-full overflow-x-hidden bg-white px-4 py-8 text-[#421713] sm:px-6 sm:py-10 md:py-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Breadcrumb */}
        <p
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-6 text-xs text-gray-400 sm:mb-8 sm:text-sm"
        >
          {t("home")} &gt;{" "}
          <span className="text-gray-600">{t("checkout")}</span>
        </p>

        {/* Heading */}
        <h1
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-5 text-2xl font-medium sm:mb-6 sm:text-3xl"
        >
          {t("checkoutTitle")}
        </h1>

        {/* Checkout Steps */}
        <div className="mb-8 flex w-full justify-start sm:mb-12">
          <CheckoutStep step={step} />
        </div>

        {/* Error Message */}
        {error && (
          <div
            dir={isArabic ? "rtl" : "ltr"}
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:mb-6 sm:p-4 sm:text-sm"
          >
            {error}
          </div>
        )}

        {/* Main Checkout Layout */}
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

            {/* STEP 3: REVIEW ORDER */}
            {step === 3 && (
              <div className="w-full min-w-0">
                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(2);
                  }}
                  className="mb-6 flex items-center gap-2 text-xs text-gray-400 transition hover:text-gray-600 sm:mb-8 sm:text-sm"
                >
                  <span>←</span>
                  <span dir={isArabic ? "rtl" : "ltr"}>{t("back")}</span>
                </button>

                {/* Shipping Heading */}
                <h2
                  dir={isArabic ? "rtl" : "ltr"}
                  className="mb-5 flex items-center gap-2 text-lg font-medium sm:text-xl"
                >
                  <FaMapMarkerAlt className="shrink-0 text-[#421713]" />
                  {t("shippingTo")}
                </h2>

                {/* Shipping Address */}
                {shipping && (
                  <div
                    dir={isArabic ? "rtl" : "ltr"}
                    className="mb-6 break-words text-xs leading-7 text-gray-600 sm:mb-8 sm:text-sm"
                  >
                    <p>
                      {shipping.firstName} {shipping.lastName}
                    </p>

                    <p>{shipping.email}</p>
                    <p dir="ltr" className="text-left">
                      {shipping.phone}
                    </p>

                    {shipping.address && <p>{shipping.address}</p>}

                    <p>
                      {shipping.city}, {shipping.postalCode}
                    </p>

                    <p>{shipping.country}</p>
                  </div>
                )}

                {/* CART ITEMS */}
                <div className="mb-6 border-y border-gray-200 py-4">
                  <h3
                    dir={isArabic ? "rtl" : "ltr"}
                    className="mb-3 text-sm font-semibold text-[#421713]"
                  >
                    {t("orderItems")} ({cart.length})
                  </h3>

                  {cart.map((item) => {
                    const selectedSize =
                      item.selectedVariant?.options?.find(
                        (option) => option.name?.toLowerCase() === "size",
                      )?.value || item.size;

                    return (
                      <div
                        key={item.cartItemId || item._id}
                        className="flex items-start justify-between gap-3 py-3 text-xs sm:gap-4 sm:text-sm"
                      >
                        <div
                          dir={isArabic ? "rtl" : "ltr"}
                          className="min-w-0 flex-1"
                        >
                          <p className="break-words font-medium text-gray-800">
                            {item.name || item.productName || t("product")}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">
                            {t("quantity")}: {item.quantity}
                            {selectedSize
                              ? ` | ${t("size")}: ${selectedSize}`
                              : ""}
                          </p>
                        </div>

                        <p
                          dir="ltr"
                          className="shrink-0 whitespace-nowrap text-gray-700"
                        >
                          {formatPrice(
                            Number(item.price) * Number(item.quantity),
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* PLACE ORDER */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isLoading || cart.length === 0}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-yellow-400 px-3 text-xs font-semibold tracking-wide text-black transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <span dir={isArabic ? "rtl" : "ltr"}>
                    {isLoading ? t("redirectingToStripe") : t("placeOrder")}
                  </span>

                  <span>🔒</span>
                </button>

                {/* Secure Payment Message */}
                <p
                  dir={isArabic ? "rtl" : "ltr"}
                  className="mt-4 text-center text-[10px] text-gray-400 sm:text-xs"
                >
                  {t("securePaymentPoweredByStripe")}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SIDE - ORDER SUMMARY */}
          <div className="w-full min-w-0 lg:sticky lg:top-6 lg:w-[320px] lg:flex-none xl:w-[350px]">
            <OrderSummery />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
