"use client";

import Header from "./Header/Header";
import Footer from "./Footer/Footer";
import NewYearBar from "./NewYear/NewYearBar";
import { useTheme } from "../contexts/ThemeContext";
export default function Layout({ children }) {
  const { isDarkMode, toggleDarkMode } = useTheme();

  return (
      <div
        className={`${
          isDarkMode ? "dark bg-black text-white" : "light bg-white text-black"
        } transition-colors min-h-screen flex flex-col`}
      >
        <NewYearBar />
        <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <main className="flex-grow">{children}</main>
        <Footer />
      </div>
  );
}
 