import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF] px-4 sm:px-6 py-10">
      <div className="w-full max-w-lg rounded-xl sm:rounded-2xl bg-white px-5 sm:px-8 py-8 sm:py-10 text-center shadow-sm">
        {/* SUCCESS ICON */}
        <div className="mb-5 sm:mb-6 flex justify-center">
          <CheckCircle
            size={64}
            className="text-green-600 sm:hidden"
            strokeWidth={1.7}
          />

          <CheckCircle
            size={75}
            className="hidden text-green-600 sm:block"
            strokeWidth={1.7}
          />
        </div>

        {/* HEADING */}
        <h1 className="mb-3 text-xl sm:text-2xl md:text-3xl font-semibold text-[#421713]">
          Payment Submitted!
        </h1>

        {/* DESCRIPTION */}
        <p className="mb-6 text-sm sm:text-base leading-6 sm:leading-7 text-gray-500">
          Thank you for shopping with CHRONOS. Your payment has been submitted
          successfully. We are checking your payment confirmation.
        </p>

        {/* STRIPE SESSION ID */}
        {sessionId && (
          <div className="mb-6 rounded-lg bg-gray-50 p-3 sm:p-4 text-left">
            <p className="mb-2 text-[10px] sm:text-xs font-medium text-gray-500">
              Stripe Session ID
            </p>

            <p className="break-all text-xs sm:text-sm text-gray-700">
              {sessionId}
            </p>
          </div>
        )}

        {/* CONTINUE SHOPPING */}
        <Link
          to="/Collection"
          className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-[#421713] px-6 sm:px-8 py-3 text-sm sm:text-base font-medium text-white transition hover:bg-[#5b241d]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
