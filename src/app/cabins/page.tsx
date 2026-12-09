"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, KeyRound, Mail, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { CritterPicker } from "@/components/cabin/CritterPicker";
import { apiClient } from "@/lib/api-client";
import { DEFAULT_CRITTER_ID, getCritter } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import {
  CabinHouseIcon,
  CrownIcon,
  GiftBoxIcon,
  SnowballIcon,
} from "@/components/icons/StorybookIcons";
import type { CabinSummary } from "@/lib/types";

function CabinsHubInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, loginWithGoogle } = useAuth();

  const [cabins, setCabins] = useState<CabinSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(searchParams.get("create") === "1");

  const [name, setName] = useState("");
  const [budget, setBudget] = useState("$20 max");
  const [theme, setTheme] = useState("Comfy & Quirky!");
  const [exchangeDate, setExchangeDate] = useState("");
  const [notes, setNotes] = useState("");
  const [nickname, setNickname] = useState("");
  const [critterId, setCritterId] = useState(DEFAULT_CRITTER_ID);
  const [creating, setCreating] = useState(false);

  const [joinCode, setJoinCode] = useState("");

  const fetchCabins = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await apiClient.listCabins();
      setCabins(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your cabins");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      fetchCabins();
      if (user && !nickname) {
        setNickname(user.displayName.split(" ")[0] || "Friend");
      }
    }
  }, [authLoading, user, fetchCabins, nickname]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const created = await apiClient.createCabin({
        name: name.trim(),
        nickname: nickname.trim() || user?.displayName.split(" ")[0] || "Host",
        critterId,
        rules: {
          budget: budget.trim() || "$20 max",
          theme: theme.trim() || "Comfy & Quirky!",
          exchangeDate: exchangeDate || null,
          notes: notes.trim(),
        },
      });
      sfx.playRevealFanfare();
      router.push(`/cabins/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open cabin");
      setCreating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="py-16 text-center font-storybook text-lg font-bold text-[#6b442b]">
        Warming up the cocoa...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="storybook-card rounded-3xl p-8">
          <img
            src="/art/cabin-roof.jpg"
            alt="Clubhouse Cabin"
            className="mx-auto h-24 w-24 object-contain mix-blend-multiply"
          />
          <h2 className="font-storybook mt-3 text-2xl font-bold text-[#3a2418]">
            Knock, Knock! Sign In First
          </h2>
          <p className="mt-2 text-sm text-[#6b4b38]">
            Sign in with Google so we can keep your Secret Santa match safe and remember your cabins &amp; wishlists.
          </p>
          <button
            type="button"
            onClick={() => {
              sfx.playWoodClick();
              loginWithGoogle();
            }}
            className="stitched-gold-btn font-storybook mt-6 cursor-pointer rounded-2xl px-7 py-3 text-base font-bold text-[#3a2418]"
          >
            Enter Clubhouse with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-storybook flex items-center gap-2 text-2xl font-bold text-[#3a2418] sm:text-3xl">
            <CabinHouseIcon size={28} />
            <span>My Cabins</span>
          </h2>
          <p className="text-sm font-semibold text-[#6b4b38]">
            Host swaps for family, friends, or coworkers—each in its own cozy cabin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!joinCode.trim()) return;
              sfx.playWoodClick();
              router.push(`/join/${encodeURIComponent(joinCode.trim().toUpperCase())}`);
            }}
            className="flex items-center gap-1.5"
          >
            <div className="relative">
              <KeyRound
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a6b48]"
              />
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="HOLLY-847"
                className="h-10 w-36 rounded-xl border-2 border-[#c89b72] bg-white pl-8 pr-2.5 text-xs font-bold uppercase text-[#3a2418] shadow-[0_4px_0_#c89b72] focus:border-[#c94a4a] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="stitched-pine-btn font-storybook inline-flex h-10 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-bold"
            >
              Knock!
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              sfx.playWoodClick();
              setShowCreate((v) => !v);
            }}
            className="stitched-red-btn font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
          >
            <Plus size={16} />
            {showCreate ? "Close" : "Start a Cabin"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-[#c94a4a] bg-[#fde8e8] px-4 py-3 text-sm font-bold text-[#7c2323]">
          {error}
        </div>
      )}

      {/* Start a Cabin Builder */}
      {showCreate && (
        <motion.form
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleCreate}
          className="storybook-card space-y-5 rounded-3xl p-5 sm:p-7"
        >
          <div className="border-b-2 border-dashed border-[#dfc3a3] pb-3">
            <h3 className="font-storybook flex items-center gap-2 text-xl font-bold text-[#3a2418]">
              <GiftBoxIcon size={20} />
              <span>Open a New Cabin</span>
            </h3>
            <p className="text-xs font-semibold text-[#7a5035]">
              You&apos;ll host the cabin—set rules &amp; exclusions while staying blind to everyone else&apos;s match!
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Cabin Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., The Holly Jolly Crew"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-bold text-[#3a2418] focus:border-[#c94a4a] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Your Polaroid Nickname *
              </label>
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="How friends see you"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-bold text-[#3a2418] focus:border-[#c94a4a] focus:outline-none"
              />
            </div>

            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Gift Budget
              </label>
              <input
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="$20 max"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-semibold text-[#3a2418]"
              />
            </div>

            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Theme
              </label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="Comfy & Quirky!"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-semibold text-[#3a2418]"
              />
            </div>

            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Gift Day (Optional)
              </label>
              <input
                type="date"
                value={exchangeDate}
                onChange={(e) => setExchangeDate(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-semibold text-[#3a2418]"
              />
            </div>

            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                House Rules (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Handmade cards earn bonus marshmallows!"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm font-semibold text-[#3a2418]"
              />
            </div>
          </div>

          <div>
            <label className="font-storybook mb-2 block text-sm font-bold text-[#3a2418]">
              Pick Your Winter Critter
            </label>
            <CritterPicker selectedId={critterId} onSelect={setCritterId} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="wood-plank font-storybook cursor-pointer rounded-xl px-5 py-2 text-sm font-bold text-[#4e2b17]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="stitched-red-btn font-storybook cursor-pointer rounded-xl px-6 py-2 text-sm font-bold disabled:opacity-60"
            >
              {creating ? "Building..." : "Open Cabin!"}
            </button>
          </div>
        </motion.form>
      )}

      {/* Cabins Grid */}
      {loading ? (
        <div className="py-12 text-center font-storybook text-base font-bold text-[#7a5035]">
          Checking your cabins...
        </div>
      ) : cabins.length === 0 ? (
        <div className="storybook-card rounded-3xl p-10 text-center">
          <img
            src="/art/steps/invite.jpg"
            alt="No cabins yet"
            className="mx-auto h-28 w-28 object-contain mix-blend-multiply"
          />
          <h3 className="font-storybook mt-3 text-xl font-bold text-[#3a2418]">
            No cabins yet!
          </h3>
          <p className="mt-1 text-sm text-[#6b4b38]">
            Start a new Secret Santa cabin above, or knock with a friend&apos;s secret code.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {cabins.map((cabin) => (
            <Link
              key={cabin.id}
              href={`/cabins/${cabin.id}`}
              onClick={() => sfx.playWoodClick()}
              className="storybook-card group relative flex flex-col justify-between rounded-3xl p-5 transition-transform hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                          cabin.status === "OPEN"
                            ? "border-[#3d6b4e] bg-[#e3f3ea] text-[#2a4d37]"
                            : cabin.status === "LOCKED"
                            ? "border-[#c94a4a] bg-[#fde8e8] text-[#9c3030]"
                            : "border-[#c78b20] bg-[#fef3ce] text-[#7a4f0a]"
                        }`}
                      >
                        {cabin.status === "OPEN"
                          ? "Open"
                          : cabin.status === "LOCKED"
                          ? "Matched"
                          : "Gift Day"}
                      </span>
                      {cabin.isLeader && (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#8e5430]">
                          <CrownIcon size={13} /> Host
                        </span>
                      )}
                    </div>
                    <h3 className="font-storybook mt-2 text-xl font-bold text-[#3a2418] group-hover:text-[#c94a4a]">
                      {cabin.name}
                    </h3>
                  </div>

                  <span className="font-mono text-xs font-extrabold text-[#7a5035]">
                    {cabin.code}
                  </span>
                </div>

                <p className="mt-2 text-xs font-bold text-[#6b4b38]">
                  {cabin.rules.budget} · {cabin.rules.theme}
                  {cabin.rules.exchangeDate
                    ? ` · ${new Date(cabin.rules.exchangeDate).toLocaleDateString()}`
                    : ""}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-[#e8d2b5] pt-3">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {cabin.memberPreview.map((m) => (
                      <img
                        key={m.uid}
                        src={getCritter(m.critterId).image}
                        alt={m.nickname}
                        title={m.nickname}
                        className="h-8 w-8 rounded-full border-2 border-[#fffdf8] object-cover shadow-sm"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-extrabold text-[#6b442b]">
                    {cabin.memberCount} friends
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {cabin.status === "LOCKED" && !cabin.hasRevealed && (
                    <span className="rounded-full bg-[#c94a4a] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      Reveal Match!
                    </span>
                  )}
                  {cabin.unreadMail > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3d6b4e] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      <Mail size={11} /> {cabin.unreadMail}
                    </span>
                  )}
                  {cabin.unreadSnowballs > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6e8c] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      <SnowballIcon size={11} /> {cabin.unreadSnowballs}
                    </span>
                  )}
                  <ArrowRight
                    size={17}
                    className="text-[#8e5430] transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CabinsHubPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-storybook text-base font-bold text-[#6b442b]">
          Opening the clubhouse...
        </div>
      }
    >
      <CabinsHubInner />
    </Suspense>
  );
}
