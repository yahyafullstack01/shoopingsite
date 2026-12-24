
"use client"; 
import Head from "next/head";
 import React, {useRef, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaMoon, FaSun, FaBars, FaTimes, FaChevronDown,FaHeart } from "react-icons/fa";
import { useHeaderState } from "../../hooks/useHeader"; 
import { useLanguage } from "../../Functions/useLanguage"; 
import { useRouter, usePathname } from "next/navigation"
import CartIcon from "../CartIcon/CartIcon";
import HeaderSearch from "./HeaderSearch";
import { useLocalePrefix, withLocale } from "../../utils/localePath";
import { getCategoryPath } from "../../utils/categoryTranslation";
const Header = React.memo(({ isDarkMode, toggleDarkMode }) => {
  const { translateList, language, setLanguage } = useLanguage();
  const menuItems = translateList("home", "header") || [];
  const isUA = language === "UA";
  // Only "/" and "/All-products" have real /en, /ru destinations today —
  // every other link below (favorites, contact, Conditions, black-friday,
  // #about) intentionally stays unprefixed. See locale-prefixed SEO
  // routing plan, Phase 2 §5.
  const localePrefix = useLocalePrefix();
 

 const toggleLanguage = () => {
  setLanguage((prevLanguage) => (prevLanguage === "EN" ? "UA" : "EN"));
};

  const [isDesktopCategoriesOpen, setIsDesktopCategoriesOpen] = useState(false);
const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);

  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const toggleCategories = (e) => {
    e.stopPropagation(); // Запобігає переходу при натисканні на іконку
    setIsCategoriesOpen((prev) => !prev);
  };
  
  const goToCatalog = () => {
    router.push("/All-products", { scroll: true });
  };
  const { isMenuOpen, toggleMenu, closeMenu } = useHeaderState();
  const router = useRouter();
  const pathname = usePathname();

  const categories = [
    { name: menuItems[5], path: "" }, 
    { name: menuItems[6], path: "costumes" },
    { name: menuItems[7], path: "dresses" },
    {name: menuItems[8], path: "shirts"},
    { name: menuItems[9], path: "skirts" },
    { name: menuItems[10], path: "sweaters" },
    { name: menuItems[11], path: "pants" },
    { name: menuItems[12], path: "jackets" },
    { name: menuItems[13], path: "tops" },
    { name: menuItems[14], path: "outerwear" },
    {name: menuItems[15], path: "shorts"}
];
const [count, setCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('favorites');
    if (stored) {
      const favorites = JSON.parse(stored);
      setCount(favorites.length);
    }

    const handleStorageChange = () => {
      const updated = JSON.parse(localStorage.getItem('favorites') || '[]');
      setCount(updated.length);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  const handleCategoryClick = (categoryPath) => {
    const slug = (categoryPath || "").toLowerCase();
    router.push(withLocale(localePrefix, getCategoryPath(slug)), { scroll: true });
    setIsDesktopCategoriesOpen(false);
    setIsMobileCategoriesOpen(false);
    setIsCategoriesOpen(false);
    closeMenu();
  };

  const newYearLabel =
    translateList("home", "newYear")?.menuLabel || "NEW YEAR 2027";
  const handleNewYearClick = () => {
    router.push(withLocale(localePrefix, "/new-year-offers"), { scroll: true });
    setIsDesktopCategoriesOpen(false);
    setIsMobileCategoriesOpen(false);
    setIsCategoriesOpen(false);
    closeMenu();
  };

 const catalogRef = useRef();
const desktopCatalogRef = useRef();
const mobileCatalogRef = useRef();

useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      desktopCatalogRef.current &&
      !desktopCatalogRef.current.contains(event.target)
    ) {
      setIsDesktopCategoriesOpen(false);
    }

    if (
      mobileCatalogRef.current &&
      !mobileCatalogRef.current.contains(event.target)
    ) {
      setIsMobileCategoriesOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

useEffect(() => {
  if (!isMenuOpen) return;
  const onKeyDown = (e) => {
    if (e.key === "Escape") closeMenu();
  };
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, [isMenuOpen, closeMenu]);
  return (
    <header className={`sticky top-0 z-[60] flex items-center justify-between px-4 py-1 shadow-md
      ${isDarkMode ? "bg-black text-white shadow-gray-800" : "bg-white text-black shadow-gray-300"}`} role="banner">
         <div className="flex-shrink-0 ml-0 sm:ml-8">
           <Head>
             <link rel="preload" as="image" href="/light-logo.avif" type="image/avif" media="(max-width: 480px)" />
           </Head>
           <Link href={withLocale(localePrefix, "/")} aria-label="Home">
             <span className="sr-only">Latore Atelier</span>
             <Image
               src="/light-logo.avif"
               alt="Latore Atelier Logo – High-Quality Clothing"
               width={128}
               height={69}
               quality={90}
               sizes="(max-width: 480px) 50px, (max-width: 768px) 80px, (max-width: 1200px) 100px, 128px"
               className={`w-16 h-auto sm:w-24 md:w-32 lg:w-40 ${isDarkMode ? "filter invert" : ""}`}
               priority
             />
           </Link>
         </div>
         <div className="flex items-center space-x-2 sm:space-x-4 lg:hidden">
            <HeaderSearch isDarkMode={isDarkMode} />
            <Link href="/favorites" aria-label="Go to Favorites">
    <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 hover:bg-gray-200 dark:border-gray-700 dark:hover:bg-gray-600 transition duration-300">
      <FaHeart className="text-gray-900 dark:text-gray-300" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
          {count}
        </span>
      )}
    </div>
  </Link>
           <button
             onClick={toggleMenu}
             aria-label="Open Menu"
             aria-expanded={isMenuOpen ? "true" : "false"}
             className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
           >
             <FaBars className="sm:xl md:text-2xl lg:text-3xl" />
           </button>

          <CartIcon />
       
          
         </div>
   
        
         <nav aria-label="Main Navigation" className="hidden lg:flex items-center space-x-4 lg:space-x-6">
           <ul className="flex space-x-4 text-xs sm:text-sm md:text-base lg:text-lg" role="menubar">
             <li className="min-w-[80px] text-center" role="menuitem">
               <Link href={withLocale(localePrefix, "/")} aria-label={`Go to ${menuItems[0]} page`}>
                 {menuItems[0]}
               </Link>
             </li>
           <li className="relative hidden lg:block" role="menuitem" ref={desktopCatalogRef}>
  <div className="flex items-center">
    <button
      onClick={() => setIsDesktopCategoriesOpen((prev) => !prev)}
      className="flex-grow text-left"
      aria-haspopup="true"
      aria-expanded={isDesktopCategoriesOpen}
    >
      {menuItems[1]}
    </button>
    <FaChevronDown className={`ml-1 transition-transform ${isDesktopCategoriesOpen ? "rotate-180" : ""}`} />
  </div>

  {isDesktopCategoriesOpen && (
    <ul
      className="absolute left-0 top-full mt-2 w-52 rounded-md bg-white p-2 shadow-md z-50 dark:bg-gray-800"
      role="menu"
    >
      <li role="menuitem">
        <button
          type="button"
          onClick={handleNewYearClick}
          className="mb-1 block w-full rounded-md bg-ink px-4 py-2.5 text-left text-sm font-semibold uppercase tracking-wide text-gold hover:bg-neutral-900"
        >
          {newYearLabel}
        </button>
      </li>
      {categories.map((category) => (
        <li key={category.path || "all"} role="menuitem">
          <button
            type="button"
            onClick={() => handleCategoryClick(category.path)}
            className="block w-full rounded-md px-4 py-2 text-left text-sm hover:bg-gray-300 dark:hover:bg-gray-700"
          >
            {category.name}
          </button>
        </li>
      ))}
    </ul>
  )}
</li>



             <li className="min-w-[80px] text-center" role="menuitem">
               <Link href="/#about" aria-label={`Learn more ${menuItems[2]}`}>
                 {menuItems[2]}
               </Link>
             </li>
             <li className="min-w-[80px] text-center" role="menuitem">
               <Link href="/contact" aria-label={`Go to ${menuItems[3]} page`}>
                 {menuItems[3]}
               </Link>
             </li>
             <li className="min-w-[80px] text-center" role="menuitem">
               <Link href="/Conditions" aria-label={`View ${menuItems[4]}`}>
                 {menuItems[4]}
               </Link>
             </li>
           </ul>
         </nav>
   
         <div className="hidden lg:flex items-center space-x-2">
            <HeaderSearch isDarkMode={isDarkMode} />
            <Link href="/favorites" aria-label="Go to Favorites">
    <div className="relative p-2 rounded-full border border-gray-300 hover:bg-gray-200 dark:border-gray-700 dark:hover:bg-gray-600 transition duration-300">
      <FaHeart className="text-gray-900 dark:text-gray-300" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
          {count}
        </span>
      )}
    </div>
  </Link>
     <button
  onClick={toggleLanguage}
  aria-label="Toggle Language"
  className=" p-1 sm:p-2 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-black hover:bg-gray-100 dark:hover:bg-gray-700 transition text-[11px] sm:text-sm font-semibold flex items-center justify-center"
>
  {language === "EN" ? "EN 🇬🇧" : language === "RU" ? "RU 🇷🇺" : "UA 🇺🇦"}
</button>

   
           <button
             onClick={() => toggleDarkMode(!isDarkMode)}
             aria-label="Toggle Dark Mode"
             className="p-1 sm:p-2 rounded-full border border-gray-300 hover:bg-gray-200 dark:border-gray-700 dark:hover:bg-gray-600 transition duration-300 text-xs sm:text-sm md:text-base lg:text-lg"
           >
             {isDarkMode ? <FaSun className="text-xs sm:text-sm md:text-base lg:text-lg" /> : <FaMoon className="text-xs sm:text-sm md:text-base lg:text-lg" />}
           </button>
           <CartIcon />
         </div>
   
         {isMenuOpen && (
           <div
             className="fixed inset-0 z-40 bg-black/50 lg:hidden"
             aria-hidden="true"
             onClick={closeMenu}
             role="presentation"
           ></div>
         )}

         <nav
           className={`${isMenuOpen ? "translate-x-0" : "-translate-x-full"} fixed top-0 left-0 z-50 flex h-full w-[82%] max-w-xs flex-col bg-white shadow-xl transition-transform duration-300 ease-in-out dark:bg-black lg:hidden`}
           aria-label="Mobile Menu"
         >
           <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
             <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
               {isUA ? "Меню" : "Menu"}
             </span>
             <button
               onClick={closeMenu}
               aria-label="Close Menu"
               className="flex h-11 w-11 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-900"
             >
               <FaTimes />
             </button>
           </div>

           <ul className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4 text-base" role="menubar">
             <li role="menuitem">
               <Link
                 href={withLocale(localePrefix, "/")}
                 onClick={closeMenu}
                 aria-label={`Go to ${menuItems[0]} page`}
                 aria-current={pathname === withLocale(localePrefix, "/") ? "page" : undefined}
                 className={`block rounded-xl px-4 py-3 font-medium transition ${
                   pathname === withLocale(localePrefix, "/")
                     ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                     : "text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
                 }`}
               >
                 {menuItems[0]}
               </Link>
             </li>
             <li className="relative" role="menuitem" ref={mobileCatalogRef}>
               <button
                 onClick={() => setIsMobileCategoriesOpen((prev) => !prev)}
                 className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-medium text-gray-800 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
                 aria-haspopup="true"
                 aria-expanded={isMobileCategoriesOpen}
               >
                 {menuItems[1]}
                 <FaChevronDown className={`ml-1 transition-transform ${isMobileCategoriesOpen ? "rotate-180" : ""}`} />
               </button>

               {isMobileCategoriesOpen && (
                 <ul
                   className="mt-1 ml-2 flex flex-col gap-0.5 border-l-2 border-gray-100 pl-3 dark:border-gray-800"
                   role="menu"
                 >
                   <li role="menuitem">
                     <button
                       type="button"
                       onClick={handleNewYearClick}
                       className="mb-1 block w-full rounded-lg bg-ink px-3 py-2.5 text-left text-sm font-semibold uppercase tracking-wide text-gold hover:bg-neutral-900"
                     >
                       {newYearLabel}
                     </button>
                   </li>
                   {categories.map((category) => (
                     <li key={category.path || "all"} role="menuitem">
                       <button
                         type="button"
                         onClick={() => handleCategoryClick(category.path)}
                         className="block w-full rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-900"
                       >
                         {category.name}
                       </button>
                     </li>
                   ))}
                 </ul>
               )}
             </li>

             <li role="menuitem">
               <Link
                 href="/#about"
                 onClick={closeMenu}
                 aria-label={`Learn more about ${menuItems[2]}`}
                 className="block rounded-xl px-4 py-3 font-medium text-gray-800 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
               >
                 {menuItems[2]}
               </Link>
             </li>
             <li role="menuitem">
               <Link
                 href="/contact"
                 onClick={closeMenu}
                 aria-label={`Navigate to ${menuItems[3]} page`}
                 aria-current={pathname === "/contact" ? "page" : undefined}
                 className={`block rounded-xl px-4 py-3 font-medium transition ${
                   pathname === "/contact"
                     ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                     : "text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
                 }`}
               >
                 {menuItems[3]}
               </Link>
             </li>
             <li role="menuitem">
               <Link
                 href="/Conditions"
                 onClick={closeMenu}
                 aria-label={`View terms and conditions on the ${menuItems[4]} page`}
                 aria-current={pathname === "/Conditions" ? "page" : undefined}
                 className={`block rounded-xl px-4 py-3 font-medium transition ${
                   pathname === "/Conditions"
                     ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                     : "text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-neutral-900"
                 }`}
               >
                 {menuItems[4]}
               </Link>
             </li>
           </ul>

           <div className="flex items-center gap-2 border-t border-gray-200 px-5 py-4 dark:border-gray-800">
             <button
               onClick={toggleLanguage}
               aria-label={`Switch language, current language is ${language}`}
               className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 text-sm font-medium transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-neutral-900"
             >
               {language === "EN" ? "🇬🇧 EN" : language === "RU" ? "🇷🇺 RU" : "🇺🇦 UA"}
             </button>
             <button
               onClick={() => toggleDarkMode(!isDarkMode)}
               aria-label="Toggle Dark Mode"
               className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 text-sm font-medium transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-neutral-900"
             >
               {isDarkMode ? <FaSun /> : <FaMoon />}
               {isUA ? (isDarkMode ? "Світла тема" : "Темна тема") : isDarkMode ? "Light mode" : "Dark mode"}
             </button>
           </div>
         </nav>
       </header>
     );
   });
   
   Header.displayName = "Header";
   
   export default Header;
   