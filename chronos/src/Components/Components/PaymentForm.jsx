import React from "react";
import { FaCreditCard, FaShieldAlt } from "react-icons/fa";

const PaymentForm = ({ onNext, onBack }) => {
  return (
    <div className="relative -top-3 w-full min-h-[420px]">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-xs text-gray-400 hover:text-gray-600"
      >
        <span className="text-base">←</span>
        Back
      </button>

      <h2 className="mb-6 flex items-center gap-2 text-lg font-medium">
        <FaCreditCard className="text-[#421713]" />
        Payment Method
      </h2>

      <div className="border border-[#421713] bg-[#fffdf8] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaCreditCard className="text-2xl text-[#421713]" />
            <div>
              <p className="text-sm font-semibold text-[#421713]">
                Credit / Debit Card
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Secure payment powered by Stripe
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-green-700">Secure</span>
        </div>

        <div className="mt-5 flex gap-3 text-xs text-gray-500">
          <span>VISA</span>
          <span>Mastercard</span>
          <span>AMEX</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="mt-7 h-11 w-full bg-yellow-400 text-xs font-semibold tracking-wider text-black transition hover:bg-yellow-500"
      >
        REVIEW ORDER →
      </button>

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
        <FaShieldAlt />
        Secure and encrypted payment powered by Stripe.
      </p>
    </div>
  );
};

export default PaymentForm;
