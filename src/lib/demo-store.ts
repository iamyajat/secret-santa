"use client";

import {
  DEFAULT_CRITTER_ID,
  GIFT_STATUS_META,
  WISHLIST_PROMPTS,
  generateCabinCode,
  type GiftStatusKey,
} from "./critters";
import { checkMatchingFeasibility, generateSecretSantaMatches } from "./matching";
import { serializeAnonymousMail, serializeCabinForMember, type RawAnonymousMessage, type RawCabin } from "./secrecy";
import type {
  AnonymousMailBundle,
  CabinBundle,
  CabinPreview,
  CabinSummary,
  CorkboardNote,
  MemberWishlist,
  MyMatchPayload,
} from "./types";

const STORAGE_KEY = "clubhouse_demo_state_v1";

export const DEMO_USER = {
  uid: "demo-barnaby-uid",
  email: "barnaby@clubhouse.local",
  displayName: "Barnaby Bear",
  photoURL: "",
  defaultCritterId: "barnaby-bear",
};

interface DemoDb {
  cabins: RawCabin[];
  messages: RawAnonymousMessage[];
  notes: Array<CorkboardNote & { cabinId: string }>;
  snowballs: Array<{
    id: string;
    cabinId: string;
    fromUid: string;
    fromNickname: string;
    toUid: string;
    toNickname: string;
    seen: boolean;
    createdAt: string;
  }>;
}

function createInitialDemoDb(): DemoDb {
  const now = new Date().toISOString();
  const cabin1Id = "demo-holly-jolly";
  const cabin2Id = "demo-cocoa-club";

  return {
    cabins: [
      {
        _id: cabin1Id,
        code: "HOLLY-1225",
        name: "The Holly Jolly Crew",
        leaderUid: DEMO_USER.uid,
        status: "LOCKED",
        rules: {
          budget: "$20 max",
          currency: "USD",
          theme: "Comfy & Quirky!",
          exchangeDate: "2026-12-21T19:00:00.000Z",
          notes: "Handmade cards earn bonus marshmallows! Wrap gifts with recycled paper or ribbons.",
        },
        members: [
          {
            uid: DEMO_USER.uid,
            nickname: "Barnaby Bear",
            critterId: "barnaby-bear",
            polaroidTint: "#FFFDF8",
            joinedAt: now,
            wishlist: {
              items: [
                {
                  id: "w1",
                  title: "Chunky knit gingerbread mug warmer",
                  priceHint: "$14",
                  priority: "DREAM",
                },
                {
                  id: "w2",
                  title: "Cinnamon spice hot cocoa bomb set",
                  priceHint: "$12",
                  priority: "LOVE",
                },
              ],
              likes: "Cozy wool socks, spiced chai, indie board games, honey snacks",
              dislikes: "Super bitter dark chocolate, strong floral candles",
              sizes: "Sweater M, Socks US 9-11",
              prompts: [
                { question: WISHLIST_PROMPTS[0], answer: "Peppermint hot cocoa with giant toasted marshmallows!" },
                { question: WISHLIST_PROMPTS[1], answer: "Warm forest green, cream, and cozy cabin plaid" },
              ],
              updatedAt: now,
            },
          },
          {
            uid: "demo-pip",
            nickname: "Pip the Bunny",
            critterId: "pip-bunny",
            polaroidTint: "#FFFDF8",
            joinedAt: now,
            wishlist: {
              items: [
                {
                  id: "p1",
                  title: "Fluffy cloud-soft pastel reading socks",
                  priceHint: "$15",
                  priority: "DREAM",
                },
                {
                  id: "p2",
                  title: "Ceramic mushroom tea infuser mug",
                  priceHint: "$18",
                  priority: "LOVE",
                },
                {
                  id: "p3",
                  title: "Sticker sheet of sleepy winter animals",
                  priceHint: "$6",
                  priority: "NICE",
                },
              ],
              likes: "Matcha lattes, pastel stationery, cozy mystery novels, fuzzy blankets",
              dislikes: "No peanuts (allergy!)",
              sizes: "Unisex S / cozy oversized M",
              prompts: [
                { question: WISHLIST_PROMPTS[0], answer: "Warm sugar cookies & strawberry milk tea" },
                { question: WISHLIST_PROMPTS[1], answer: "Blush pink, sage mint, and creamy ivory" },
              ],
              updatedAt: now,
            },
          },
          {
            uid: "demo-ollie",
            nickname: "Ollie the Fox",
            critterId: "ollie-fox",
            polaroidTint: "#FFFDF8",
            joinedAt: now,
            wishlist: {
              items: [
                {
                  id: "o1",
                  title: "Pocket watercolor travel tin",
                  priceHint: "$19",
                  priority: "DREAM",
                },
              ],
              likes: "Sketchbooks, campfire cedar candles, maple candy",
              dislikes: "Mint chocolate",
              sizes: "Hat One-Size",
              prompts: [
                { question: WISHLIST_PROMPTS[0], answer: "Spiced apple cider!" },
              ],
              updatedAt: now,
            },
          },
          {
            uid: "demo-mimi",
            nickname: "Mimi the Kitty",
            critterId: "mimi-kitty",
            polaroidTint: "#FFFDF8",
            joinedAt: now,
            wishlist: {
              items: [
                {
                  id: "m1",
                  title: "Cat-ear fleece desk wrist rest",
                  priceHint: "$16",
                  priority: "LOVE",
                },
              ],
              likes: "Cozy slippers, lavender tea, tiny plush keychains",
              dislikes: "Loud noisemakers",
              sizes: "Slippers US 7",
              prompts: [],
              updatedAt: now,
            },
          },
          {
            uid: "demo-rascal",
            nickname: "Rascal Raccoon",
            critterId: "rascal-raccoon",
            polaroidTint: "#FFFDF8",
            joinedAt: now,
            wishlist: {
              items: [
                {
                  id: "r1",
                  title: "Giant peppermint bark tin",
                  priceHint: "$15",
                  priority: "DREAM",
                },
              ],
              likes: "Shiny enamel pins, snacks, quirky desk gadgets",
              dislikes: "Plain socks",
              sizes: "M",
              prompts: [],
              updatedAt: now,
            },
          },
        ],
        exclusions: [{ memberA: "demo-ollie", memberB: "demo-mimi", mutual: true }],
        assignments: [
          { santaUid: DEMO_USER.uid, gifteeUid: "demo-pip", revealedAt: null, giftStatus: "IDEA", giftNote: "" },
          { santaUid: "demo-pip", gifteeUid: "demo-ollie", revealedAt: now, giftStatus: "BOUGHT", giftNote: "" },
          { santaUid: "demo-ollie", gifteeUid: "demo-rascal", revealedAt: now, giftStatus: "WRAPPED", giftNote: "Wrapped with shiny stars!" },
          { santaUid: "demo-rascal", gifteeUid: "demo-mimi", revealedAt: now, giftStatus: "BOUGHT", giftNote: "" },
          { santaUid: "demo-mimi", gifteeUid: DEMO_USER.uid, revealedAt: now, giftStatus: "WRAPPED", giftNote: "Tied with a pine ribbon!" },
        ],
        drawRound: 1,
        lockedAt: now,
        revealedAllAt: null,
        createdAt: now,
      },
      {
        _id: cabin2Id,
        code: "COCOA-2025",
        name: "Last Winter's Cocoa Club",
        leaderUid: DEMO_USER.uid,
        status: "REVEALED",
        rules: {
          budget: "$15 max",
          currency: "USD",
          theme: "Warm Mug & Treats",
          exchangeDate: "2025-12-20T18:00:00.000Z",
          notes: "Bring a mug and your favorite hot drink mix!",
        },
        members: [
          { uid: DEMO_USER.uid, nickname: "Barnaby Bear", critterId: "barnaby-bear", joinedAt: now },
          { uid: "demo-rudy", nickname: "Rudy Reindeer", critterId: "rudy-reindeer", joinedAt: now },
          { uid: "demo-hazel", nickname: "Hazel Hedgehog", critterId: "hazel-hedgehog", joinedAt: now },
          { uid: "demo-pippin", nickname: "Pippin Hamster", critterId: "pippin-hamster", joinedAt: now },
        ],
        exclusions: [],
        assignments: [
          { santaUid: DEMO_USER.uid, gifteeUid: "demo-hazel", revealedAt: now, giftStatus: "DELIVERED", giftNote: "Hand-painted pinecone mug!" },
          { santaUid: "demo-hazel", gifteeUid: "demo-pippin", revealedAt: now, giftStatus: "DELIVERED", giftNote: "Sunflower seed biscotti!" },
          { santaUid: "demo-pippin", gifteeUid: "demo-rudy", revealedAt: now, giftStatus: "DELIVERED", giftNote: "Jingle bell cozy sleeve!" },
          { santaUid: "demo-rudy", gifteeUid: DEMO_USER.uid, revealedAt: now, giftStatus: "DELIVERED", giftNote: "Maple marshmallow kit!" },
        ],
        drawRound: 1,
        lockedAt: now,
        revealedAllAt: now,
        createdAt: now,
      },
    ],
    messages: [
      {
        _id: "dm-1",
        cabinId: cabin1Id,
        drawRound: 1,
        santaUid: "demo-mimi",
        gifteeUid: DEMO_USER.uid,
        senderRole: "SANTA",
        body: "Psst Barnaby! Quick secret question — do you prefer ceramic or enamel mugs for winter cocoa?",
        readByRecipient: false,
        createdAt: now,
      },
    ],
    notes: [
      {
        id: "dn-1",
        cabinId: cabin1Id,
        authorUid: "demo-pip",
        authorNickname: "Pip the Bunny",
        authorCritterId: "pip-bunny",
        body: "Don't forget to fill out your Wishlist Machine so your Santa doesn't panic!",
        color: "blush",
        tiltDeg: -2.2,
        createdAt: now,
      },
      {
        id: "dn-2",
        cabinId: cabin1Id,
        authorUid: "demo-ollie",
        authorNickname: "Ollie the Fox",
        authorCritterId: "ollie-fox",
        body: "Who keeps throwing snowballs at me?! Watch your backs!!",
        color: "honey",
        tiltDeg: 1.8,
        createdAt: now,
      },
    ],
    snowballs: [
      {
        id: "ds-1",
        cabinId: cabin1Id,
        fromUid: "demo-ollie",
        fromNickname: "Ollie the Fox",
        toUid: DEMO_USER.uid,
        toNickname: "Barnaby Bear",
        seen: false,
        createdAt: now,
      },
      {
        id: "ds-2",
        cabinId: cabin1Id,
        fromUid: "demo-pip",
        fromNickname: "Pip the Bunny",
        toUid: "demo-ollie",
        toNickname: "Ollie the Fox",
        seen: true,
        createdAt: now,
      },
    ],
  };
}

function loadDb(): DemoDb {
  if (typeof window === "undefined") return createInitialDemoDb();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialDemoDb();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw) as DemoDb;
  } catch {
    return createInitialDemoDb();
  }
}

function saveDb(db: DemoDb) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }
}

export const demoApi = {
  listCabins(): CabinSummary[] {
    const db = loadDb();
    return db.cabins.map((c) => {
      const myAssignment = (c.assignments ?? []).find(
        (a) => a.santaUid === DEMO_USER.uid
      );
      const unreadMail = db.messages.filter(
        (m) =>
          m.cabinId === c._id &&
          m.drawRound === c.drawRound &&
          !m.readByRecipient &&
          ((m.gifteeUid === DEMO_USER.uid && m.senderRole === "SANTA") ||
            (m.santaUid === DEMO_USER.uid && m.senderRole === "GIFTEE"))
      ).length;
      const unreadSnowballs = db.snowballs.filter(
        (s) => s.cabinId === c._id && s.toUid === DEMO_USER.uid && !s.seen
      ).length;

      return {
        id: c._id,
        code: c.code,
        name: c.name,
        status: c.status,
        isLeader: c.leaderUid === DEMO_USER.uid,
        rules: {
          ...c.rules,
          exchangeDate: c.rules.exchangeDate ? String(c.rules.exchangeDate) : null,
        },
        memberCount: c.members.length,
        memberPreview: c.members.slice(0, 5).map((m) => ({
          uid: m.uid,
          nickname: m.nickname,
          critterId: m.critterId,
        })),
        hasRevealed: Boolean(myAssignment?.revealedAt),
        unreadMail,
        unreadSnowballs,
        updatedAt: String(c.createdAt ?? new Date().toISOString()),
      };
    });
  },

  createCabin(input: {
    name: string;
    nickname?: string;
    critterId?: string;
    rules?: { budget?: string; theme?: string; exchangeDate?: string | null; notes?: string };
  }) {
    const db = loadDb();
    const id = `demo-${Date.now()}`;
    const code = generateCabinCode();
    const now = new Date().toISOString();
    const cabin: RawCabin = {
      _id: id,
      code,
      name: input.name,
      leaderUid: DEMO_USER.uid,
      status: "OPEN",
      rules: {
        budget: input.rules?.budget || "$20 max",
        currency: "USD",
        theme: input.rules?.theme || "Cozy & Quirky!",
        exchangeDate: input.rules?.exchangeDate || null,
        notes: input.rules?.notes || "",
      },
      members: [
        {
          uid: DEMO_USER.uid,
          nickname: input.nickname || DEMO_USER.displayName,
          critterId: input.critterId || DEFAULT_CRITTER_ID,
          polaroidTint: "#FFFDF8",
          joinedAt: now,
          wishlist: {
            items: [],
            likes: "",
            dislikes: "",
            sizes: "",
            prompts: WISHLIST_PROMPTS.map((q) => ({ question: q, answer: "" })),
          },
        },
      ],
      exclusions: [],
      assignments: [],
      drawRound: 0,
      createdAt: now,
    };
    db.cabins.unshift(cabin);
    saveDb(db);
    return { id, code, name: cabin.name };
  },

  previewByCode(code: string): CabinPreview {
    const db = loadDb();
    const c = db.cabins.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
    if (!c) throw new Error("Cabin not found with that secret code!");
    return {
      id: c._id,
      code: c.code,
      name: c.name,
      status: c.status,
      rules: {
        ...c.rules,
        exchangeDate: c.rules.exchangeDate ? String(c.rules.exchangeDate) : null,
      },
      memberCount: c.members.length,
      members: c.members.map((m) => ({ nickname: m.nickname, critterId: m.critterId })),
    };
  },

  joinByCode(code: string, input?: { nickname?: string; critterId?: string }) {
    void input;
    const db = loadDb();
    const c = db.cabins.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
    if (!c) throw new Error("Cabin not found with that secret code!");
    return { cabinId: c._id, alreadyMember: true };
  },

  getCabin(id: string): CabinBundle {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");

    const notes = db.notes.filter((n) => n.cabinId === id);
    const snowballs = db.snowballs.filter((s) => s.cabinId === id);
    const snowballCounts: Record<string, number> = {};
    for (const s of snowballs) {
      snowballCounts[s.toUid] = (snowballCounts[s.toUid] ?? 0) + 1;
    }

    const unreadMailCount = db.messages.filter(
      (m) =>
        m.cabinId === id &&
        m.drawRound === c.drawRound &&
        !m.readByRecipient &&
        ((m.gifteeUid === DEMO_USER.uid && m.senderRole === "SANTA") ||
          (m.santaUid === DEMO_USER.uid && m.senderRole === "GIFTEE"))
    ).length;

    return {
      cabin: serializeCabinForMember(c, DEMO_USER.uid) as unknown as CabinBundle["cabin"],
      feasibility: checkMatchingFeasibility(
        c.members.map((m) => m.uid),
        c.exclusions
      ),
      unreadMailCount,
      notes,
      snowballCounts,
      recentSnowballsAtMe: snowballs
        .filter((s) => s.toUid === DEMO_USER.uid && !s.seen)
        .slice(0, 5),
    };
  },

  updateCabin(id: string, patch: Record<string, unknown>) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");

    if (patch.updateSelf && typeof patch.updateSelf === "object") {
      const self = patch.updateSelf as { nickname?: string; critterId?: string };
      const me = c.members.find((m) => m.uid === DEMO_USER.uid);
      if (me) {
        if (self.nickname) me.nickname = self.nickname;
        if (self.critterId) me.critterId = self.critterId;
      }
    }
    if (typeof patch.name === "string") c.name = patch.name;
    if (patch.rules && typeof patch.rules === "object") {
      c.rules = { ...c.rules, ...(patch.rules as RawCabin["rules"]) };
    }
    if (Array.isArray(patch.exclusions)) {
      c.exclusions = patch.exclusions as RawCabin["exclusions"];
    }
    if (typeof patch.removeMemberUid === "string") {
      c.members = c.members.filter((m) => m.uid !== patch.removeMemberUid);
      c.exclusions = c.exclusions.filter(
        (e) => e.memberA !== patch.removeMemberUid && e.memberB !== patch.removeMemberUid
      );
    }
    // Helper for demo mode: allow adding a fun bot critter so user can test locking a brand-new cabin!
    if (patch.addDemoFriend && typeof patch.addDemoFriend === "object") {
      const f = patch.addDemoFriend as { nickname: string; critterId: string };
      c.members.push({
        uid: `demo-bot-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        nickname: f.nickname,
        critterId: f.critterId,
        polaroidTint: "#FFFDF8",
        joinedAt: new Date().toISOString(),
        wishlist: {
          items: [{ id: `i-${Date.now()}`, title: "Warm holiday surprise!", priceHint: "$15", priority: "LOVE" }],
          likes: "Hot cocoa & cozy blankets",
          dislikes: "",
          sizes: "",
          prompts: [],
        },
      });
    }
    saveDb(db);
    return { ok: true };
  },

  saveWishlist(id: string, wishlist: MemberWishlist) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");
    const me = c.members.find((m) => m.uid === DEMO_USER.uid);
    if (me) {
      me.wishlist = { ...wishlist, updatedAt: new Date().toISOString() };
    }
    saveDb(db);
    return { ok: true };
  },

  lockCabin(id: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");
    const pairs = generateSecretSantaMatches(
      c.members.map((m) => m.uid),
      c.exclusions
    );
    c.assignments = pairs.map((p) => ({
      santaUid: p.santaUid,
      gifteeUid: p.gifteeUid,
      revealedAt: null,
      giftStatus: "IDEA",
      giftNote: "",
    }));
    c.status = "LOCKED";
    c.drawRound = (c.drawRound ?? 0) + 1;
    c.lockedAt = new Date().toISOString();
    saveDb(db);
    return { ok: true };
  },

  unlockCabin(id: string, forceReset = false) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");
    const revealedCount = c.assignments.filter((a) => Boolean(a.revealedAt)).length;
    if (revealedCount > 0 && !forceReset) {
      const err = new Error("Members have already revealed! Confirm reset to continue.") as Error & {
        requiresConfirmation?: boolean;
      };
      err.requiresConfirmation = true;
      throw err;
    }
    c.status = "OPEN";
    c.assignments = [];
    c.lockedAt = null;
    c.revealedAllAt = null;
    saveDb(db);
    return { ok: true };
  },

  getMyMatch(id: string): MyMatchPayload | null {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c || c.status === "OPEN") return null;
    const mine = c.assignments.find((a) => a.santaUid === DEMO_USER.uid);
    if (!mine) return null;
    const giftee = c.members.find((m) => m.uid === mine.gifteeUid);
    if (!giftee) return null;
    const incoming = c.assignments.find((a) => a.gifteeUid === DEMO_USER.uid);
    const st = (incoming?.giftStatus ?? "IDEA") as GiftStatusKey;

    return {
      revealedAt: mine.revealedAt ? String(mine.revealedAt) : null,
      giftStatus: mine.giftStatus,
      giftNote: mine.giftNote ?? "",
      giftee: {
        uid: giftee.uid,
        nickname: giftee.nickname,
        critterId: giftee.critterId,
        polaroidTint: giftee.polaroidTint,
        wishlist: giftee.wishlist as MemberWishlist | undefined,
      },
      mySantaProgress: {
        giftStatus: st,
        hint: GIFT_STATUS_META[st].santaHint,
        giftNote: incoming?.giftNote ?? "",
      },
    };
  },

  markRevealed(id: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    const mine = c?.assignments.find((a) => a.santaUid === DEMO_USER.uid);
    if (mine && !mine.revealedAt) {
      mine.revealedAt = new Date().toISOString();
      saveDb(db);
    }
    return { ok: true };
  },

  updateGiftStatus(id: string, giftStatus: GiftStatusKey, giftNote: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    const mine = c?.assignments.find((a) => a.santaUid === DEMO_USER.uid);
    if (mine) {
      mine.giftStatus = giftStatus;
      mine.giftNote = giftNote;
      saveDb(db);
    }
    return { ok: true };
  },

  revealAll(id: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");
    c.status = "REVEALED";
    c.revealedAllAt = new Date().toISOString();
    saveDb(db);
    return { ok: true };
  },

  getMessages(id: string): AnonymousMailBundle {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) return { toGiftee: [], fromSanta: [] };
    const msgs = db.messages.filter(
      (m) => m.cabinId === id && m.drawRound === c.drawRound
    );
    msgs.forEach((m) => {
      if (
        (m.gifteeUid === DEMO_USER.uid && m.senderRole === "SANTA") ||
        (m.santaUid === DEMO_USER.uid && m.senderRole === "GIFTEE")
      ) {
        m.readByRecipient = true;
      }
    });
    saveDb(db);
    return serializeAnonymousMail(
      msgs,
      DEMO_USER.uid,
      c.status === "REVEALED"
    ) as unknown as AnonymousMailBundle;
  },

  sendMessage(id: string, channel: "TO_GIFTEE" | "TO_SANTA", body: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    if (!c) throw new Error("Cabin not found");
    const mine = c.assignments.find((a) => a.santaUid === DEMO_USER.uid);
    const incoming = c.assignments.find((a) => a.gifteeUid === DEMO_USER.uid);
    const santaUid = channel === "TO_GIFTEE" ? DEMO_USER.uid : incoming!.santaUid;
    const gifteeUid = channel === "TO_GIFTEE" ? mine!.gifteeUid : DEMO_USER.uid;
    db.messages.push({
      _id: `dm-${Date.now()}`,
      cabinId: id,
      drawRound: c.drawRound,
      santaUid,
      gifteeUid,
      senderRole: channel === "TO_GIFTEE" ? "SANTA" : "GIFTEE",
      body,
      readByRecipient: false,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return { ok: true };
  },

  addNote(id: string, body: string, color: CorkboardNote["color"]) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    const me = c?.members.find((m) => m.uid === DEMO_USER.uid);
    const note: CorkboardNote & { cabinId: string } = {
      id: `dn-${Date.now()}`,
      cabinId: id,
      authorUid: DEMO_USER.uid,
      authorNickname: me?.nickname ?? DEMO_USER.displayName,
      authorCritterId: me?.critterId ?? DEFAULT_CRITTER_ID,
      body,
      color,
      tiltDeg: Math.round((Math.random() * 6 - 3) * 10) / 10,
      createdAt: new Date().toISOString(),
    };
    db.notes.unshift(note);
    saveDb(db);
    return { note };
  },

  deleteNote(id: string, noteId: string) {
    const db = loadDb();
    db.notes = db.notes.filter((n) => !(n.cabinId === id && n.id === noteId));
    saveDb(db);
    return { ok: true };
  },

  throwSnowball(id: string, toUid: string) {
    const db = loadDb();
    const c = db.cabins.find((x) => x._id === id);
    const me = c?.members.find((m) => m.uid === DEMO_USER.uid);
    const target = c?.members.find((m) => m.uid === toUid);
    if (!target) throw new Error("Friend not found");
    db.snowballs.unshift({
      id: `ds-${Date.now()}`,
      cabinId: id,
      fromUid: DEMO_USER.uid,
      fromNickname: me?.nickname ?? DEMO_USER.displayName,
      toUid: target.uid,
      toNickname: target.nickname,
      seen: false,
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    const totalHits = db.snowballs.filter((s) => s.cabinId === id && s.toUid === toUid).length;
    return { totalHits };
  },

  markSnowballsSeen(id: string) {
    const db = loadDb();
    db.snowballs.forEach((s) => {
      if (s.cabinId === id && s.toUid === DEMO_USER.uid) s.seen = true;
    });
    saveDb(db);
    return { ok: true };
  },

  deleteCabin(id: string) {
    const db = loadDb();
    db.cabins = db.cabins.filter((c) => c._id !== id);
    db.messages = db.messages.filter((m) => m.cabinId !== id);
    db.notes = db.notes.filter((n) => n.cabinId !== id);
    db.snowballs = db.snowballs.filter((s) => s.cabinId !== id);
    saveDb(db);
    return { ok: true };
  },
};
