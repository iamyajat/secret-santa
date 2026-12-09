import type { GiftStatusKey } from "./critters";

export interface RawAssignment {
  santaUid: string;
  gifteeUid: string;
  revealedAt?: Date | string | null;
  giftStatus: GiftStatusKey;
  giftNote?: string;
}

export interface RawCabin {
  _id: string;
  code: string;
  name: string;
  leaderUid: string;
  status: "OPEN" | "LOCKED" | "REVEALED";
  rules: {
    budget: string;
    currency: string;
    theme: string;
    exchangeDate?: Date | string | null;
    notes: string;
  };
  members: Array<{
    uid: string;
    nickname: string;
    critterId: string;
    polaroidTint?: string;
    joinedAt: Date | string;
    wishlist?: {
      items: Array<{
        id: string;
        title: string;
        url?: string;
        priceHint?: string;
        priority?: "DREAM" | "LOVE" | "NICE";
      }>;
      likes?: string;
      dislikes?: string;
      sizes?: string;
      prompts?: Array<{ question: string; answer: string }>;
      updatedAt?: Date | string;
    };
  }>;
  exclusions: Array<{ memberA: string; memberB: string; mutual: boolean }>;
  assignments: RawAssignment[];
  drawRound: number;
  lockedAt?: Date | string | null;
  revealedAllAt?: Date | string | null;
  createdAt?: Date | string;
}

export interface RawAnonymousMessage {
  _id: string;
  cabinId: string;
  drawRound: number;
  santaUid: string;
  gifteeUid: string;
  senderRole: "SANTA" | "GIFTEE";
  body: string;
  readByRecipient: boolean;
  createdAt: Date | string;
}

/**
 * Serializes a Cabin for an authenticated member while strictly preserving
 * Blind-Leader secrecy:
 * - While status !== 'REVEALED', the full `assignments` list is NEVER returned.
 * - Only aggregate progress stats (how many revealed / wrapped) are exposed.
 */
export function serializeCabinForMember(cabin: RawCabin, viewerUid: string) {
  const assignments = cabin.assignments ?? [];
  const revealedCount = assignments.filter((a) => Boolean(a.revealedAt)).length;
  const wrappedOrDoneCount = assignments.filter(
    (a) => a.giftStatus === "WRAPPED" || a.giftStatus === "DELIVERED"
  ).length;
  const myAssignment = assignments.find((a) => a.santaUid === viewerUid);

  const memberStatusMap = new Map<string, { hasWishlist: boolean }>();
  for (const m of cabin.members) {
    const hasItems = (m.wishlist?.items?.length ?? 0) > 0;
    const hasNotes = Boolean(
      m.wishlist?.likes?.trim() ||
        m.wishlist?.prompts?.some((p) => p.answer.trim().length > 0)
    );
    memberStatusMap.set(m.uid, { hasWishlist: hasItems || hasNotes });
  }

  return {
    id: String(cabin._id),
    code: cabin.code,
    name: cabin.name,
    leaderUid: cabin.leaderUid,
    isLeader: cabin.leaderUid === viewerUid,
    status: cabin.status,
    rules: cabin.rules,
    drawRound: cabin.drawRound ?? 0,
    lockedAt: cabin.lockedAt ?? null,
    revealedAllAt: cabin.revealedAllAt ?? null,
    members: cabin.members.map((m) => ({
      uid: m.uid,
      nickname: m.nickname,
      critterId: m.critterId,
      polaroidTint: m.polaroidTint ?? "#FFFDF8",
      joinedAt: m.joinedAt,
      hasWishlist: memberStatusMap.get(m.uid)?.hasWishlist ?? false,
      // Only include the viewer's own wishlist in the general cabin payload
      // (a Santa fetches their giftee's wishlist from /my-match)
      wishlist: m.uid === viewerUid ? m.wishlist : undefined,
    })),
    exclusions: cabin.exclusions ?? [],
    progress: {
      totalMembers: cabin.members.length,
      revealedCount,
      wrappedOrDoneCount,
      hasViewerRevealed: Boolean(myAssignment?.revealedAt),
    },
    // STRICT SECRECY GATE: full pairing chain only leaves the server after Gift Day Reveal
    revealedChain:
      cabin.status === "REVEALED"
        ? assignments.map((a) => ({
            santaUid: a.santaUid,
            gifteeUid: a.gifteeUid,
            giftStatus: a.giftStatus,
            giftNote: a.giftNote ?? "",
          }))
        : null,
  };
}

/**
 * Redacts santaUid when returning the "From My Secret Santa" mailbox to a giftee.
 */
export function serializeAnonymousMail(
  messages: RawAnonymousMessage[],
  viewerUid: string,
  isGiftDayRevealed: boolean
) {
  const toGiftee = messages
    .filter((m) => m.santaUid === viewerUid)
    .map((m) => ({
      id: String(m._id),
      senderRole: m.senderRole,
      isMine: m.senderRole === "SANTA",
      body: m.body,
      createdAt: m.createdAt,
      readByRecipient: m.readByRecipient,
    }));

  const fromSanta = messages
    .filter((m) => m.gifteeUid === viewerUid)
    .map((m) => ({
      id: String(m._id),
      senderRole: m.senderRole,
      isMine: m.senderRole === "GIFTEE",
      body: m.body,
      createdAt: m.createdAt,
      readByRecipient: m.readByRecipient,
      // Never expose santaUid while secret!
      revealedSantaUid: isGiftDayRevealed ? m.santaUid : undefined,
    }));

  return { toGiftee, fromSanta };
}
