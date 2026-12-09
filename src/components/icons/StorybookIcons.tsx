"use client";

import React from "react";
import type { GiftStatusKey } from "@/lib/critters";

export interface IconProps {
  size?: number;
  className?: string;
}

const INK = "#4E2B17";

/** Kawaii blushing Santa face in red cap */
export function SantaFaceIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M7 14 C8 5, 22 4, 25 13 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="25.5" cy="9.5" r="2.8" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" />
      <rect x="6" y="12.5" width="20" height="4.2" rx="2.1" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" />
      <circle cx="16" cy="20" r="8.2" fill="#FDE2C8" stroke={INK} strokeWidth="2" />
      <path d="M8.5 21 C9 28, 23 28, 23.5 21 C20 23, 12 23, 8.5 21 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="13" cy="18.8" r="1.2" fill={INK} />
      <circle cx="19" cy="18.8" r="1.2" fill={INK} />
      <circle cx="11" cy="20.6" r="1.4" fill="#F4A5A5" />
      <circle cx="21" cy="20.6" r="1.4" fill="#F4A5A5" />
      <circle cx="16" cy="20.4" r="1.3" fill="#D96B6B" />
    </svg>
  );
}

/** Festive pine holly leaves with cranberry berries */
export function HollySprigIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M15 16 C10 11, 5 12, 4 17 C7 19, 10 21, 15 18 Z" fill="#3D6B4E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M17 16 C22 10, 27 11, 28 16 C25 19, 22 21, 17 18 Z" fill="#4F8562" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 15 C14 9, 16 5, 19 5 C20 9, 19 12, 16 15 Z" fill="#3D6B4E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="14.5" cy="18" r="2.7" fill="#C94A4A" stroke={INK} strokeWidth="1.6" />
      <circle cx="18.5" cy="18.5" r="2.6" fill="#D85C5C" stroke={INK} strokeWidth="1.6" />
      <circle cx="16.4" cy="15.2" r="2.5" fill="#C94A4A" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

/** Cozy snowy gingerbread cabin house */
export function CabinHouseIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="7" y="15" width="18" height="12.5" rx="2" fill="#B97848" stroke={INK} strokeWidth="2" />
      <path d="M4 16 L16 6 L28 16 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M5.5 15 L16 6.5 L26.5 15 C24 17.2, 21 15.2, 18.5 16.5 C16 17.5, 13.5 15.5, 11 16.5 C8.5 17.5, 7 16, 5.5 15 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="13.5" y="20" width="5" height="7.5" rx="1.5" fill="#6B3D22" stroke={INK} strokeWidth="1.6" />
      <rect x="9" y="18.5" width="3.2" height="3.2" rx="0.8" fill="#F9DC8C" stroke={INK} strokeWidth="1.4" />
      <rect x="19.8" y="18.5" width="3.2" height="3.2" rx="0.8" fill="#F9DC8C" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}

/** Chubby storybook snowball with icy highlight */
export function SnowballIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="#F4FAFF" stroke="#3B6E8C" strokeWidth="2.2" />
      <path d="M9 20 C12 24, 21 24.5, 24 19.5" stroke="#B7D9EE" strokeWidth="3" strokeLinecap="round" />
      <circle cx="12" cy="11.5" r="2.2" fill="#FFFFFF" />
      <path d="M24 6 L25 9 L28 10 L25 11 L24 14 L23 11 L20 10 L23 9 Z" fill="#9BC8E4" />
    </svg>
  );
}

/** Wrapped cranberry & gold ribbon gift box */
export function GiftBoxIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="6" y="13" width="20" height="14" rx="2.5" fill="#C94A4A" stroke={INK} strokeWidth="2" />
      <rect x="4.5" y="10" width="23" height="5" rx="2" fill="#DC5D5D" stroke={INK} strokeWidth="2" />
      <rect x="14" y="10" width="4" height="17" fill="#F9DC8C" stroke={INK} strokeWidth="1.6" />
      <path d="M16 10 C12 4.5, 8 6.5, 10 9.5 C11.2 10.8, 14 10.5, 16 10 Z" fill="#F9DC8C" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 10 C20 4.5, 24 6.5, 22 9.5 C20.8 10.8, 18 10.5, 16 10 Z" fill="#F9DC8C" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

/** Cozy knitted holiday stocking */
export function StockingIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M11 8 H22 V18 C22 22, 20 26.5, 14 27 C9.5 27.3, 7 24.5, 8 21.5 C8.8 19.2, 11 19, 11 17 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="9.5" y="5" width="14" height="5" rx="2.2" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <path d="M11 14 H22" stroke="#3D6B4E" strokeWidth="3" />
      <circle cx="11.5" cy="23.5" r="2.2" fill="#F9DC8C" />
    </svg>
  );
}

/** Cozy budget coin pouch */
export function CoinPouchIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M12 6 L16 10 L20 6 L22 9 L19.5 11.5 C24 13.5, 25.5 18.5, 24 23 C22.8 26.5, 9.2 26.5, 8 23 C6.5 18.5, 8 13.5, 12.5 11.5 L10 9 Z" fill="#E9BE79" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M11.5 11.5 H20.5" stroke="#C94A4A" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="19.5" r="3.8" fill="#F9DC8C" stroke={INK} strokeWidth="1.6" />
    </svg>
  );
}

/** Hand-drawn December calendar page */
export function CalendarStampIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="5" y="7" width="22" height="20" rx="3.5" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <path d="M5 12.5 H27 V10.5 C27 8.5, 25.5 7, 23.5 7 H8.5 C6.5 7, 5 8.5, 5 10.5 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" />
      <line x1="11" y1="4.5" x2="11" y2="9" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="21" y1="4.5" x2="21" y2="9" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="11" cy="17.5" r="1.5" fill="#3D6B4E" />
      <circle cx="16" cy="17.5" r="1.5" fill="#3D6B4E" />
      <circle cx="21" cy="17.5" r="1.5" fill="#C94A4A" />
      <circle cx="11" cy="22.5" r="1.5" fill="#C89B72" />
      <circle cx="16" cy="22.5" r="1.5" fill="#C89B72" />
    </svg>
  );
}

/** Rolled parchment scroll with wax dot */
export function ScrollRulesIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="7" y="6" width="18" height="20" rx="3" fill="#FFF5DE" stroke={INK} strokeWidth="2" />
      <line x1="11" y1="12" x2="21" y2="12" stroke="#9C6B43" strokeWidth="2" strokeLinecap="round" />
      <line x1="11" y1="16.5" x2="19" y2="16.5" stroke="#9C6B43" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19.5" cy="21.5" r="2.5" fill="#C94A4A" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}

/** Starry golden draw ticket */
export function TicketIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M5 10 H27 V14 C25.2 14, 25.2 18, 27 18 V22 H5 V18 C6.8 18, 6.8 14, 5 14 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 12 L17.3 14.8 L20.4 15.1 L18.1 17.2 L18.7 20.2 L16 18.7 L13.3 20.2 L13.9 17.2 L11.6 15.1 L14.7 14.8 Z" fill="#C94A4A" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Swirly peppermint lollipop (Wishlist Machine emblem) */
export function LollipopIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <line x1="16" y1="19" x2="16" y2="28" stroke="#9C6B43" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="12" r="8.2" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <path d="M16 12 C16 9.5, 19.5 9.5, 19.5 12 C19.5 15.2, 13.5 16, 12.2 13 C11 10, 14.5 6.5, 18.5 7.5" stroke="#D85C5C" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

/** Golden brass host crown */
export function CrownIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M5 23 L7 10 L13 15 L16 8 L19 15 L25 10 L27 23 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="18.5" r="2" fill="#C94A4A" />
    </svg>
  );
}

/** Twinkling storybook sparkle star */
export function SparkleStarIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M16 4 L19.2 12.8 L28 16 L19.2 19.2 L16 28 L12.8 19.2 L4 16 L12.8 12.8 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Cream envelope sealed with cranberry heart */
export function WaxEnvelopeIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="4" y="8" width="24" height="17" rx="3" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <path d="M5 9 L16 18 L27 9" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="17.5" r="3.2" fill="#C94A4A" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/** Cute critter paw print */
export function PawPrintIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <ellipse cx="16" cy="20.5" rx="6.5" ry="5" fill="#C88753" stroke={INK} strokeWidth="2" />
      <circle cx="9.5" cy="13.5" r="2.4" fill="#C88753" stroke={INK} strokeWidth="1.8" />
      <circle cx="14" cy="10.2" r="2.5" fill="#C88753" stroke={INK} strokeWidth="1.8" />
      <circle cx="19" cy="10.2" r="2.5" fill="#C88753" stroke={INK} strokeWidth="1.8" />
      <circle cx="22.8" cy="13.8" r="2.3" fill="#C88753" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}

/** Golden holiday trophy */
export function TrophyIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M9 7 H23 V14 C23 18.5, 19.8 21, 16 21 C12.2 21, 9 18.5, 9 14 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 10 H5.5 C5.5 14.5, 7 16, 9 16" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M23 10 H26.5 C26.5 14.5, 25 16, 23 16" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="21" x2="16" y2="25.5" stroke={INK} strokeWidth="2.2" />
      <rect x="10.5" y="25" width="11" height="3" rx="1.5" fill="#C88753" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}

/** Cute kawaii snowman */
export function SnowmanIcon({ size = 36, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <circle cx="20" cy="27" r="9.5" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <circle cx="20" cy="14" r="6.8" fill="#FFFDF8" stroke={INK} strokeWidth="2" />
      <rect x="14" y="19" width="12" height="3.2" rx="1.6" fill="#C94A4A" stroke={INK} strokeWidth="1.6" />
      <path d="M23 21 L25.5 26" stroke="#C94A4A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17.8" cy="13.2" r="1.2" fill={INK} />
      <circle cx="22.2" cy="13.2" r="1.2" fill={INK} />
      <polygon points="20,14 24.5,15.5 20,16.5" fill="#E58B3B" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="20" cy="25.5" r="1.3" fill={INK} />
      <circle cx="20" cy="29.5" r="1.3" fill={INK} />
    </svg>
  );
}

/** Knitted winter scarf */
export function ScarfIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="6" y="9" width="20" height="7" rx="3.5" fill="#3D6B4E" stroke={INK} strokeWidth="2" />
      <path d="M18 14 H24 V26 L21 24 L18 26 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <line x1="18.5" y1="19" x2="23.5" y2="19" stroke="#F9DC8C" strokeWidth="2" />
    </svg>
  );
}

/** Festive pine Christmas tree */
export function PineTreeIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="14" y="23.5" width="4" height="4.5" rx="1" fill="#8E5430" stroke={INK} strokeWidth="1.6" />
      <path d="M16 5 L24 16 H20.5 L25.5 24 H6.5 L11.5 16 H8 Z" fill="#3D6B4E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="5" r="2.2" fill="#F9DC8C" stroke={INK} strokeWidth="1.4" />
      <circle cx="13.5" cy="18.5" r="1.4" fill="#C94A4A" />
      <circle cx="18.8" cy="20.5" r="1.4" fill="#F9DC8C" />
    </svg>
  );
}

/** Festive celebration burst */
export function PartyBurstIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M6 25 L12 11 L21 20 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <line x1="9" y1="18" x2="15" y2="22" stroke="#C94A4A" strokeWidth="2" />
      <circle cx="23" cy="9" r="2.2" fill="#C94A4A" />
      <circle cx="26.5" cy="15.5" r="1.8" fill="#3D6B4E" />
      <circle cx="17.5" cy="7.5" r="1.7" fill="#E5A93B" />
    </svg>
  );
}

/** Storybook heart */
export function HeartIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M16 26 C16 26, 6 19.5, 6 12.5 C6 8.8, 9 6.5, 12 6.5 C14.2 6.5, 15.5 7.8, 16 9.2 C16.5 7.8, 17.8 6.5, 20 6.5 C23 6.5, 26 8.8, 26 12.5 C26 19.5, 16 26, 16 26 Z" fill="#C94A4A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Exclusion / Avoid stamp */
export function NoStampIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <circle cx="16" cy="16" r="10.5" fill="#FDE8E8" stroke="#A63434" strokeWidth="2.4" />
      <line x1="9.5" y1="9.5" x2="22.5" y2="22.5" stroke="#A63434" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Shy peeking critter privacy shield */
export function PrivacyShieldIcon({ size = 40, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <circle cx="20" cy="21" r="13" fill="#D59D63" stroke={INK} strokeWidth="2.2" />
      <circle cx="10.5" cy="11" r="4" fill="#D59D63" stroke={INK} strokeWidth="2" />
      <circle cx="29.5" cy="11" r="4" fill="#D59D63" stroke={INK} strokeWidth="2" />
      {/* Two cute paws covering eyes */}
      <ellipse cx="14.5" cy="21" rx="5.2" ry="6.2" fill="#E8B982" stroke={INK} strokeWidth="2" />
      <ellipse cx="25.5" cy="21" rx="5.2" ry="6.2" fill="#E8B982" stroke={INK} strokeWidth="2" />
      <circle cx="20" cy="27" r="2" fill={INK} />
    </svg>
  );
}

/** Cozy brass warning bell */
export function AlertBellIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M16 5 L28 25 H4 Z" fill="#F9DC8C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <line x1="16" y1="12.5" x2="16" y2="18.5" stroke="#A63434" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="16" cy="22" r="1.4" fill="#A63434" />
    </svg>
  );
}

/** Thought cloud (Brainstorming gift status) */
export function ThoughtCloudIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M10 21 H22 C25 21, 27 18.8, 27 16 C27 13.5, 25 11.5, 22.5 11.4 C21.8 8.3, 19 6.2, 15.8 6.5 C12.6 6.8, 10.4 9.2, 10.2 12 C7.8 12.3, 6 14.3, 6 16.8 C6 19.2, 7.8 21, 10 21 Z" fill="#FFFDF8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="10" cy="25" r="1.8" fill="#FFFDF8" stroke={INK} strokeWidth="1.6" />
      <circle cx="16" cy="14" r="1.5" fill="#E5A93B" />
      <circle cx="20.5" cy="14" r="1.5" fill="#C94A4A" />
      <circle cx="11.5" cy="14" r="1.5" fill="#3D6B4E" />
    </svg>
  );
}

/** Cozy holiday shopping bag (Gift Picked status) */
export function GiftBagIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <path d="M12 11 C12 7, 20 7, 20 11" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M7 11 H25 L23.5 26.5 H8.5 Z" fill="#B8E0D2" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 15 L17.3 17.8 L20.2 18.1 L18 20.1 L18.6 23 L16 21.5 L13.4 23 L14 20.1 L11.8 18.1 L14.7 17.8 Z" fill="#F9DC8C" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

/** Top hat (Blind-Leader Magic badge) */
export function MagicHatIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="9" y="7" width="14" height="15" rx="2.5" fill="#4E2B17" stroke={INK} strokeWidth="2" />
      <rect x="9" y="17.5" width="14" height="3.5" fill="#C94A4A" />
      <ellipse cx="16" cy="23" rx="11.5" ry="3" fill="#4E2B17" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Cozy open wooden cabin door */
export function OpenDoorIcon({ size = 16, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="8" y="5" width="16" height="22" rx="2.5" fill="#B97848" stroke={INK} strokeWidth="2" />
      <circle cx="20" cy="16.5" r="1.6" fill="#F9DC8C" stroke={INK} strokeWidth="1.2" />
      <circle cx="16" cy="11" r="3" fill="#3D6B4E" stroke={INK} strokeWidth="1.4" />
    </svg>
  );
}

/** Hand-drawn wooden dice */
export function DiceIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="4.5" fill="#FFFDF8" stroke={INK} strokeWidth="2.2" />
      <circle cx="11.5" cy="11.5" r="2" fill="#C94A4A" />
      <circle cx="20.5" cy="11.5" r="2" fill="#C94A4A" />
      <circle cx="16" cy="16" r="2" fill="#3D6B4E" />
      <circle cx="11.5" cy="20.5" r="2" fill="#C94A4A" />
      <circle cx="20.5" cy="20.5" r="2" fill="#C94A4A" />
    </svg>
  );
}

/** Renders the matching bespoke storybook illustration for a GiftStatusKey */
export function GiftStatusIcon({
  status,
  size = 22,
  className = "",
}: {
  status: GiftStatusKey;
  size?: number;
  className?: string;
}) {
  switch (status) {
    case "IDEA":
      return <ThoughtCloudIcon size={size} className={className} />;
    case "BOUGHT":
      return <GiftBagIcon size={size} className={className} />;
    case "WRAPPED":
      return <GiftBoxIcon size={size} className={className} />;
    case "DELIVERED":
      return <PineTreeIcon size={size} className={className} />;
  }
}
