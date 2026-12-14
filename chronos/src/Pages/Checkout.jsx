import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMapMarkerAlt } from "react-icons/fa";
import { X } from "lucide-react";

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

// COUNTRY-BASED PHONE VALIDATION
const isValidPhone = (phone, country) => {
  const digits = String(phone || "").replace(/\D/g, "");

  if (country === "India") {
    return /^[6-9]\d{9}$/.test(digits) || /^91[6-9]\d{9}$/.test(digits);
  }

  if (country === "United Arab Emirates") {
    return (
      /^05[024568]\d{7}$/.test(digits) || /^9715[024568]\d{7}$/.test(digits)
    );
  }

  return digits.length >= 7 && digits.length <= 15;
};

// GET OPTION VALUE
const getOptionValue = (options, names) => {
  if (!Array.isArray(options)) return "";

  const option = options.find((item) => names.includes(normalize(item.name)));

  return option?.value || "";
};

// GET SELECTED VARIANT
const getSelectedVariant = (item) => {
  const variants = Array.isArray(item.variants) ? item.variants : [];

  let selectedVariant = item.selectedVariant || null;

  const savedOptions = Array.isArray(item.variantOptions)
    ? item.variantOptions
    : [];

  // Recover using SKU
  if (!selectedVariant && item.sku) {
    selectedVariant =
      variants.find((variant) => variant.sku === item.sku) || null;
  }

  // Recover using selected options
  if (!selectedVariant && variants.length > 0) {
    const size =
      getOptionValue(savedOptions, ["size", "sizes", "shoe size"]) ||
      item.size ||
      "";

    const color =
      getOptionValue(savedOptions, ["color", "colour", "colors", "colours"]) ||
      item.selectedColor ||
      "";

    const selectedValues = {};

    savedOptions.forEach((option) => {
      if (option.name && option.value) {
        selectedValues[normalize(option.name)] = normalize(option.value);
      }
    });

    if (size) selectedValues.size = normalize(size);

    if (color) {
      selectedValues.color = normalize(color);
      selectedValues.colour = normalize(color);
    }

    const keys = Object.keys(selectedValues);

    if (keys.length > 0) {
      selectedVariant =
        variants.find((variant) =>
          keys.every((key) => {
            const option = (variant.options || []).find(
              (entry) => normalize(entry.name) === key,
            );

            return option && normalize(option.value) === selectedValues[key];
          }),
        ) || null;
    } else if (variants.length === 1) {
      selectedVariant = variants[0];
    }
  }

  // Restore original variant data when possible
  if (selectedVariant && variants.length > 0) {
    const originalVariant = variants.find(
      (variant) =>
        (selectedVariant.sku && variant.sku === selectedVariant.sku) ||
        (selectedVariant._id && variant._id === selectedVariant._id) ||
        (selectedVariant.id && variant.id === selectedVariant.id),
    );

    if (originalVariant) {
      selectedVariant = {
        ...originalVariant,
        ...selectedVariant,
        options:
          selectedVariant.options?.length > 0
            ? selectedVariant.options
            : originalVariant.options || [],
      };
    }
  }

  return selectedVariant;
};

const Checkout = () => {
  const navigate = useNavigate();

  const { cart, removeFromCart } = useCart();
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

  // SAVE CHECKOUT STEP
  useEffect(() => {
    sessionStorage.setItem("checkoutStep", String(step));
  }, [step]);

  // SAVE SHIPPING DATA
  useEffect(() => {
    if (shipping) {
      sessionStorage.setItem("checkoutShipping", JSON.stringify(shipping));
    }
  }, [shipping]);

  // PRICE FORMAT
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
    }).format(Number(price) || 0);

  // SHIPPING NEXT
  const handleShippingNext = (data) => {
    const currentShipping = data || shipping;

    if (!currentShipping) {
      setError("Please complete your shipping details.");
      return;
    }

    if (!isValidPhone(currentShipping.phone, currentShipping.country)) {
      setError(
        `Please enter a valid mobile number for ${currentShipping.country}.`,
      );
      return;
    }

    setShipping(currentShipping);
    setError("");
    setStep(2);
  };

  // REMOVE PRODUCT
  const handleRemoveProduct = (cartItemId) => {
    removeFromCart(cartItemId);
    setError("");
  };

  // PREPARE CHECKOUT PRODUCTS
  const prepareCheckoutProducts = () => {
    return cart.map((item) => {
      const variants = Array.isArray(item.variants) ? item.variants : [];

      const selectedVariant = getSelectedVariant(item);

      const hasVariants = variants.length > 0;

      // Validate selected variant
      if (hasVariants && !selectedVariant) {
        throw new Error(
          `Please remove ${item.name || item.productName || "this product"} from your cart and add it again after selecting its options.`,
        );
      }

      const savedOptions = Array.isArray(item.variantOptions)
        ? item.variantOptions
        : [];

      const variantOptions =
        selectedVariant?.options?.length > 0
          ? selectedVariant.options
          : savedOptions;

      const size =
        getOptionValue(variantOptions, ["size", "sizes", "shoe size"]) ||
        item.size ||
        "";

      const color =
        getOptionValue(variantOptions, [
          "color",
          "colour",
          "colors",
          "colours",
        ]) ||
        item.selectedColor ||
        "";

      if (!item._id) {
        throw new Error("A product in your cart has an invalid product ID.");
      }

      if (
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        throw new Error(
          `Invalid quantity for ${item.name || item.productName || "product"}.`,
        );
      }

      return {
        product: item._id,
        quantity: Number(item.quantity),
        size,

        variantSku: selectedVariant?.sku || item.sku || "",

        variantOptions,
        selectedColor: color,
      };
    });
  };

  // PLACE ORDER
  const handlePlaceOrder = async () => {
    if (isLoading) return;

    setError("");

    // CHECK SHIPPING
    if (!shipping) {
      setError("Please complete your shipping details.");
      setStep(1);
      return;
    }

    // VALIDATE PHONE
    if (!isValidPhone(shipping.phone, shipping.country)) {
      setError(`Please enter a valid mobile number for ${shipping.country}.`);
      setStep(1);
      return;
    }

    // CHECK CART
    if (!cart || cart.length === 0) {
      setError(t("cartEmptyError") || "Your cart is empty.");
      return;
    }

    // CHECK LOGIN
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

      // PREPARE PRODUCTS
      const products = prepareCheckoutProducts();

      console.log("CHECKOUT PRODUCTS:", products);

      // SHIPPING ADDRESS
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

      // CREATE STRIPE SESSION
      const response = await api.post("/payments/create-checkout-session", {
        products,
        shippingAddress,
      });

      console.log("STRIPE RESPONSE:", response.data);

      if (!response.data?.url) {
        throw new Error("Stripe checkout URL was not received.");
      }

      // REDIRECT TO STRIPE
      window.location.assign(response.data.url);
    } catch (err) {
      console.error("STRIPE CHECKOUT ERROR:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment. Please try again.",
      );

      setIsLoading(false);
    }
  };

  // STRIPE RETURN HANDLING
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

  // VARIANT DETAILS
  const getVariantDetails = (item) => {
    const selectedVariant = getSelectedVariant(item);

    const options =
      selectedVariant?.options?.length > 0
        ? selectedVariant.options
        : item.variantOptions || [];

    const size =
      getOptionValue(options, ["size", "sizes", "shoe size"]) ||
      item.size ||
      "";

    const color =
      getOptionValue(options, ["color", "colour", "colors", "colours"]) ||
      item.selectedColor ||
      "";

    return { size, color };
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen w-full overflow-x-hidden bg-[#FFFDF8] px-4 py-8 text-[#421713] sm:px-6 sm:py-10 md:py-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* BREADCRUMB */}
        <p
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-6 text-xs text-gray-400 sm:mb-8 sm:text-sm"
        >
          {t("home") || "Home"}
          <span className="px-1">&gt;</span>
          <span className="text-gray-600">{t("checkout") || "Checkout"}</span>
        </p>

        {/* PAGE TITLE */}
        <h1
          dir={isArabic ? "rtl" : "ltr"}
          className="mb-6 text-2xl font-medium sm:text-3xl"
        >
          {t("checkoutTitle") || "Secure Checkout"}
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

        {/* MAIN LAYOUT */}
        <div className="flex min-w-0 flex-col items-start gap-8 lg:flex-row lg:gap-8 xl:gap-12">
          {/* LEFT SIDE */}
          <div className="w-full min-w-0 flex-1">
            {/* STEP 1 SHIPPING */}
            {step === 1 && (
              <ShippingForm
                onNext={handleShippingNext}
                onShippingChange={(data) => {
                  setShipping(data);
                  setError("");
                }}
              />
            )}

            {/* STEP 2 PAYMENT */}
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

            {/* STEP 3 REVIEW */}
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
                <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <h2
                    dir={isArabic ? "rtl" : "ltr"}
                    className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4 text-lg font-semibold sm:text-xl"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF4E8]">
                      <FaMapMarkerAlt />
                    </span>

                    {t("shippingTo") || "Shipping To"}
                  </h2>

                  {shipping && (
                    <div
                      dir={isArabic ? "rtl" : "ltr"}
                      className="grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2"
                    >
                      <div>
                        <p className="text-xs text-gray-400">Full Name</p>
                        <p className="mt-1 font-medium text-gray-800">
                          {shipping.firstName} {shipping.lastName}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Email Address</p>
                        <p className="mt-1 break-all font-medium text-gray-800">
                          {shipping.email}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Phone Number</p>
                        <p className="mt-1 font-medium text-gray-800">
                          {shipping.phone}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Country</p>
                        <p className="mt-1 font-medium text-gray-800">
                          {shipping.country}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <p className="text-xs text-gray-400">
                          Delivery Address
                        </p>

                        <p className="mt-1 break-words font-medium text-gray-800">
                          {shipping.address}
                        </p>

                        <p className="mt-1 text-gray-500">
                          {shipping.city}, {shipping.postalCode}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ORDER ITEMS */}
                <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[#421713]">
                        {t("orderItems") || "Order Items"}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        {cart.length}{" "}
                        {cart.length === 1 ? "product" : "products"} selected
                      </p>
                    </div>
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-gray-500">
                        {t("emptyCart") || "Your cart is empty."}
                      </p>

                      <button
                        type="button"
                        onClick={() => navigate("/Collection")}
                        className="mt-4 rounded-lg bg-[#421713] px-5 py-2.5 text-sm font-semibold text-white"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => {
                      const { size, color } = getVariantDetails(item);

                      return (
                        <div
                          key={item.cartItemId || item._id}
                          className="flex items-center gap-4 border-b border-gray-100 py-5 last:border-0"
                        >
                          {/* PRODUCT DETAILS */}
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold text-gray-800">
                              {item.name || item.productName || "Product"}
                            </p>

                            {item.brand && (
                              <p className="mt-1 text-xs text-gray-400">
                                {item.brand}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                              <span>
                                {t("quantity") || "Quantity"}: {item.quantity}
                              </span>

                              {size && (
                                <span>
                                  {t("size") || "Size"}: {size}
                                </span>
                              )}

                              {color && (
                                <span>
                                  {t("color") || "Color"}: {color}
                                </span>
                              )}
                            </div>

                            {getSelectedVariant(item)?.sku && (
                              <p className="mt-1 text-[10px] text-gray-400">
                                SKU: {getSelectedVariant(item).sku}
                              </p>
                            )}
                          </div>

                          {/* PRICE */}
                          <p
                            dir="ltr"
                            className="shrink-0 whitespace-nowrap text-sm font-semibold text-[#421713]"
                          >
                            {formatPrice(
                              Number(item.price) * Number(item.quantity),
                            )}
                          </p>

                          {/* REMOVE BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(item.cartItemId)}
                            aria-label={`Remove ${
                              item.name || "product"
                            } from cart`}
                            title="Remove product"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* PLACE ORDER */}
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

                <p className="mt-4 text-center text-xs text-gray-400">
                  {t("securePaymentPoweredByStripe") ||
                    "Secure payment powered by Stripe"}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SIDE ORDER SUMMARY */}
          <div className="w-full min-w-0 lg:w-[320px] lg:flex-none lg:self-center xl:w-[350px]">
            <OrderSummery />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
