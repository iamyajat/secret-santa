"use client";

import React from "react";
import { motion } from "framer-motion";
import { sfx } from "@/lib/sfx";

const BULB_COLORS = [
  "#EF6351",
  "#F9DC5C",
  "#70C1B3",
  "#F4978E",
  "#80ED99",
  "#FFD166",
  "#EF6351",
  "#70C1B3",
  "#F9DC5C",
  "#F4978E",
];

const MOBILE_BULBS = [
  { x: 42, y: 18 },
  { x: 96, y: 24 },
  { x: 152, y: 18 },
  { x: 200, y: 12 },
  { x: 248, y: 18 },
  { x: 304, y: 24 },
  { x: 358, y: 18 },
];

const DESKTOP_BULBS = [
  { x: 64, y: 21 },
  { x: 145, y: 34 },
  { x: 230, y: 32 },
  { x: 310, y: 20 },
  { x: 410, y: 22 },
  { x: 500, y: 24 },
  { x: 700, y: 24 },
  { x: 790, y: 22 },
  { x: 890, y: 20 },
  { x: 970, y: 32 },
  { x: 1055, y: 34 },
  { x: 1136, y: 21 },
];

export function FairyLights() {
  return (
    <div
      className="pointer-events-none relative w-full overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Mobile properly-proportioned garland (zero horizontal stretching) */}
      <svg
        viewBox="0 0 400 46"
        preserveAspectRatio="xMidYMin meet"
        className="block h-auto w-full sm:hidden"
      >
        <path
          d="M 0 4 Q 100 40, 200 10 Q 300 40, 400 4"
          fill="none"
          stroke="#4E3120"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {MOBILE_BULBS.map((pos, idx) => {
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          return (
            <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
              <rect
                x="-3.5"
                y="-2"
                width="7"
                height="5"
                rx="1.5"
                fill="#5A3924"
                stroke="#3A2418"
                strokeWidth="1.2"
              />
              <ellipse
                cx="0"
                cy="9"
                rx="5.4"
                ry="7.6"
                fill={color}
                stroke="#4E2B17"
                strokeWidth="1.5"
                className="animate-twinkle"
                style={{
                  color,
                  animationDelay: `${(idx * 0.3) % 2.4}s`,
                }}
              />
              <ellipse
                cx="-1.6"
                cy="7"
                rx="1.6"
                ry="2.5"
                fill="rgba(255,255,255,0.68)"
              />
            </g>
          );
        })}
      </svg>

      {/* Desktop / Tablet full garland (aspect-preserved) */}
      <svg
        viewBox="0 0 1200 66"
        preserveAspectRatio="xMidYMin meet"
        className="hidden h-auto w-full sm:block"
      >
        <path
          d="M 0 4 Q 150 54, 340 12 Q 470 36, 600 10 Q 730 36, 860 12 Q 1050 54, 1200 4"
          fill="none"
          stroke="#4E3120"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {DESKTOP_BULBS.map((pos, idx) => {
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          return (
            <motion.g
              key={idx}
              transform={`translate(${pos.x}, ${pos.y})`}
              className="pointer-events-auto cursor-pointer"
              whileHover={{ rotate: [0, -16, 12, -6, 0], scale: 1.18 }}
              transition={{ duration: 0.5 }}
              onMouseEnter={() => sfx.playBellTing(idx)}
            >
              <rect
                x="-4.2"
                y="-2"
                width="8.4"
                height="5.5"
                rx="1.8"
                fill="#5A3924"
                stroke="#3A2418"
                strokeWidth="1.2"
              />
              <ellipse
                cx="0"
                cy="10.5"
                rx="6.4"
                ry="9"
                fill={color}
                stroke="#4E2B17"
                strokeWidth="1.6"
                className="animate-twinkle"
                style={{
                  color,
                  animationDelay: `${(idx * 0.27) % 2.4}s`,
                }}
              />
              <ellipse
                cx="-1.9"
                cy="8"
                rx="1.9"
                ry="3"
                fill="rgba(255,255,255,0.68)"
              />
            </motion.g>
          );
        })}

        {/* Dangling left ornament */}
        <motion.g
          transform="translate(26, 10)"
          className="animate-sway pointer-events-auto cursor-pointer"
          onClick={() => sfx.playBellTing(2)}
        >
          <line x1="0" y1="0" x2="0" y2="26" stroke="#5A3924" strokeWidth="2" />
          <circle cx="0" cy="37" r="11.5" fill="#C94A4A" stroke="#4E2B17" strokeWidth="2" />
          <path d="M -9.5 37 Q 0 32, 9.5 37" fill="none" stroke="#F9DC8C" strokeWidth="2.2" />
          <rect x="-3.5" y="23" width="7" height="4.5" rx="1.4" fill="#E5A93B" stroke="#4E2B17" strokeWidth="1.3" />
        </motion.g>

        {/* Dangling right ornament */}
        <motion.g
          transform="translate(1174, 10)"
          className="animate-sway pointer-events-auto cursor-pointer"
          style={{ animationDelay: "1.1s" }}
          onClick={() => sfx.playBellTing(4)}
        >
          <line x1="0" y1="0" x2="0" y2="24" stroke="#5A3924" strokeWidth="2" />
          <circle cx="0" cy="35" r="11" fill="#3D6B4E" stroke="#4E2B17" strokeWidth="2" />
          <circle cx="-3" cy="33" r="2" fill="#F9DC8C" />
          <circle cx="3.5" cy="38" r="1.8" fill="#F4C2C2" />
          <rect x="-3.5" y="21" width="7" height="4.5" rx="1.4" fill="#E5A93B" stroke="#4E2B17" strokeWidth="1.3" />
        </motion.g>
      </svg>
    </div>
  );
}
