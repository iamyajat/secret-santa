"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Snowflake, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { FairyLights } from "./FairyLights";
import { sfx } from "@/lib/sfx";
import { getCritter } from "@/lib/critters";
import {
  CabinHouseIcon,
  GiftBoxIcon,
  HollySprigIcon,
  PineTreeIcon,
  SantaFaceIcon,
  SparkleStarIcon,
  TrophyIcon,
} from "@/components/icons/StorybookIcons";

const SNOWFLAKES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.1 + 3) % 97}%`,
  size: 4 + (i % 3) * 2,
  duration: `${11 + (i % 5) * 2.5}s`,
  delay: `${(i * 1.1) % 10}s`,
}));

export function StorybookShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, isDemoMode, loginWithGoogle, logout, error, clearError } =
    useAuth();
  const [muted, setMuted] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMuted(sfx.isMuted());
  }, []);

  const toggleMute = () => {
    const next = !muted;
    sfx.setMuted(next);
    setMuted(next);
    if (!next) sfx.playBellTing(3);
  };

  const navItems = [
    {
      href: "/cabins",
      label: "My Cabins",
      icon: <CabinHouseIcon size={17} />,
      active: pathname === "/cabins" || pathname.startsWith("/cabins/"),
    },
    {
      href: "/cabins?create=1",
      label: "Start a Cabin",
      icon: <GiftBoxIcon size={17} />,
      active: false,
    },
    {
      href: "/hall",
      label: "Gift Day Hall",
      title: "Archive of revealed Secret Santa exchanges",
      icon: <TrophyIcon size={17} />,
      active: pathname === "/hall",
    },
  ];

  const userCritter = getCritter(user?.defaultCritterId);

  return (
    <div className="relative min-h-screen bg-[#f2e2c6] p-1.5 sm:p-3 lg:p-5">
      {/* Subtle ambient snowfall */}
      {snowEnabled && (
        <div
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
          aria-hidden="true"
        >
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="animate-snowfall absolute -top-4 rounded-full bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.85)]"
              style={
                {
                  left: flake.left,
                  width: flake.size,
                  height: flake.size,
                  "--snow-duration": flake.duration,
                  "--snow-delay": flake.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Candy-Cane Outer Frame */}
      <div className="candy-cane-border mx-auto max-w-[1340px] rounded-[24px] border-[3px] border-[#4e2b17] p-2 shadow-[0_14px_40px_rgba(58,36,24,0.2)] sm:rounded-[30px] sm:p-3">
        {/* Inner Parchment Canvas */}
        <div className="bg-parchment relative flex min-h-[calc(100vh-2.5rem)] flex-col overflow-hidden rounded-[18px] border-[2.5px] border-[#5a3520] sm:rounded-[22px]">
          <FairyLights />

          {/* Unified Cozy Storybook App Bar */}
          <header className="relative z-20 px-3 pb-4 pt-1 sm:-mt-2 sm:px-7 lg:px-9">
            <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-2 rounded-2xl border-[2.5px] border-[#6b3d22] bg-gradient-to-b from-[#f6e1be] to-[#ecd0a3] px-2.5 py-2 shadow-[0_4px_0_#59331c,0_8px_18px_rgba(58,36,24,0.14)] sm:gap-3 sm:px-4">
              {/* Left: Mobile Menu + Brand Wooden Plaque */}
              <div className="flex min-w-0 flex-1 items-center gap-2 lg:flex-initial">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playWoodClick();
                    setMobileMenuOpen((v) => !v);
                  }}
                  className="wood-plank flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#4e2b17] lg:hidden"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>

                <Link
                  href="/"
                  onClick={() => sfx.playWoodClick()}
                  className="wood-sign group inline-flex min-w-0 max-w-full items-center gap-1.5 overflow-hidden rounded-xl px-2.5 py-1.5 transition-transform hover:scale-[1.01] sm:gap-2 sm:px-4"
                >
                  <span className="hidden shrink-0 sm:inline-flex" aria-hidden="true">
                    <HollySprigIcon size={20} />
                  </span>
                  <span className="font-storybook truncate text-[13px] font-bold tracking-wide text-[#fff8eb] drop-shadow-[0_1.5px_0_#4e2b17] sm:hidden">
                    SECRET SANTA
                  </span>
                  <span className="font-storybook hidden truncate text-base font-bold tracking-wide text-[#fff8eb] drop-shadow-[0_1.5px_0_#4e2b17] sm:inline lg:text-lg">
                    THE SECRET SANTA CLUBHOUSE
                  </span>
                  <span
                    className="inline-flex shrink-0 transition-transform group-hover:rotate-12"
                    aria-hidden="true"
                  >
                    <SantaFaceIcon size={20} />
                  </span>
                </Link>
              </div>

              {/* Center: Desktop Wooden Navigation Links */}
              <nav className="hidden items-center gap-2 lg:flex">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.title}
                    onClick={() => sfx.playWoodClick()}
                    className={`font-storybook inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition-all ${
                      item.active
                        ? "border-[#59331c] bg-[#fff8eb] text-[#c94a4a] shadow-[0_2px_0_#59331c]"
                        : "border-transparent text-[#4e2b17] hover:border-[#b9895b] hover:bg-[#fdf2dc]"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>

              {/* Right: Unified Account Pill + Sound & Snow Toggles */}
              <div className="flex shrink-0 items-center gap-2">
                {loading ? (
                  <div className="stitched-gold-btn font-storybook rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#4e2b17]">
                    Warming up...
                  </div>
                ) : user ? (
                  <div className="stitched-gold-btn inline-flex items-center gap-1.5 rounded-xl py-1 pl-1.5 pr-1.5">
                    <Link
                      href="/cabins"
                      onClick={() => sfx.playWoodClick()}
                      className="inline-flex items-center gap-2 rounded-lg pr-1.5 transition-opacity hover:opacity-85"
                    >
                      <img
                        src={userCritter.image}
                        alt={userCritter.name}
                        className="h-7 w-7 rounded-lg border border-[#59331c] object-cover"
                      />
                      <span className="font-storybook hidden max-w-[100px] truncate text-sm font-bold text-[#3a2418] sm:inline">
                        {user.displayName.split(" ")[0]}
                      </span>
                    </Link>
                    <span className="h-4 w-[1.5px] bg-[#b58145]/60" />
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playWoodClick();
                        logout();
                      }}
                      title="Sign out"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#59331c] transition-colors hover:bg-[#f4c2c2]/60 hover:text-[#9c3030]"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      sfx.playWoodClick();
                      loginWithGoogle();
                    }}
                    className="stitched-gold-btn font-storybook inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-[#3a2418] sm:px-4 sm:text-sm"
                  >
                    <SparkleStarIcon size={13} />
                    <span className="sm:hidden">Sign In</span>
                    <span className="hidden sm:inline">Enter Clubhouse</span>
                  </motion.button>
                )}

                <div className="hidden items-center gap-1.5 sm:flex">
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={muted ? "Unmute cozy sounds" : "Mute cozy sounds"}
                    className="wood-plank flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#4e2b17] transition-transform hover:scale-105"
                  >
                    {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playWoodClick();
                      setSnowEnabled((s) => !s);
                    }}
                    title={snowEnabled ? "Pause falling snow" : "Let it snow!"}
                    className={`wood-plank flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-transform hover:scale-105 ${
                      snowEnabled ? "text-[#2c5e7a]" : "text-[#8b6b56] opacity-70"
                    }`}
                  >
                    <Snowflake size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Cozy Dropdown Drawer */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mx-auto mt-2.5 max-w-[1220px] overflow-hidden lg:hidden"
                >
                  <div className="storybook-card flex flex-col gap-2 rounded-2xl p-3">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          sfx.playWoodClick();
                          setMobileMenuOpen(false);
                        }}
                        className="wood-plank font-storybook flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#3a2418]"
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </Link>
                    ))}
                    <div className="flex items-center justify-between gap-2 pt-1 sm:hidden">
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="wood-plank flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-[#4e2b17]"
                      >
                        {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                        {muted ? "Sound Off" : "Sound On"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSnowEnabled((s) => !s)}
                        className="wood-plank flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-[#2c5e7a]"
                      >
                        <Snowflake size={15} />
                        {snowEnabled ? "Snow On" : "Snow Off"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {isDemoMode && (
            <div className="mx-4 mb-3 rounded-xl border border-dashed border-[#a0623b] bg-[#fdf1d0] px-3 py-1.5 text-center text-xs font-bold text-[#6b3d22] sm:mx-8">
              Cozy Local Preview Mode — add Firebase &amp; MongoDB Atlas keys to{" "}
              <code className="rounded bg-[#f4e0b8] px-1">.env.local</code> to go live.
            </div>
          )}

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="mx-4 mb-3 flex items-center justify-between gap-3 rounded-xl border-2 border-[#9c3030] bg-[#fde8e8] px-4 py-2.5 text-sm font-bold text-[#7c2323] sm:mx-8"
              >
                <span className="inline-flex items-center gap-2">
                  <PineTreeIcon size={17} /> {error}
                </span>
                <button
                  onClick={clearError}
                  className="rounded-lg px-2 py-0.5 text-xs hover:bg-[#f6cfcf]"
                >
                  Dismiss
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Page Content */}
          <main className="relative mx-auto w-full max-w-[1200px] flex-1 px-4 pb-16 pt-3 sm:px-8">
            {children}
          </main>

          {/* Cozy Snowy Footer with Aspect-Preserved Waddling Penguins */}
          <footer className="pointer-events-none relative mt-auto w-full select-none pt-4">
            <div className="relative h-14 w-full sm:h-18">
              <svg
                viewBox="0 0 1200 90"
                preserveAspectRatio="none"
                className="block h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M 0 52 Q 190 12, 410 50 T 860 46 T 1200 34 L 1200 90 L 0 90 Z"
                  fill="#E7F1F6"
                />
                <path
                  d="M 0 65 Q 220 26, 490 62 T 960 54 T 1200 60 L 1200 90 L 0 90 Z"
                  fill="#FFFFFF"
                  stroke="#B6CEDB"
                  strokeWidth="2"
                />
              </svg>
              {/* Centered unstretched penguins */}
              <svg
                viewBox="0 0 130 50"
                className="pointer-events-none absolute bottom-0 left-1/2 h-11 w-28 -translate-x-1/2 sm:h-12 sm:w-32"
                aria-hidden="true"
              >
                <g transform="translate(8, 8)">
                  <ellipse cx="14" cy="24" rx="10" ry="13" fill="#3D4C59" stroke="#3A2418" strokeWidth="1.6" />
                  <ellipse cx="14" cy="26" rx="6.5" ry="9" fill="#FFFDF8" />
                  <circle cx="11" cy="19" r="1.3" fill="#3A2418" />
                  <circle cx="17" cy="19" r="1.3" fill="#3A2418" />
                  <polygon points="14,20 11.5,23 16.5,23" fill="#E5A93B" />
                  <rect x="8" y="23" width="12" height="3.2" rx="1.5" fill="#C94A4A" />
                </g>
                <g transform="translate(52, 12)">
                  <ellipse cx="12" cy="22" rx="9" ry="12" fill="#3D4C59" stroke="#3A2418" strokeWidth="1.6" />
                  <ellipse cx="12" cy="24" rx="5.8" ry="8.2" fill="#FFFDF8" />
                  <circle cx="9.5" cy="17.5" r="1.2" fill="#3A2418" />
                  <circle cx="14.5" cy="17.5" r="1.2" fill="#3A2418" />
                  <polygon points="12,18.5 10,21 14,21" fill="#E5A93B" />
                  <rect x="7" y="21" width="10" height="3" rx="1.5" fill="#3D6B4E" />
                </g>
                <g transform="translate(90, 10)">
                  <ellipse cx="13" cy="23" rx="9.5" ry="12.5" fill="#3D4C59" stroke="#3A2418" strokeWidth="1.6" />
                  <ellipse cx="13" cy="25" rx="6" ry="8.5" fill="#FFFDF8" />
                  <circle cx="10.5" cy="18" r="1.2" fill="#3A2418" />
                  <circle cx="15.5" cy="18" r="1.2" fill="#3A2418" />
                  <polygon points="13,19 11,21.5 15,21.5" fill="#E5A93B" />
                  <rect x="8" y="22" width="10" height="3" rx="1.5" fill="#F9DC8C" />
                </g>
              </svg>
            </div>
            <div className="pointer-events-auto flex items-center justify-center gap-1.5 bg-white/95 px-4 pb-3 text-center text-xs font-bold text-[#7c5c46]">
              <span>Made with hot cocoa, twinkling lights &amp; holiday mischief · The Secret Santa Clubhouse</span>
              <PineTreeIcon size={14} />
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
