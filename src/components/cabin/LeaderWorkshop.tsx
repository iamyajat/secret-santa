"use client";

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  UserPlus,
  UserMinus,
} from "lucide-react";
import { CRITTERS } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import { CrownIcon, DiceIcon } from "@/components/icons/StorybookIcons";
import type { CabinBundle } from "@/lib/types";

interface LeaderWorkshopProps {
  bundle: CabinBundle;
  isDemoMode: boolean;
  onSaveRules: (payload: {
    name: string;
    rules: {
      budget: string;
      theme: string;
      exchangeDate: string | null;
      notes: string;
    };
  }) => Promise<void>;
  onUpdateExclusions: (
    exclusions: Array<{ memberA: string; memberB: string; mutual: boolean }>
  ) => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
  onLockAndSpin: () => Promise<void>;
  onUnlock: (forceReset: boolean) => Promise<void>;
  onRevealAll: () => Promise<void>;
  onDeleteCabin: () => Promise<void>;
  onAddDemoFriend?: (nickname: string, critterId: string) => Promise<void>;
}

export function LeaderWorkshop({
  bundle,
  isDemoMode,
  onSaveRules,
  onUpdateExclusions,
  onRemoveMember,
  onLockAndSpin,
  onUnlock,
  onRevealAll,
  onDeleteCabin,
  onAddDemoFriend,
}: LeaderWorkshopProps) {
  const { cabin, feasibility } = bundle;
  const [name, setName] = useState(cabin.name);
  const [budget, setBudget] = useState(cabin.rules.budget);
  const [theme, setTheme] = useState(cabin.rules.theme);
  const [exchangeDate, setExchangeDate] = useState(
    cabin.rules.exchangeDate ? cabin.rules.exchangeDate.slice(0, 10) : ""
  );
  const [notes, setNotes] = useState(cabin.rules.notes);
  const [memberA, setMemberA] = useState(cabin.members[0]?.uid ?? "");
  const [memberB, setMemberB] = useState(cabin.members[1]?.uid ?? "");
  const [busy, setBusy] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmGiftDayOpen, setConfirmGiftDayOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const memberName = (uid: string) =>
    cabin.members.find((m) => m.uid === uid)?.nickname ?? uid;

  const handleAddExclusion = async () => {
    if (!memberA || !memberB || memberA === memberB) return;
    const exists = cabin.exclusions.some(
      (e) =>
        (e.memberA === memberA && e.memberB === memberB) ||
        (e.memberA === memberB && e.memberB === memberA)
    );
    if (exists) return;
    setBusy(true);
    try {
      await onUpdateExclusions([
        ...cabin.exclusions,
        { memberA, memberB, mutual: true },
      ]);
      sfx.playWoodClick();
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveExclusion = async (idx: number) => {
    setBusy(true);
    try {
      await onUpdateExclusions(cabin.exclusions.filter((_, i) => i !== idx));
      sfx.playWoodClick();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Draw & Lifecycle Controls */}
      <div className="rounded-2xl border-2 border-[#59331c] bg-[#fffdf8] p-5 shadow-[0_4px_0_#7b4e31]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h4 className="font-storybook flex items-center gap-2 text-lg font-bold text-[#3a2418]">
              <DiceIcon size={20} /> Name-Drawing Machine
            </h4>
            <p className="text-sm text-[#6b4b38]">
              As Cabin Host, you stay completely blind to everyone else&apos;s match so you get the surprise too!
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {cabin.status === "OPEN" && (
              <button
                type="button"
                disabled={busy || !feasibility.feasible}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onLockAndSpin();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="stitched-red-btn font-storybook cursor-pointer rounded-xl px-5 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Spin for Matches!
              </button>
            )}

            {cabin.status === "LOCKED" && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    if (cabin.progress.revealedCount > 0) {
                      setConfirmResetOpen(true);
                    } else {
                      setBusy(true);
                      try {
                        await onUnlock(false);
                      } finally {
                        setBusy(false);
                      }
                    }
                  }}
                  className="wood-plank font-storybook cursor-pointer rounded-xl px-4 py-2 text-sm font-bold text-[#4e2b17]"
                >
                  {cabin.progress.revealedCount === 0 ? "Unlock" : "Reset Draw"}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmGiftDayOpen(true)}
                  className="stitched-gold-btn font-storybook cursor-pointer rounded-xl px-5 py-2 text-sm font-bold text-[#3a2418]"
                >
                  Unwrap Gift Day!
                </button>
              </>
            )}

            {cabin.status === "REVEALED" && (
              <span className="rounded-xl border-2 border-[#3d6b4e] bg-[#e3f3ea] px-4 py-2 text-sm font-extrabold text-[#2a4d37]">
                Gift Day revealed
              </span>
            )}
          </div>
        </div>

        {cabin.status === "OPEN" && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold ${
              feasibility.feasible
                ? "border-[#7ab491] bg-[#ebf7f0] text-[#265036]"
                : "border-[#d88181] bg-[#fdecec] text-[#8d2828]"
            }`}
          >
            {feasibility.feasible ? (
              <>
                <CheckCircle2 size={17} />
                <span>Ready to spin ({cabin.members.length} members).</span>
              </>
            ) : (
              <>
                <AlertTriangle size={17} />
                <span>{feasibility.reason}</span>
              </>
            )}
          </div>
        )}

        {confirmResetOpen && (
          <div className="mt-4 rounded-xl border-2 border-[#c94a4a] bg-[#fde8e8] p-4">
            <p className="font-storybook text-sm font-bold text-[#7c2323]">
              {cabin.progress.revealedCount} member(s) already revealed their match.
            </p>
            <p className="mt-1 text-xs font-semibold text-[#7c2323]">
              Resetting will clear current matches and this round&apos;s anonymous messages.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onUnlock(true);
                    setConfirmResetOpen(false);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="stitched-red-btn cursor-pointer rounded-lg px-4 py-1.5 text-xs font-bold"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-[#a0623b] bg-white px-4 py-1.5 text-xs font-bold text-[#4e2b17]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {confirmGiftDayOpen && (
          <div className="mt-4 rounded-xl border-2 border-[#e5a93b] bg-[#fef7df] p-4">
            <p className="font-storybook text-sm font-bold text-[#59331c]">
              Reveal all Secret Santas?
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6b442b]">
              Everyone in the group will be able to see the full Santa chain in the Hall of Santas.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onRevealAll();
                    setConfirmGiftDayOpen(false);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="stitched-gold-btn cursor-pointer rounded-lg px-4 py-1.5 text-xs font-bold text-[#3a2418]"
              >
                Reveal All
              </button>
              <button
                type="button"
                onClick={() => setConfirmGiftDayOpen(false)}
                className="rounded-lg border border-[#a0623b] bg-white px-4 py-1.5 text-xs font-bold text-[#4e2b17]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Exclusions */}
      <div className="rounded-2xl border-2 border-[#dfc3a3] bg-[#fffdf8] p-5">
        <h4 className="font-storybook text-lg font-bold text-[#3a2418]">
          Exclusions
        </h4>
        <p className="text-xs font-semibold text-[#7a5035]">
          Prevent couples or roommates from drawing each other.
        </p>

        {cabin.status === "OPEN" && cabin.members.length >= 2 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={memberA}
              onChange={(e) => setMemberA(e.target.value)}
              className="rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            >
              {cabin.members.map((m) => (
                <option key={m.uid} value={m.uid}>
                  {m.nickname}
                </option>
              ))}
            </select>
            <span className="text-sm font-bold text-[#a63434]">cannot draw</span>
            <select
              value={memberB}
              onChange={(e) => setMemberB(e.target.value)}
              className="rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            >
              {cabin.members.map((m) => (
                <option key={m.uid} value={m.uid}>
                  {m.nickname}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy || memberA === memberB}
              onClick={handleAddExclusion}
              className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center gap-1 rounded-xl px-4 py-2 text-sm font-bold text-[#3a2418] disabled:opacity-50"
            >
              <Plus size={15} />
              Add
            </button>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {cabin.exclusions.length === 0 ? (
            <span className="text-xs font-semibold text-[#8c684f]">
              No exclusions set.
            </span>
          ) : (
            cabin.exclusions.map((ex, i) => (
              <span
                key={`${ex.memberA}-${ex.memberB}-${i}`}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#d4a684] bg-[#fff5e4] px-3 py-1 text-xs font-bold text-[#4e2b17]"
              >
                {memberName(ex.memberA)} &amp; {memberName(ex.memberB)}
                {cabin.status === "OPEN" && (
                  <button
                    type="button"
                    onClick={() => handleRemoveExclusion(i)}
                    className="cursor-pointer text-[#a63434] hover:text-[#6e1e1e]"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Edit Group Rules */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await onSaveRules({
              name,
              rules: {
                budget,
                theme,
                exchangeDate: exchangeDate || null,
                notes,
              },
            });
            sfx.playBellTing(3);
          } finally {
            setBusy(false);
          }
        }}
        className="space-y-3 rounded-2xl border-2 border-[#dfc3a3] bg-[#fffdf8] p-5"
      >
        <h4 className="font-storybook flex items-center gap-1.5 text-lg font-bold text-[#3a2418]">
          <CrownIcon size={18} /> Cabin Details &amp; Rules
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-extrabold text-[#6b442b]">Cabin Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            />
          </div>
          <div>
            <label className="text-xs font-extrabold text-[#6b442b]">Budget</label>
            <input
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            />
          </div>
          <div>
            <label className="text-xs font-extrabold text-[#6b442b]">Theme</label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            />
          </div>
          <div>
            <label className="text-xs font-extrabold text-[#6b442b]">Exchange Date</label>
            <input
              type="date"
              value={exchangeDate}
              onChange={(e) => setExchangeDate(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-extrabold text-[#6b442b]">Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white p-2.5 text-sm text-[#3a2418]"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="stitched-pine-btn font-storybook cursor-pointer rounded-xl px-5 py-2 text-sm font-bold"
        >
          Save
        </button>
      </form>

      {/* Roster while OPEN */}
      {cabin.status === "OPEN" && (
        <div className="rounded-2xl border-2 border-[#dfc3a3] bg-[#fffdf8] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-storybook text-lg font-bold text-[#3a2418]">
              Members ({cabin.members.length})
            </h4>
            {isDemoMode && onAddDemoFriend && (
              <button
                type="button"
                onClick={async () => {
                  const unused =
                    CRITTERS.find(
                      (c) => !cabin.members.some((m) => m.critterId === c.id)
                    ) ?? CRITTERS[Math.floor(Math.random() * CRITTERS.length)];
                  await onAddDemoFriend(unused.name, unused.id);
                  sfx.playBellTing(2);
                }}
                className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#3a2418]"
              >
                <UserPlus size={14} />
                Add Test Member
              </button>
            )}
          </div>
          <div className="mt-3 space-y-2">
            {cabin.members.map((m) => (
              <div
                key={m.uid}
                className="flex items-center justify-between rounded-xl border border-[#e3cab0] bg-[#fffaf0] px-3 py-2"
              >
                <span className="text-sm font-bold text-[#3a2418]">
                  {m.nickname}
                  {m.uid === cabin.leaderUid && (
                    <span className="ml-1.5 text-xs font-semibold text-[#a0623b]">
                      Host
                    </span>
                  )}
                </span>
                {m.uid !== cabin.leaderUid && (
                  <button
                    type="button"
                    onClick={() => onRemoveMember(m.uid)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#fde8e8] px-2.5 py-1 text-xs font-bold text-[#9c3030] hover:bg-[#f6cfcf]"
                  >
                    <UserMinus size={13} />
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Cabin */}
      <div className="rounded-2xl border-2 border-[#e0b2b2] bg-[#fff5f5] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-storybook text-base font-bold text-[#7c2323]">
              Delete Cabin
            </h4>
            <p className="text-xs font-semibold text-[#8c4343]">
              Permanently removes this cabin, all matches, wishlists, notes, and secret mail.
            </p>
          </div>
          {!confirmDeleteOpen && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                sfx.playWoodClick();
                setConfirmDeleteOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#9c3030] bg-white px-4 py-2 text-xs font-extrabold text-[#9c3030] hover:bg-[#fde8e8]"
            >
              <Trash2 size={14} />
              Delete Cabin
            </button>
          )}
        </div>

        {confirmDeleteOpen && (
          <div className="mt-3 rounded-xl border-2 border-[#c94a4a] bg-white p-3.5">
            <p className="font-storybook text-sm font-bold text-[#7c2323]">
              Delete &ldquo;{cabin.name}&rdquo; permanently?
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#8c4343]">
              This cannot be undone.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onDeleteCabin();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="stitched-red-btn cursor-pointer rounded-lg px-4 py-1.5 text-xs font-bold disabled:opacity-60"
              >
                {busy ? "Deleting..." : "Yes, Delete Cabin"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="cursor-pointer rounded-lg border border-[#a0623b] bg-white px-4 py-1.5 text-xs font-bold text-[#4e2b17]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
