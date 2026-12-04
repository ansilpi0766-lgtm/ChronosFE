import React from "react";
import { useLanguage } from "../../Context/LanguageContext";

const CheckoutStep = ({ step = 1 }) => {
  const { t } = useLanguage();

  const steps = [
    { key: "shippingInformation", fallback: "Shipping" },
    { key: "payment", fallback: "Payment" },
    { key: "review", fallback: "Review" },
  ];

  return (
    <div
      className="flex w-full max-w-md items-center justify-between gap-2 sm:gap-4"
      dir="ltr"
    >
      {steps.map((item, index) => {
        const stepNumber = index + 1;
        const isActive = step === stepNumber;
        const isCompleted = step > stepNumber;

        return (
          <React.Fragment key={item.key}>
            <div
              className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${
                isActive || isCompleted ? "text-black" : "text-gray-400"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] sm:h-7 sm:w-7 sm:text-xs ${
                  isActive || isCompleted
                    ? "bg-yellow-400 text-black"
                    : "bg-gray-300 text-white"
                }`}
              >
                {isCompleted ? "✓" : stepNumber}
              </span>

              <span className="whitespace-nowrap text-xs font-semibold sm:text-sm md:text-base">
                {t(item.key) || item.fallback}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div className="h-px min-w-3 flex-1 bg-gray-300 sm:min-w-6" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default CheckoutStep;
