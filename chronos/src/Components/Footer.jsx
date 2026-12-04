import React from "react";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaInstagram,
  FaPhone,
  FaEnvelope,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { useLanguage } from "../Context/LanguageContext";

const Footer = () => {
  const { t, isArabic } = useLanguage();

  const collections = [
    { label: t("timepieces"), href: "/Collection" },
    { label: t("accessories"), href: "/Collection" },
    { label: t("fineArt"), href: "/Collection" },
    { label: t("newArrivals"), href: "/Collection" },
    { label: t("featured"), href: "/Collection" },
  ];

  const services = [
    { label: t("myAccount"), href: "/profile" },
    { label: t("orderTracking"), href: "#" },
    { label: t("warranty"), href: "#" },
    { label: t("returnsExchanges"), href: "#" },
    { label: t("faq"), href: "/faq" },
  ];

  const socialLinks = [
    { Icon: FaFacebookF, label: "Facebook" },
    { Icon: FaXTwitter, label: "X" },
    { Icon: FaLinkedinIn, label: "LinkedIn" },
    { Icon: FaInstagram, label: "Instagram" },
  ];

  return (
    <footer
      id="contact"
      dir={isArabic ? "rtl" : "ltr"}
      className="relative scroll-mt-20 overflow-hidden bg-[#421713] px-4 py-10 text-[#FFEDD0] sm:px-6 sm:py-12 md:px-10 lg:px-12"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1200px] rounded-2xl border border-[#743027] px-5 py-8 sm:rounded-[28px] sm:px-8 sm:py-10 md:px-10 lg:px-14">
        {/* Top Section */}
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 md:grid-cols-4 md:gap-8 lg:gap-10">
          {/* CHRONOS */}
          <div className="sm:col-span-2 md:col-span-1">
            <h2 className="font-serif text-3xl tracking-wide sm:text-4xl">
              CHRONOS
            </h2>

            <p className="mt-3 max-w-[280px] text-xs leading-6 text-[#e4cfc0]">
              {t("footerDescription")}
            </p>

            {/* Social Icons */}
            <div className="mt-5 flex gap-3">
              {socialLinks.map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2b100d] transition hover:bg-[#FFEDD0] hover:text-[#421713]"
                >
                  <Icon size={12} />
                </a>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("collections")}</h3>

            <ul className="space-y-3 text-xs text-[#dfc8b8]">
              {collections.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="transition hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("services")}</h3>

            <ul className="space-y-3 text-xs text-[#dfc8b8]">
              {services.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className="transition hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("contactUs")}</h3>

            <div className="space-y-4 text-xs leading-5 text-[#dfc8b8]">
              <p>
                Sheikh Zayed Road, Dubai,
                <br />
                United Arab Emirates
              </p>

              <a
                href="tel:+97141234567"
                className="flex items-center gap-3 transition hover:text-white"
                dir="ltr"
              >
                <FaPhone size={12} />
                +971 4 123 4567
              </a>

              <a
                href="mailto:concierge@chronos.ae"
                className="flex items-center gap-3 break-all transition hover:text-white"
                dir="ltr"
              >
                <FaEnvelope size={12} />
                concierge@chronos.ae
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-9 border-t border-[#743027] pt-6 sm:mt-10 sm:pt-7">
          <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-start">
            <p className="text-xs text-[#dfc8b8]">
              © 2026 CHRONOS. {t("allRightsReserved")}
            </p>

            <div className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-xs text-[#dfc8b8]">
              <a href="#" className="transition hover:text-white">
                {t("privacyPolicy")}
              </a>

              <a href="#" className="transition hover:text-white">
                {t("termsOfService")}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Background CHRONOS */}
      <div className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-serif text-[65px] tracking-widest text-[#64241e] opacity-40 sm:text-[100px] md:-bottom-10 md:text-[150px] lg:text-[180px]">
        CHRONOS
      </div>
    </footer>
  );
};

export default Footer;
