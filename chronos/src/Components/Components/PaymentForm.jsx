import React from "react";
import { FaCreditCard, FaShieldAlt } from "react-icons/fa";
import { useLanguage } from "../../Context/LanguageContext";

const PaymentForm = ({ onNext, onBack }) => {
  const { t, isArabic } = useLanguage();

  return (
    <div dir="ltr" className="relative w-full min-w-0">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="mb-5 flex items-center gap-2 text-xs text-gray-400 transition hover:text-gray-600 sm:mb-6"
      >
        <span className="text-base">←</span>
        <span dir={isArabic ? "rtl" : "ltr"}>{t("back")}</span>
      </button>

      {/* Heading */}
      <h2 className="mb-5 flex items-center gap-2 text-base font-medium text-[#421713] sm:mb-6 sm:text-lg">
        <FaCreditCard className="shrink-0 text-[#421713]" />
        <span dir={isArabic ? "rtl" : "ltr"}>{t("paymentMethod")}</span>
      </h2>

      {/* Payment Card */}
      <div className="w-full border border-[#421713] bg-[#fffdf8] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          {/* Card Details */}
          <div className="flex min-w-0 items-center gap-3">
            <FaCreditCard className="shrink-0 text-xl text-[#421713] sm:text-2xl" />

            <div className="min-w-0">
              <p
                dir={isArabic ? "rtl" : "ltr"}
                className="text-xs font-semibold text-[#421713] sm:text-sm"
              >
                {t("creditDebitCard")}
              </p>

              <p
                dir={isArabic ? "rtl" : "ltr"}
                className="mt-1 text-[10px] leading-relaxed text-gray-500 sm:text-xs"
              >
                {t("securePaymentStripe")}
              </p>
            </div>
          </div>

          {/* Secure Label */}
          <span
            dir={isArabic ? "rtl" : "ltr"}
            className="shrink-0 rounded-full bg-green-50 px-2 py-1 text-[9px] font-semibold text-green-700 sm:text-xs"
          >
            {t("secure")}
          </span>
        </div>

        {/* Supported Cards */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4 text-[10px] font-semibold text-gray-500 sm:gap-4 sm:text-xs">
          <span>VISA</span>
          <span>Mastercard</span>
          <span>AMEX</span>
        </div>
      </div>

      {/* Review Order Button */}
      <button
        type="button"
        onClick={onNext}
        className="mt-6 flex h-11 w-full items-center justify-center rounded-sm bg-yellow-400 px-4 text-xs font-semibold tracking-wider text-black transition hover:bg-yellow-500 sm:mt-7 sm:h-12"
      >
        {t("reviewOrder")} →
      </button>

      {/* Security Information */}
      <p
        dir={isArabic ? "rtl" : "ltr"}
        className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 text-center text-[10px] leading-relaxed text-gray-400 sm:text-xs"
      >
        <FaShieldAlt className="shrink-0" />
        {t("encryptedPayment")}
      </p>
    </div>
  );
};

export default PaymentForm;
