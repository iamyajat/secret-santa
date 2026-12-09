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

export function FairyLights() {
  return (
    <div
      className="pointer-events-none relative -mt-1 h-12 w-full overflow-visible select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        {/* Left festoon wire */}
        <path
          d="M -10 4 Q 150 56, 340 12 Q 470 36, 600 10 Q 730 36, 860 12 Q 1050 56, 1210 4"
          fill="none"
          stroke="#4E3120"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Interactive twinkling bulbs along the wire */}
        {[
          { x: 55, y: 20 },
          { x: 135, y: 34 },
          { x: 220, y: 33 },
          { x: 300, y: 20 },
          { x: 405, y: 22 },
          { x: 495, y: 24 },
          { x: 705, y: 24 },
          { x: 795, y: 22 },
          { x: 900, y: 20 },
          { x: 980, y: 33 },
          { x: 1065, y: 34 },
          { x: 1145, y: 20 },
        ].map((pos, idx) => {
          const color = BULB_COLORS[idx % BULB_COLORS.length];
          return (
            <motion.g
              key={idx}
              transform={`translate(${pos.x}, ${pos.y})`}
              className="pointer-events-auto cursor-pointer"
              whileHover={{ rotate: [0, -18, 14, -8, 0], scale: 1.2 }}
              transition={{ duration: 0.55 }}
              onMouseEnter={() => sfx.playBellTing(idx)}
            >
              {/* Brass socket */}
              <rect
                x="-4.5"
                y="-2"
                width="9"
                height="6"
                rx="2"
                fill="#5A3924"
                stroke="#3A2418"
                strokeWidth="1.2"
              />
              {/* Glowing bulb */}
              <ellipse
                cx="0"
                cy="11"
                rx="6.8"
                ry="9.5"
                fill={color}
                stroke="#4E2B17"
                strokeWidth="1.6"
                className="animate-twinkle"
                style={{
                  color,
                  animationDelay: `${(idx * 0.27) % 2.4}s`,
                }}
              />
              {/* Specular highlight */}
              <ellipse
                cx="-2"
                cy="8.5"
                rx="2"
                ry="3.2"
                fill="rgba(255,255,255,0.68)"
              />
            </motion.g>
          );
        })}

        {/* Dangling left ornament */}
        <motion.g
          transform="translate(26, 12)"
          className="animate-sway pointer-events-auto cursor-pointer"
          onClick={() => sfx.playBellTing(2)}
        >
          <line x1="0" y1="0" x2="0" y2="30" stroke="#5A3924" strokeWidth="2" />
          <circle
            cx="0"
            cy="42"
            r="13"
            fill="#C94A4A"
            stroke="#4E2B17"
            strokeWidth="2"
          />
          <path
            d="M -11 42 Q 0 36, 11 42"
            fill="none"
            stroke="#F9DC8C"
            strokeWidth="2.5"
          />
          <rect x="-4" y="26" width="8" height="5" rx="1.5" fill="#E5A93B" stroke="#4E2B17" strokeWidth="1.4" />
        </motion.g>

        {/* Dangling right ornament */}
        <motion.g
          transform="translate(1174, 12)"
          className="animate-sway pointer-events-auto cursor-pointer"
          style={{ animationDelay: "1.1s" }}
          onClick={() => sfx.playBellTing(4)}
        >
          <line x1="0" y1="0" x2="0" y2="28" stroke="#5A3924" strokeWidth="2" />
          <circle
            cx="0"
            cy="40"
            r="12.5"
            fill="#3D6B4E"
            stroke="#4E2B17"
            strokeWidth="2"
          />
          <circle cx="-3" cy="37" r="2.2" fill="#F9DC8C" />
          <circle cx="4" cy="43" r="2" fill="#F4C2C2" />
          <rect x="-4" y="24" width="8" height="5" rx="1.5" fill="#E5A93B" stroke="#4E2B17" strokeWidth="1.4" />
        </motion.g>
      </svg>
    </div>
  );
}
