"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Sparkles, X, RotateCw, Gift, Mail } from "lucide-react";
import { getCritter } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import { SparkleStarIcon } from "@/components/icons/StorybookIcons";
import type { MyMatchPayload } from "@/lib/types";

interface RevealMachineModalProps {
  open: boolean;
  onClose: () => void;
  match: MyMatchPayload;
  cabinName: string;
  onCompleteReveal: () => Promise<void> | void;
  onGoToMail?: () => void;
}

type Stage = "WIND_UP" | "TICKET" | "REVEALED";

export function RevealMachineModal({
  open,
  onClose,
  match,
  cabinName,
  onCompleteReveal,
  onGoToMail,
}: RevealMachineModalProps) {
  const [stage, setStage] = useState<Stage>("WIND_UP");
  const [windProgress, setWindProgress] = useState(0); // 0 to 100
  const [isCranking, setIsCranking] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (open) {
      setStage("WIND_UP");
      setWindProgress(0);
      setIsCranking(false);
    }
    return () => {
      if (holdTimer.current) clearInterval(holdTimer.current);
    };
  }, [open]);

  const advanceWind = (delta: number) => {
    setWindProgress((prev) => {
      const next = Math.min(100, prev + delta);
      sfx.playCrankTick(next / 100);
      if (next >= 100) {
        if (holdTimer.current) {
          clearInterval(holdTimer.current);
          holdTimer.current = null;
        }
        setIsCranking(false);
        setTimeout(() => {
          sfx.playBellTing(4);
          setStage("TICKET");
        }, 280);
      }
      return next;
    });
  };

  const startHoldCrank = () => {
    if (stage !== "WIND_UP") return;
    setIsCranking(true);
    advanceWind(16);
    if (holdTimer.current) clearInterval(holdTimer.current);
    holdTimer.current = setInterval(() => {
      advanceWind(12);
    }, 115);
  };

  const stopHoldCrank = () => {
    setIsCranking(false);
    if (holdTimer.current) {
      clearInterval(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const popWaxSeal = async () => {
    sfx.playRevealFanfare();
    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#C94A4A", "#F9DC8C", "#3D6B4E", "#B8E0D2", "#FFFFFF"],
    });
    setStage("REVEALED");
    await onCompleteReveal();
  };

  if (!open) return null;

  const gifteeCritter = getCritter(match.giftee.critterId);
  const wishlistItems = match.giftee.wishlist?.items ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a170d]/70 p-3 backdrop-blur-sm sm:p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-parchment relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-[3px] border-[#4e2b17] p-5 shadow-[0_20px_50px_rgba(30,15,5,0.45)] sm:p-7"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => {
            sfx.playWoodClick();
            onClose();
          }}
          className="wood-plank absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#4e2b17]"
          aria-label="Close reveal modal"
        >
          <X size={18} />
        </button>

        <div className="mb-3 text-center">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#8e5430]">
            {cabinName}
          </p>
          <h2 className="font-storybook mt-1 text-2xl font-bold text-[#3a2418] sm:text-3xl">
            {stage === "WIND_UP" && "Wind Up the Machine!"}
            {stage === "TICKET" && "A Secret Ticket Printed Out!"}
            {stage === "REVEALED" && "Ho Ho Ho! Meet Your Giftee!"}
          </h2>
        </div>

        <AnimatePresence mode="wait">
          {/* STAGE 1: INTERACTIVE WIND-UP CRANK */}
          {stage === "WIND_UP" && (
            <motion.div
              key="wind"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={
                  isCranking || windProgress > 0
                    ? {
                        rotate: [0, -1.8, 1.8, -1.2, 1.2, 0],
                        scale: [1, 1.02, 0.99, 1.02, 1],
                      }
                    : {}
                }
                transition={{
                  repeat: isCranking ? Infinity : 0,
                  duration: 0.25,
                }}
                className="relative my-2 w-full max-w-md overflow-hidden rounded-2xl border-2 border-dashed border-[#c59b78] bg-[#fdf6e7] p-2"
              >
                <img
                  src="/art/hero-machine.jpg"
                  alt="The Name-Drawing Machine"
                  className="mx-auto w-full rounded-xl object-contain mix-blend-multiply"
                />

                {/* Sparkles puffing when cranking */}
                {windProgress > 15 && (
                  <motion.div
                    animate={{ y: [-4, -18], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.9 }}
                    className="pointer-events-none absolute right-10 top-6 flex items-center gap-1"
                  >
                    <SparkleStarIcon size={18} />
                    <SparkleStarIcon size={24} />
                    <SparkleStarIcon size={16} />
                  </motion.div>
                )}
              </motion.div>

              {/* Brass Tension Meter */}
              <div className="mt-2 w-full max-w-sm">
                <div className="mb-1 flex justify-between text-xs font-extrabold text-[#6b442b]">
                  <span>SPRING TENSION</span>
                  <span>{Math.round(windProgress)}%</span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[#59331c] bg-[#f4e5c8] p-0.5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#e5a93b] via-[#df6f4a] to-[#c94a4a]"
                    animate={{ width: `${windProgress}%` }}
                    transition={{ duration: 0.12 }}
                  />
                </div>
              </div>

              <motion.button
                type="button"
                onMouseDown={startHoldCrank}
                onMouseUp={stopHoldCrank}
                onMouseLeave={stopHoldCrank}
                onTouchStart={startHoldCrank}
                onTouchEnd={stopHoldCrank}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="stitched-red-btn font-storybook mt-5 inline-flex cursor-pointer select-none items-center gap-2.5 rounded-2xl px-7 py-3.5 text-lg font-bold"
              >
                <RotateCw
                  size={20}
                  className={isCranking ? "animate-spin" : ""}
                />
                Hold to Wind
              </motion.button>
              <p className="mt-2 text-xs font-semibold text-[#7a5035]">
                Only you can see the name that prints out—make sure nobody is peeking!
              </p>
            </motion.div>
          )}

          {/* STAGE 2: PARCHMENT TICKET WITH WAX SEAL */}
          {stage === "TICKET" && (
            <motion.div
              key="ticket"
              initial={{ y: -50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ scale: 1.08, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="flex flex-col items-center py-4"
            >
              <div className="relative w-full max-w-sm rounded-2xl border-[3px] border-dashed border-[#a0623b] bg-[#fffaf0] px-6 py-8 text-center shadow-[0_10px_25px_rgba(58,36,24,0.18)]">
                <p className="font-hand text-lg text-[#7c5338]">
                  ★ Official Secret Santa Assignment ★
                </p>
                <p className="font-storybook mt-1 text-xl font-bold text-[#3a2418]">
                  Classified Holiday Ticket
                </p>
                <p className="mt-2 text-xs font-semibold text-[#8c6449]">
                  Tap the red wax seal below to break it open and reveal your person!
                </p>

                <motion.button
                  type="button"
                  onClick={popWaxSeal}
                  whileHover={{ scale: 1.12, rotate: [0, -5, 5, 0] }}
                  whileTap={{ scale: 0.9 }}
                  className="mx-auto mt-6 flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full border-[3px] border-[#6e1e1e] bg-gradient-to-br from-[#dc5a5a] via-[#b83232] to-[#8f2222] text-[#fff6e5] shadow-[0_6px_0_#591919,0_12px_20px_rgba(140,30,30,0.38)]"
                >
                  <Sparkles size={24} className="text-[#f9dc8c]" />
                  <span className="font-storybook mt-0.5 text-xs font-bold tracking-wider">
                    BREAK SEAL
                  </span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STAGE 3: REVEALED GIFTEE POLAROID + WISHLIST */}
          {stage === "REVEALED" && (
            <motion.div
              key="revealed"
              initial={{ scale: 0.75, opacity: 0, rotate: -4 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 16 }}
              className="flex flex-col items-center py-2"
            >
              <div className="polaroid-card relative w-52 -rotate-1 rounded-md p-2.5 pb-4">
                <div className="masking-tape absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 rotate-2" />
                <div className="aspect-square overflow-hidden rounded border border-[#b99678]">
                  <img
                    src={gifteeCritter.image}
                    alt={gifteeCritter.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="font-hand mt-2 text-center text-2xl font-bold text-[#3a2418]">
                  {match.giftee.nickname}
                </p>
                {match.giftee.nickname !== gifteeCritter.name && (
                  <p className="text-center text-xs font-bold text-[#7c5338]">
                    ({gifteeCritter.name})
                  </p>
                )}
              </div>

              <div className="mt-5 w-full rounded-2xl border-2 border-[#c89b72] bg-[#fffdf8] p-4 text-left">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#3a2418]">
                  <Gift size={16} className="text-[#c94a4a]" />
                  <span>{match.giftee.nickname}&apos;s Wishlist Sneak Peek</span>
                </div>
                {wishlistItems.length > 0 ? (
                  <ul className="mt-2 space-y-1.5 text-sm text-[#4e3222]">
                    {wishlistItems.slice(0, 3).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2">
                        <span>• {item.title}</span>
                        {item.priceHint && (
                          <span className="rounded-full bg-[#f9dc8c] px-2 py-0.5 text-xs font-bold">
                            {item.priceHint}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-xs font-semibold text-[#7a5035]">
                    They haven&apos;t filled their Wishlist Machine yet—you can nudge them with an Anonymous Secret Santa note!
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playWoodClick();
                    onClose();
                  }}
                  className="stitched-gold-btn font-storybook cursor-pointer rounded-xl px-5 py-2.5 text-sm font-bold text-[#3a2418]"
                >
                  Keep It Secret!
                </button>
                {onGoToMail && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playWoodClick();
                      onClose();
                      onGoToMail();
                    }}
                    className="stitched-pine-btn font-storybook inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
                  >
                    <Mail size={15} />
                    Send Question
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
