"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../Functions/useLanguage";
import { useLocalePrefix, withLocale } from "../../utils/localePath";

const ROTATE_MS = 3500;

export default function NewYearBar() {
  const { language, translateList } = useLanguage();
  const localePrefix = useLocalePrefix();
  const t = translateList("home", "newYear") || {};
  const isUA = language === "UA";

  const slides = [
    {
      message:
        t.bar ||
        (isUA
          ? "Новорічний розпродаж -15% у Latore — з 24.12 до 10.01"
          : "New Year Sale -15% at Latore — Dec 24 to Jan 10"),
      cta: t.barCta || (isUA ? "Дивитися" : "Shop"),
      href: "/special-offers",
    },
    {
      message:
        t.barCollection ||
        (isUA
          ? "Новорічна колекція 2027 вже у Latore"
          : "New Year 2027 Collection is here"),
      cta: t.barCollectionCta || (isUA ? "Переглянути" : "Explore"),
      href: "/new-year-offers",
    },
  ];

  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, ROTATE_MS);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- slides.length is stable (2)
  }, []);

  return (
    <div className="relative z-[60] bg-[#0a0a0a] text-[#f4f0ea]">
      <div className="mx-auto grid max-w-6xl px-4 py-2">
        {slides.map((s, i) => (
          <p
            key={i}
            className={`col-start-1 row-start-1 text-center text-[11px] uppercase leading-snug tracking-[0.18em] transition-opacity duration-700 ease-in-out sm:text-xs sm:tracking-[0.22em] ${
              i === index ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={i !== index}
          >
            <span className="text-[#c4a574]">● </span>
            <span className="text-white/85">{s.message}</span>{" "}
            <Link
              href={withLocale(localePrefix, s.href)}
              className="whitespace-nowrap border-b border-[#c4a574]/70 pb-px text-[#c4a574] transition hover:text-white hover:border-white"
            >
              {s.cta}
            </Link>
          </p>
        ))}
      </div>
    </div>
  );
}
