import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();

  const sessionId = searchParams.get("session_id");

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex items-center justify-center px-5">
      <div className="bg-white max-w-lg w-full rounded-2xl p-8 text-center shadow-sm">
        <div className="flex justify-center mb-6">
          <CheckCircle size={75} className="text-green-600" />
        </div>

        <h1 className="text-2xl font-semibold text-[#421713] mb-3">
          Payment Submitted!
        </h1>

        <p className="text-gray-500 leading-7 mb-6">
          Thank you for shopping with CHRONOS. Your payment has been submitted
          successfully. We are checking your payment confirmation.
        </p>

        {sessionId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <p className="text-xs text-gray-500 mb-2">Stripe Session ID</p>

            <p className="text-xs text-gray-700 break-all">{sessionId}</p>
          </div>
        )}

        <Link
          to="/Collection"
          className="inline-flex items-center justify-center bg-[#421713] text-white px-8 py-3 rounded-lg hover:bg-[#5b241d] transition"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
