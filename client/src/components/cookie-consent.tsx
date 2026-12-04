import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";

const CONSENT_KEY = "sarahdigs-cookie-consent";

type ConsentStatus = "pending" | "accepted" | "declined";

export default function CookieConsent() {
  const [status, setStatus] = useState<ConsentStatus>("pending");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const savedConsent = localStorage.getItem(CONSENT_KEY);
    
    if (savedConsent === "accepted") {
      setStatus("accepted");
      enableAnalytics();
    } else if (savedConsent === "declined") {
      setStatus("declined");
    } else {
      // Show banner after a short delay for better UX
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const enableAnalytics = () => {
    // Initialize Google Analytics
    if (typeof window !== "undefined" && !window.gtag) {
      const script = document.createElement("script");
      script.src = "https://www.googletagmanager.com/gtag/js?id=G-TQ22734W55";
      script.async = true;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      function gtag(...args: any[]) {
        window.dataLayer.push(args);
      }
      window.gtag = gtag;
      gtag("js", new Date());
      gtag("config", "G-TQ22734W55");
    }
  };

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setStatus("accepted");
    setIsVisible(false);
    enableAnalytics();
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, "declined");
    setStatus("declined");
    setIsVisible(false);
  };

  // Don't render if user has already made a choice
  if (status !== "pending") return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="max-w-lg mx-auto">
            <div className="bg-[#1B1B1B] border border-gray-800 rounded-md p-4 shadow-2xl shadow-black/50">
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  <Cookie className="w-5 h-5 text-[#6B1421]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-400 text-sm leading-relaxed lowercase mb-3">
                    we use cookies to analyze site traffic and improve your experience.{" "}
                    <a href="/privacy" className="text-[#6B1421] hover:underline">learn more</a>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleDecline}
                      className="px-4 py-1.5 text-xs font-medium text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 rounded transition-colors lowercase"
                    >
                      decline
                    </button>
                    <button
                      onClick={handleAccept}
                      className="px-4 py-1.5 text-xs font-medium text-white bg-[#6B1421] hover:bg-[#8B1A2B] rounded transition-colors lowercase"
                    >
                      accept
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleDecline}
                  className="p-1 text-gray-500 hover:text-white transition-colors shrink-0"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Add type declarations for window
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}