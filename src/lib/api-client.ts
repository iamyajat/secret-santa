"use client";

import { getFirebaseClientAuth, isFirebaseClientConfigured } from "./firebase-client";
import { demoApi } from "./demo-store";
import type { GiftStatusKey } from "./critters";
import type {
  AnonymousMailBundle,
  CabinBundle,
  CabinPreview,
  CabinSummary,
  CorkboardNote,
  MemberWishlist,
  MyMatchPayload,
} from "./types";

export function isDemoModeActive(): boolean {
  return (
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" && !isFirebaseClientConfigured()
  );
}

async function authFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const auth = getFirebaseClientAuth();

  const doFetch = async (forceRefresh: boolean) => {
    const token = auth?.currentUser
      ? await auth.currentUser.getIdToken(forceRefresh)
      : null;
    const headers = new Headers(options.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(url, { ...options, headers });
  };

  let res = await doFetch(false);
  if (res.status === 401 && auth?.currentUser) {
    // Automatically refresh Firebase ID token once if stale
    res = await doFetch(true);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & {
      requiresConfirmation?: boolean;
      revealedCount?: number;
    };
    err.requiresConfirmation = data.requiresConfirmation;
    err.revealedCount = data.revealedCount;
    throw err;
  }
  return data as T;
}

export const apiClient = {
  async syncUser(payload?: { displayName?: string; defaultCritterId?: string }) {
    if (isDemoModeActive()) return { ok: true };
    return authFetch("/api/auth/sync", {
      method: "POST",
      body: JSON.stringify(payload ?? {}),
    });
  },

  async listCabins(): Promise<CabinSummary[]> {
    if (isDemoModeActive()) return demoApi.listCabins();
    const res = await authFetch<{ cabins: CabinSummary[] }>("/api/cabins");
    return res.cabins;
  },

  async createCabin(input: {
    name: string;
    nickname?: string;
    critterId?: string;
    rules?: { budget?: string; theme?: string; exchangeDate?: string | null; notes?: string };
  }): Promise<{ id: string; code: string; name: string }> {
    if (isDemoModeActive()) return demoApi.createCabin(input);
    const res = await authFetch<{ cabin: { id: string; code: string; name: string } }>(
      "/api/cabins",
      { method: "POST", body: JSON.stringify(input) }
    );
    return res.cabin;
  },

  async previewCabinByCode(code: string): Promise<CabinPreview> {
    if (isDemoModeActive()) return demoApi.previewByCode(code);
    const res = await fetch(`/api/cabins/join/${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Cabin not found");
    return data.preview;
  },

  async joinCabinByCode(
    code: string,
    payload: { nickname?: string; critterId?: string }
  ): Promise<{ cabinId: string; alreadyMember: boolean }> {
    if (isDemoModeActive()) return demoApi.joinByCode(code, payload);
    return authFetch(`/api/cabins/join/${encodeURIComponent(code)}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getCabin(id: string): Promise<CabinBundle> {
    if (isDemoModeActive()) return demoApi.getCabin(id);
    return authFetch<CabinBundle>(`/api/cabins/${id}`);
  },

  async updateCabin(id: string, patch: Record<string, unknown>) {
    if (isDemoModeActive()) return demoApi.updateCabin(id, patch);
    return authFetch(`/api/cabins/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  async deleteCabin(id: string) {
    if (isDemoModeActive()) return demoApi.deleteCabin(id);
    return authFetch(`/api/cabins/${id}`, { method: "DELETE" });
  },

  async leaveCabin(id: string) {
    if (isDemoModeActive()) return { ok: true };
    return authFetch(`/api/cabins/${id}?action=leave`, { method: "DELETE" });
  },

  async saveWishlist(id: string, wishlist: MemberWishlist) {
    if (isDemoModeActive()) return demoApi.saveWishlist(id, wishlist);
    return authFetch(`/api/cabins/${id}/wishlist`, {
      method: "PUT",
      body: JSON.stringify(wishlist),
    });
  },

  async lockCabin(id: string) {
    if (isDemoModeActive()) return demoApi.lockCabin(id);
    return authFetch(`/api/cabins/${id}/lock`, { method: "POST" });
  },

  async unlockCabin(id: string, forceReset = false) {
    if (isDemoModeActive()) return demoApi.unlockCabin(id, forceReset);
    return authFetch(
      `/api/cabins/${id}/lock${forceReset ? "?forceReset=true" : ""}`,
      { method: "DELETE" }
    );
  },

  async getMyMatch(id: string): Promise<MyMatchPayload | null> {
    if (isDemoModeActive()) return demoApi.getMyMatch(id);
    const res = await authFetch<{ match: MyMatchPayload | null }>(
      `/api/cabins/${id}/my-match`
    );
    return res.match;
  },

  async markRevealed(id: string) {
    if (isDemoModeActive()) return demoApi.markRevealed(id);
    return authFetch(`/api/cabins/${id}/my-match`, { method: "POST" });
  },

  async updateGiftStatus(id: string, giftStatus: GiftStatusKey, giftNote: string) {
    if (isDemoModeActive()) return demoApi.updateGiftStatus(id, giftStatus, giftNote);
    return authFetch(`/api/cabins/${id}/my-match`, {
      method: "PATCH",
      body: JSON.stringify({ giftStatus, giftNote }),
    });
  },

  async revealAll(id: string) {
    if (isDemoModeActive()) return demoApi.revealAll(id);
    return authFetch(`/api/cabins/${id}/reveal-all`, { method: "POST" });
  },

  async getMessages(id: string): Promise<AnonymousMailBundle> {
    if (isDemoModeActive()) return demoApi.getMessages(id);
    return authFetch<AnonymousMailBundle>(`/api/cabins/${id}/messages`);
  },

  async sendMessage(id: string, channel: "TO_GIFTEE" | "TO_SANTA", body: string) {
    if (isDemoModeActive()) return demoApi.sendMessage(id, channel, body);
    return authFetch(`/api/cabins/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ channel, body }),
    });
  },

  async addNote(id: string, body: string, color: CorkboardNote["color"]) {
    if (isDemoModeActive()) return demoApi.addNote(id, body, color);
    return authFetch(`/api/cabins/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ body, color }),
    });
  },

  async deleteNote(id: string, noteId: string) {
    if (isDemoModeActive()) return demoApi.deleteNote(id, noteId);
    return authFetch(`/api/cabins/${id}/notes?noteId=${encodeURIComponent(noteId)}`, {
      method: "DELETE",
    });
  },

  async throwSnowball(id: string, toUid: string): Promise<{ totalHits: number }> {
    if (isDemoModeActive()) return demoApi.throwSnowball(id, toUid);
    return authFetch(`/api/cabins/${id}/snowballs`, {
      method: "POST",
      body: JSON.stringify({ toUid }),
    });
  },

  async markSnowballsSeen(id: string) {
    if (isDemoModeActive()) return demoApi.markSnowballsSeen(id);
    return authFetch(`/api/cabins/${id}/snowballs`, { method: "PATCH" });
  },
};
