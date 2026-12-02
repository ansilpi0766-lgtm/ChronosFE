import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";

import CheckoutStep from "../Components/Components/CheckoutStep";
import ShippingForm from "../Components/Components/ShippingForm";
import PaymentForm from "../Components/Components/PaymentForm";
import OrderSummery from "../Components/Components/OrderSummery";

import { useCart } from "../Context/CartContext";
import { api } from "../Services/api";

const Checkout = () => {
  const navigate = useNavigate();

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

  // --------------------------------
  // START STRIPE CHECKOUT
  // --------------------------------
  const handlePlaceOrder = async () => {
    if (isLoading) return;

    if (!shipping) {
      setError("Please complete your shipping details.");
      setStep(1);
      return;
    }

    if (!cart || cart.length === 0) {
      setError("Your cart is empty.");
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
        throw new Error("Stripe payment URL was not returned.");
      }

      // Save session details before redirecting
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

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment. Please try again.",
      );

      setIsLoading(false);
    }
  };

  // --------------------------------
  // CHECKOUT SUCCESS / CANCEL
  // --------------------------------
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const payment = params.get("payment");
    const sessionId = params.get("session_id");

    if (payment === "success" && sessionId) {
      // Do not clear cart here.
      // Clear only after backend verifies payment.
      navigate(`/payment-success?session_id=${encodeURIComponent(sessionId)}`, {
        replace: true,
      });
    }

    if (payment === "cancel") {
      setError("Payment was cancelled. You can try again.");
      setStep(3);
    }
  }, [navigate]);

  // --------------------------------
  // SHIPPING NEXT
  // --------------------------------
  const handleShippingNext = () => {
    if (!shipping) {
      setError("Please enter your shipping information.");
      return;
    }

    setError("");
    setStep(2);
  };

  // --------------------------------
  // RENDER
  // --------------------------------
  return (
    <div className="min-h-screen bg-white px-6 py-12">
      <div className="mx-auto w-full max-w-5xl">
        {/* Breadcrumb */}
        <p className="mb-8 text-sm text-gray-400">
          Home &gt; <span className="text-gray-600">Checkout</span>
        </p>

        {/* Heading */}
        <h1 className="mb-6 text-3xl font-medium">Secure Checkout</h1>

        {/* Checkout Steps */}
        <div className="mb-12">
          <CheckoutStep step={step} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Main Checkout Layout */}
        <div className="flex items-start justify-between gap-12">
          {/* LEFT SIDE */}
          <div
            className={`w-full ${
              step === 1 ? "max-w-[750px]" : "max-w-[660px]"
            }`}
          >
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
              <div className="w-full">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(2);
                  }}
                  className="mb-8 flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600"
                >
                  <span>←</span>
                  Back
                </button>

                <h2 className="mb-5 flex items-center gap-2 text-xl font-medium">
                  <FaMapMarkerAlt className="text-[#421713]" />
                  Shipping To:
                </h2>

                {/* Shipping Address */}
                {shipping && (
                  <div className="mb-8 text-sm leading-7 text-gray-600">
                    <p>
                      {shipping.firstName} {shipping.lastName}
                    </p>

                    <p>{shipping.email}</p>
                    <p>{shipping.phone}</p>

                    {shipping.address && <p>{shipping.address}</p>}

                    <p>
                      {shipping.city}, {shipping.postalCode}
                    </p>

                    <p>{shipping.country}</p>
                  </div>
                )}

                {/* CART ITEMS */}
                <div className="mb-6 border-y border-gray-200 py-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#421713]">
                    Order Items ({cart.length})
                  </h3>

                  {cart.map((item) => (
                    <div
                      key={item.cartItemId || item._id}
                      className="flex justify-between gap-4 py-2 text-sm"
                    >
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>

                        <p className="text-xs text-gray-500">
                          Quantity: {item.quantity}
                          {item.selectedVariant?.options?.find(
                            (option) => option.name?.toLowerCase() === "size",
                          )?.value || item.size
                            ? ` | Size: ${
                                item.selectedVariant?.options?.find(
                                  (option) =>
                                    option.name?.toLowerCase() === "size",
                                )?.value || item.size
                              }`
                            : ""}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-gray-700">
                        {formatPrice(
                          Number(item.price) * Number(item.quantity),
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                {/* PLACE ORDER */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isLoading || cart.length === 0}
                  className="flex h-12 w-full items-center justify-center gap-2 bg-yellow-400 text-sm font-semibold tracking-wide text-black transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? "REDIRECTING TO STRIPE..." : "PLACE ORDER"}

                  <span>🔒</span>
                </button>

                <p className="mt-4 text-center text-xs text-gray-400">
                  Secure payment powered by Stripe.
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SIDE - ORDER SUMMARY */}
          <div className="w-full max-w-[350px] shrink-0">
            <OrderSummery />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
