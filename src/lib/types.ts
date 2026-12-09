import type { GiftStatusKey } from "./critters";

export interface WishlistItem {
  id: string;
  title: string;
  url?: string;
  priceHint?: string;
  priority?: "DREAM" | "LOVE" | "NICE";
}

export interface WishlistPrompt {
  question: string;
  answer: string;
}

export interface MemberWishlist {
  items: WishlistItem[];
  likes: string;
  dislikes: string;
  sizes: string;
  prompts: WishlistPrompt[];
  updatedAt?: string | null;
}

export interface CabinMember {
  uid: string;
  nickname: string;
  critterId: string;
  polaroidTint?: string;
  joinedAt: string;
  hasWishlist: boolean;
  wishlist?: MemberWishlist;
}

export interface CabinRules {
  budget: string;
  currency: string;
  theme: string;
  exchangeDate?: string | null;
  notes: string;
}

export interface CabinSummary {
  id: string;
  code: string;
  name: string;
  status: "OPEN" | "LOCKED" | "REVEALED";
  isLeader: boolean;
  rules: CabinRules;
  memberCount: number;
  memberPreview: Array<{ uid: string; nickname: string; critterId: string }>;
  hasRevealed: boolean;
  unreadMail: number;
  unreadSnowballs: number;
  updatedAt: string;
}

export interface RevealedPair {
  santaUid: string;
  gifteeUid: string;
  giftStatus: GiftStatusKey;
  giftNote: string;
}

export interface CabinDetail {
  id: string;
  code: string;
  name: string;
  leaderUid: string;
  isLeader: boolean;
  status: "OPEN" | "LOCKED" | "REVEALED";
  rules: CabinRules;
  drawRound: number;
  lockedAt?: string | null;
  revealedAllAt?: string | null;
  members: CabinMember[];
  exclusions: Array<{ memberA: string; memberB: string; mutual: boolean }>;
  progress: {
    totalMembers: number;
    revealedCount: number;
    wrappedOrDoneCount: number;
    hasViewerRevealed: boolean;
  };
  revealedChain: RevealedPair[] | null;
}

export interface CorkboardNote {
  id: string;
  authorUid: string;
  authorNickname: string;
  authorCritterId: string;
  body: string;
  color: "cream" | "blush" | "mint" | "honey";
  tiltDeg: number;
  createdAt: string;
}

export interface RecentSnowball {
  id: string;
  fromUid: string;
  fromNickname: string;
  createdAt: string;
}

export interface CabinBundle {
  cabin: CabinDetail;
  feasibility: {
    feasible: boolean;
    reason?: string;
    canAvoidTwoCycles?: boolean;
  };
  unreadMailCount: number;
  notes: CorkboardNote[];
  snowballCounts: Record<string, number>;
  recentSnowballsAtMe: RecentSnowball[];
}

export interface MyMatchPayload {
  revealedAt: string | null;
  giftStatus: GiftStatusKey;
  giftNote: string;
  giftee: {
    uid: string;
    nickname: string;
    critterId: string;
    polaroidTint?: string;
    wishlist?: MemberWishlist;
  };
  mySantaProgress: {
    giftStatus: GiftStatusKey;
    hint: string;
    giftNote: string;
  };
}

export interface AnonymousMailMessage {
  id: string;
  senderRole: "SANTA" | "GIFTEE";
  isMine: boolean;
  body: string;
  createdAt: string;
  readByRecipient?: boolean;
  revealedSantaUid?: string;
}

export interface AnonymousMailBundle {
  toGiftee: AnonymousMailMessage[];
  fromSanta: AnonymousMailMessage[];
}

export interface CabinPreview {
  id: string;
  code: string;
  name: string;
  status: "OPEN" | "LOCKED" | "REVEALED";
  rules: CabinRules;
  memberCount: number;
  members: Array<{ nickname: string; critterId: string }>;
}
