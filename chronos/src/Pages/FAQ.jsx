import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowLeft,
  FaPlus,
  FaMinus,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "Do you offer shipping?",
      answer:
        "Yes. CHRONOS offers delivery for our collections. Shipping options and charges are shown during checkout.",
    },
    {
      question: "What are the delivery timelines?",
      answer:
        "Delivery timelines depend on your location and product availability. You will receive delivery information after placing your order.",
    },
    {
      question: "Can I request a specific item?",
      answer:
        "Yes. You can contact our support team to enquire about a specific timepiece, accessory, or other item from our collection.",
    },
    {
      question: "How can I contact Chronos?",
      answer:
        "You can contact our team through our Contact page or through our official social media channels.",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#1B0806] px-4 sm:px-6 md:px-10 py-10 sm:py-14 md:py-16 text-[#FFEDD0]">
      <div className="mx-auto w-full max-w-[750px]">
        {/* BACK TO HOME */}
        <Link
          to="/"
          className="mb-8 sm:mb-10 inline-flex items-center gap-2 sm:gap-3 text-[10px] sm:text-xs text-[#B9A394] transition hover:text-[#FFEDD0]"
        >
          <FaArrowLeft size={13} />
          Back to Home
        </Link>

        {/* HEADING */}
        <div className="mb-7 sm:mb-10">
          <p className="mb-3 sm:mb-4 text-[9px] sm:text-[10px] tracking-[3px] sm:tracking-[4px] text-[#A68B79]">
            SUPPORT
          </p>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-[#FFEDD0]">
            Frequently Asked Questions
          </h1>

          <p className="mt-3 max-w-xl text-xs sm:text-sm leading-6 text-[#B9A394]">
            Find answers to common questions about CHRONOS products, delivery,
            and customer support.
          </p>
        </div>

        {/* FAQ ACCORDION */}
        <div className="rounded-xl sm:rounded-[18px] border border-[#54201B]/70 bg-[#2A100D] px-4 sm:px-6 md:px-8 py-3 sm:py-5 md:py-7">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="border-b border-[#58332B]/70 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-3 sm:gap-5 py-4 sm:py-5 text-left"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span className="min-w-0 text-xs sm:text-sm md:text-base font-semibold leading-6 text-[#FFEDD0]">
                    {faq.question}
                  </span>

                  <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-[#80665A]/50 text-[#CDB49E]">
                    {isOpen ? <FaMinus size={11} /> : <FaPlus size={11} />}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${index}`}
                    className="pb-4 sm:pb-5 pr-2 sm:pr-8"
                  >
                    <p className="max-w-[650px] text-[11px] sm:text-xs md:text-sm leading-6 text-[#B9A394]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* BOTTOM LINKS */}
        <div className="mt-7 sm:mt-9 flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-3 text-[8px] sm:text-[9px] tracking-[1.5px] sm:tracking-[2px] text-[#80665A]">
          <Link to="/privacy" className="transition hover:text-[#FFEDD0]">
            PRIVACY POLICY
          </Link>

          <Link to="/terms" className="transition hover:text-[#FFEDD0]">
            TERMS OF SERVICE
          </Link>
        </div>
      </div>

      {/* FLOATING INSTAGRAM */}
      <a
        href="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="fixed right-2 sm:right-0 top-[70%] sm:top-[75%] z-50 flex h-9 w-9 sm:h-[45px] sm:w-[45px] items-center justify-center rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-orange-500 text-white shadow-lg transition hover:scale-110"
      >
        <FaInstagram size={19} className="sm:hidden" />
        <FaInstagram size={22} className="hidden sm:block" />
      </a>

      {/* FLOATING WHATSAPP */}
      <a
        href="https://www.whatsapp.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed right-2 sm:right-0 top-[79%] sm:top-[84%] z-50 flex h-9 w-9 sm:h-[45px] sm:w-[45px] items-center justify-center rounded-full bg-[#16D66A] text-white shadow-lg transition hover:scale-110"
      >
        <FaWhatsapp size={20} className="sm:hidden" />
        <FaWhatsapp size={23} className="hidden sm:block" />
      </a>
    </main>
  );
};

export default FAQ;
