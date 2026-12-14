import React, { useState } from "react";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import { useLanguage } from "../Context/LanguageContext";

const Newsletter = () => {
  const { t, isArabic } = useLanguage();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setStatus("");
    setMessage("");

    try {
      // Replace this URL with your actual newsletter API endpoint.
      const response = await fetch(
        "https://chronosbe.onrender.com/api/v1/newsletter/subscribe",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: trimmedEmail }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Subscription failed. Please try again.",
        );
      }

      setStatus("success");
      setMessage(data.message || "Successfully subscribed!");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error.message || "Something went wrong. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      dir={isArabic ? "rtl" : "ltr"}
      className="w-full border-t border-gray-200 bg-white px-4 py-16 sm:px-6 sm:py-20 md:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[700px] text-center">
        <p className="mb-3 text-[10px] tracking-[2px] text-[#333] sm:text-[11px]">
          {t("stayConnected")}
        </p>

        <h2 className="font-serif text-2xl font-semibold leading-tight text-[#333] sm:text-3xl md:text-4xl">
          {t("joinInnerCircle")}
        </h2>

        <p className="mx-auto mt-4 max-w-[520px] text-xs leading-relaxed text-gray-400 sm:text-sm">
          {t("newsletterDescription")}
        </p>

        <form
          onSubmit={handleSubscribe}
          className="mx-auto mt-6 flex w-full max-w-[480px] flex-col justify-center gap-3 sm:flex-row sm:gap-2"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setStatus("");
              setMessage("");
            }}
            placeholder={t("enterEmail")}
            aria-label={t("email")}
            required
            disabled={loading}
            className="h-11 w-full min-w-0 rounded-sm bg-[#eeeeee] px-4 text-xs text-gray-700 outline-none transition focus:ring-1 focus:ring-[#ffc400] placeholder:text-gray-500 disabled:opacity-60 sm:h-10 sm:flex-1"
          />

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-sm bg-[#ffc400] px-5 text-[10px] font-medium tracking-wide text-black transition hover:bg-[#eab500] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-[165px]"
          >
            <Send size={13} />
            {loading ? "SUBSCRIBING..." : t("subscribe")}
          </button>
        </form>

        {message && (
          <p
            role="status"
            className={`mt-4 flex items-center justify-center gap-2 text-xs ${
              status === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {status === "success" ? (
              <CheckCircle size={15} />
            ) : (
              <AlertCircle size={15} />
            )}
            {message}
          </p>
        )}

        <p className="mx-auto mt-4 max-w-[480px] text-[9px] leading-relaxed text-gray-400 sm:text-[10px]">
          {t("newsletterPrivacy")}
        </p>
      </div>
    </section>
  );
};

export default Newsletter;
