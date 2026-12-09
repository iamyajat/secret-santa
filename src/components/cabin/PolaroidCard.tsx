"use client";

import React from "react";
import { motion } from "framer-motion";
import { getCritter } from "@/lib/critters";
import { SnowballIcon } from "@/components/icons/StorybookIcons";

interface PolaroidCardProps {
  nickname: string;
  critterId: string;
  tiltDeg?: number;
  isLeader?: boolean;
  isSelf?: boolean;
  hasWishlist?: boolean;
  snowballHits?: number;
  isSplatted?: boolean;
  badgeText?: string;
  onThrowSnowball?: () => void;
  onClick?: () => void;
  compact?: boolean;
}

export function PolaroidCard({
  nickname,
  critterId,
  tiltDeg = 0,
  isLeader = false,
  isSelf = false,
  hasWishlist = false,
  snowballHits = 0,
  isSplatted = false,
  badgeText,
  onThrowSnowball,
  onClick,
  compact = false,
}: PolaroidCardProps) {
  const critter = getCritter(critterId);
  const subLabel =
    badgeText ||
    [isLeader ? "Host" : null, hasWishlist ? "Wishlist ready" : null]
      .filter(Boolean)
      .join(" · ");

  return (
    <motion.div
      style={{ rotate: tiltDeg }}
      whileHover={{ rotate: 0, scale: 1.03, zIndex: 20 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      onClick={onClick}
      className={`polaroid-card group relative flex flex-col rounded-md transition-shadow ${
        compact ? "p-1.5 pb-2.5" : "p-2 pb-3"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Subtle pushpin or masking tape */}
      {Math.abs(tiltDeg) % 2 > 0.8 ? (
        <div
          className="masking-tape pointer-events-none absolute -top-2.5 left-1/2 h-3.5 w-11 -translate-x-1/2 -rotate-2"
          aria-hidden="true"
        />
      ) : (
        <div
          className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#4e2b17] shadow-sm"
          style={{ backgroundColor: critter.pinColor }}
          aria-hidden="true"
        />
      )}

      {/* Clean unobstructed portrait */}
      <div
        className="relative aspect-square w-full overflow-hidden rounded-[3px] border border-[#b99678]"
        style={{ backgroundColor: critter.accentBg }}
      >
        <img
          src={critter.image}
          alt={critter.name}
          className="h-full w-full object-cover"
        />

        {/* Only show snowball hit counter if actually hit */}
        {snowballHits > 0 && (
          <span
            title={`Hit by ${snowballHits} snowball${snowballHits === 1 ? "" : "s"}`}
            className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded-full border border-[#4f7b96] bg-white/95 px-1.5 py-0.5 text-[10px] font-extrabold text-[#2b5b78] shadow-sm"
          >
            <SnowballIcon size={11} /> {snowballHits}
          </span>
        )}

        {/* Quick throw snowball button on hover */}
        {onThrowSnowball && !isSelf && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onThrowSnowball();
            }}
            title={`Throw a snowball at ${nickname}`}
            className="absolute bottom-1 right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#3b6e8c] bg-white/95 shadow transition-transform hover:scale-115 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <SnowballIcon size={15} />
          </button>
        )}

        {/* Live Snowball Splat Overlay */}
        {isSplatted && (
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1.05, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sky-100/40 backdrop-blur-[1px]"
          >
            <svg viewBox="0 0 100 100" className="h-20 w-20 drop-shadow-md">
              <path
                d="M50 12 C56 26, 70 18, 72 32 C85 34, 88 48, 76 56 C86 68, 73 82, 60 76 C54 90, 40 88, 36 74 C22 82, 12 68, 22 56 C10 48, 16 32, 30 34 C32 18, 44 26, 50 12 Z"
                fill="#FFFFFF"
                stroke="#85B8D8"
                strokeWidth="3"
              />
            </svg>
            <span className="font-storybook absolute rounded-full bg-[#3b6e8c] px-2 py-0.5 text-[11px] font-bold text-white shadow">
              SPLAT!
            </span>
          </motion.div>
        )}
      </div>

      {/* Handwritten caption */}
      <div className="mt-1.5 text-center">
        <p
          className={`font-hand truncate font-bold leading-tight text-[#3a2418] ${
            compact ? "text-sm" : "text-base"
          }`}
        >
          {nickname}
          {isSelf ? " (You)" : ""}
        </p>
        {subLabel && (
          <p className="mt-0.5 truncate text-[10px] font-bold text-[#7c5338]">
            {subLabel}
          </p>
        )}
      </div>
    </motion.div>
  );
}
