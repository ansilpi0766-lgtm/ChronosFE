import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, Clock, Printer, ShoppingBag } from "lucide-react";
import { api } from "../Services/api";

const formatAED = (amount) =>
  new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-AE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [receipt, setReceipt] = useState(null);
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setError("Payment session ID is missing.");
      return;
    }

    let cancelled = false;
    let timer;
    let attempts = 0;

    const verifyPayment = async () => {
      try {
        const response = await api.get(
          `/payments/verify-session/${encodeURIComponent(sessionId)}`,
        );

        if (cancelled) return;

        const data = response.data;

        if (data.paymentStatus === "Paid" && data.receipt) {
          setReceipt(data.receipt);
          setStatus("paid");
          return;
        }

        if (
          data.paymentStatus === "Pending" ||
          data.paymentStatus === "Processing"
        ) {
          setStatus("processing");
          attempts += 1;

          if (attempts < 30) {
            timer = setTimeout(verifyPayment, 2000);
          } else {
            setError(
              "Your payment is being confirmed. Please check My Orders shortly.",
            );
            setStatus("waiting");
          }

          return;
        }

        setError(data.message || "Payment could not be confirmed.");
        setStatus("error");
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
            "Unable to verify your payment. Please try again.",
        );
        setStatus("error");
      }
    };

    verifyPayment();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sessionId]);

  // Payment verification is in progress
  if (status === "checking" || status === "processing") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F5EF] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Clock className="mx-auto mb-5 h-14 w-14 text-[#C28B36]" />

          <h1 className="mb-3 text-2xl font-semibold text-[#421713]">
            {status === "checking"
              ? "Verifying Your Payment"
              : "Payment Received"}
          </h1>

          <p className="text-sm leading-6 text-gray-500">
            {status === "checking"
              ? "Please wait while we verify your payment with Stripe."
              : "Your payment has been received. We are finalizing your order and preparing your receipt."}
          </p>

          <div className="mx-auto mt-6 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#421713]" />
        </div>
      </div>
    );
  }

  // Verification error or webhook still pending
  if (status !== "paid" || !receipt) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F5EF] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Clock className="mx-auto mb-5 h-14 w-14 text-[#C28B36]" />

          <h1 className="mb-3 text-2xl font-semibold text-[#421713]">
            {status === "waiting"
              ? "Confirmation In Progress"
              : "Payment Verification"}
          </h1>

          <p className="mb-6 text-sm leading-6 text-gray-500">
            {error || "We could not verify your payment."}
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#421713] px-6 py-3 text-sm font-medium text-white hover:bg-[#5b241d]"
            >
              Check Again
            </button>

            <Link
              to="/profile"
              className="rounded-lg border border-[#421713] px-6 py-3 text-sm font-medium text-[#421713]"
            >
              Go to My Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Confirmed payment receipt
  return (
    <div className="min-h-screen bg-[#F8F5EF] px-3 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        {/* SUCCESS MESSAGE */}
        <div className="mb-8 text-center print:hidden">
          <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600" />

          <h1 className="text-2xl font-semibold text-[#421713] sm:text-3xl">
            Payment Successful!
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Thank you for shopping with CHRONOS. Your order is confirmed.
          </p>
        </div>

        {/* RECEIPT */}
        <div
          id="chronos-receipt"
          className="rounded-xl bg-white p-5 shadow-sm sm:p-10"
        >
          {/* RECEIPT HEADER */}
          <div className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-3xl font-bold tracking-widest text-[#421713]">
                CHRONOS
              </h2>

              <p className="mt-1 text-xs tracking-wider text-gray-500">
                WHERE TIME MEETS ELEGANCE
              </p>

              <p className="mt-5 text-sm font-semibold text-gray-800">
                PAYMENT RECEIPT
              </p>
            </div>

            <div className="sm:text-right">
              <span className="inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                PAYMENT PAID
              </span>

              <p className="mt-3 text-xs text-gray-500">Order Number</p>

              <p className="break-all text-sm font-semibold text-[#421713]">
                {receipt.orderId}
              </p>
            </div>
          </div>

          {/* ORDER DETAILS */}
          <div className="grid grid-cols-1 gap-5 border-b border-gray-200 py-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Order Date
              </p>

              <p className="text-sm text-gray-700">
                {formatDate(receipt.orderDate)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Payment Date
              </p>

              <p className="text-sm text-gray-700">
                {formatDate(receipt.paidAt)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Payment Method
              </p>

              <p className="text-sm text-gray-700">{receipt.paymentMethod}</p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Payment Status
              </p>

              <p className="text-sm font-semibold text-green-700">Paid</p>
            </div>
          </div>

          {/* PRODUCTS */}
          <div className="py-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#421713]">
              Order Summary
            </h3>

            <div className="space-y-4">
              {receipt.products.map((item, index) => {
                const product = item.product;

                return (
                  <div
                    key={item._id || index}
                    className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-gray-800">
                        {product?.name || "Product"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>

                      {item.size && (
                        <p className="mt-1 text-xs text-gray-500">
                          Size: {item.size}
                        </p>
                      )}

                      {item.variantSku && (
                        <p className="mt-1 text-xs text-gray-500">
                          SKU: {item.variantSku}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-500">
                        Unit price: {formatAED(product?.price)}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-gray-800">
                      {formatAED(Number(product?.price || 0) * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TOTAL */}
          <div className="border-b border-gray-200 py-5">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold text-[#421713]">
                Total Paid
              </p>

              <p className="text-xl font-bold text-[#421713]">
                {formatAED(receipt.totalAmount)}
              </p>
            </div>
          </div>

          {/* SHIPPING ADDRESS */}
          <div className="border-b border-gray-200 py-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Shipping Address
            </h3>

            <p className="whitespace-pre-line text-sm leading-6 text-gray-700">
              {receipt.shippingAddress}
            </p>
          </div>

          {/* PAYMENT REFERENCE */}
          <div className="py-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Stripe Payment Reference
            </h3>

            <p className="break-all text-xs text-gray-600">
              {receipt.paymentReference || "Not available"}
            </p>
          </div>

          {/* RECEIPT FOOTER */}
          <div className="border-t border-gray-200 pt-6 text-center">
            <p className="text-sm font-medium text-[#421713]">
              Thank you for choosing CHRONOS.
            </p>

            <p className="mt-2 text-xs text-gray-400">
              This is your CHRONOS payment receipt.
            </p>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#421713] px-7 py-3 text-sm font-medium text-white hover:bg-[#5b241d]"
          >
            <Printer size={17} />
            Print / Download Receipt
          </button>

          <Link
            to="/Collection"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#421713] px-7 py-3 text-sm font-medium text-[#421713] hover:bg-white"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </Link>

          <Link
            to="/profile"
            className="rounded-lg border border-gray-300 px-7 py-3 text-center text-sm font-medium text-gray-700 hover:bg-white"
          >
            My Profile
          </Link>
        </div>
      </div>

      {/* PRINT STYLES */}
      <style>{`
        @media print {
          body {
            background: white !important;
          }

          body * {
            visibility: hidden;
          }

          #chronos-receipt,
          #chronos-receipt * {
            visibility: visible;
          }

          #chronos-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
            padding: 20px !important;
          }

          @page {
            size: auto;
            margin: 12mm;
          }
        }
      `}</style>
    </div>
  );
};

export default PaymentSuccess;
