import { useState } from "react";

const LOGO_KEY = "uparjanam_company_logo";

export function useCompanyLogo() {
  const [logo, setLogoState] = useState<string | null>(() => {
    return localStorage.getItem(LOGO_KEY);
  });

  const setLogo = (dataUrl: string | null) => {
    if (dataUrl) {
      localStorage.setItem(LOGO_KEY, dataUrl);
    } else {
      localStorage.removeItem(LOGO_KEY);
    }
    setLogoState(dataUrl);
  };

  return { logo, setLogo };
}
