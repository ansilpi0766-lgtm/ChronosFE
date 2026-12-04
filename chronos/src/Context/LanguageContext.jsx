import React, { createContext, useContext, useEffect, useState } from "react";

import translations from "./translations";

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("chronosLanguage") || "English";
  });

  const isArabic = language === "Arabic";

  const t = (key) => {
    return translations[language]?.[key] ?? translations.English[key] ?? key;
  };

  useEffect(() => {
    localStorage.setItem("chronosLanguage", language);

    document.documentElement.lang = isArabic ? "ar" : "en";
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [language, isArabic]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        isArabic,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
};
