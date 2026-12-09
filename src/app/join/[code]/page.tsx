"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { CritterPicker } from "@/components/cabin/CritterPicker";
import { apiClient } from "@/lib/api-client";
import { DEFAULT_CRITTER_ID, getCritter } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import { SnowmanIcon } from "@/components/icons/StorybookIcons";
import type { CabinPreview } from "@/lib/types";

export default function JoinCabinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const router = useRouter();
  const { user, loginWithGoogle } = useAuth();

  const [preview, setPreview] = useState<CabinPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nickname, setNickname] = useState("");
  const [critterId, setCritterId] = useState(DEFAULT_CRITTER_ID);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient
      .previewCabinByCode(code)
      .then((data) => {
        if (active) setPreview(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Group not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (user && !nickname) {
      setNickname(user.displayName.split(" ")[0] || "Friend");
    }
  }, [user, nickname]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await loginWithGoogle();
      return;
    }
    setJoining(true);
    setError(null);
    try {
      const res = await apiClient.joinCabinByCode(code, {
        nickname: nickname.trim() || user.displayName.split(" ")[0],
        critterId,
      });
      sfx.playRevealFanfare();
      router.push(`/cabins/${res.cabinId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join group");
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center font-storybook text-lg font-bold text-[#6b442b]">
        Knocking on cabin {code.toUpperCase()}...
      </div>
    );
  }

  if (error && !preview) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <div className="storybook-card rounded-3xl p-8">
          <div className="flex justify-center">
            <SnowmanIcon size={52} />
          </div>
          <h2 className="font-storybook mt-3 text-xl font-bold text-[#3a2418]">
            Cabin not found!
          </h2>
          <p className="mt-1 text-sm text-[#6b4b38]">{error}</p>
          <Link
            href="/"
            className="stitched-gold-btn font-storybook mt-5 inline-block rounded-xl px-5 py-2 text-sm font-bold text-[#3a2418]"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  if (!preview) return null;

  return (
    <div className="mx-auto max-w-2xl py-4">
      <div className="storybook-card space-y-6 rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <img
            src="/art/cabin-roof.jpg"
            alt="Clubhouse"
            className="mx-auto h-20 w-20 object-contain mix-blend-multiply"
          />
          <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-[#8e5430]">
            Code: {preview.code}
          </p>
          <h2 className="font-storybook mt-1 text-2xl font-bold text-[#3a2418] sm:text-3xl">
            You&apos;re Invited to {preview.name}!
          </h2>
          <p className="mt-2 text-sm font-bold text-[#6b4b38]">
            {preview.rules.budget} · {preview.rules.theme}
            {preview.rules.exchangeDate
              ? ` · ${new Date(preview.rules.exchangeDate).toLocaleDateString()}`
              : ""}{" "}
            · {preview.memberCount} friends inside
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 rounded-2xl border-2 border-dashed border-[#d9b68e] bg-[#fffaf0] p-3">
          {preview.members.map((m, i) => (
            <div
              key={`${m.nickname}-${i}`}
              className="flex items-center gap-1.5 rounded-full border border-[#c89b72] bg-white px-2.5 py-1"
            >
              <img
                src={getCritter(m.critterId).image}
                alt={m.nickname}
                className="h-6 w-6 rounded-full object-cover"
              />
              <span className="font-hand text-sm font-bold text-[#3a2418]">
                {m.nickname}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border-2 border-[#c94a4a] bg-[#fde8e8] px-4 py-2.5 text-sm font-bold text-[#7c2323]">
            {error}
          </div>
        )}

        {preview.status !== "OPEN" ? (
          <div className="rounded-2xl border-2 border-[#c94a4a] bg-[#fde8e8] p-4 text-center">
            <p className="font-storybook text-base font-bold text-[#7c2323]">
              This cabin has already spun the Name-Drawing Machine!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#7c2323]">
              Already inside? Sign in to peek at your match.
            </p>
            <button
              type="button"
              onClick={handleJoin}
              className="stitched-gold-btn font-storybook mt-3 cursor-pointer rounded-xl px-5 py-2 text-sm font-bold text-[#3a2418]"
            >
              {user ? "Enter Cabin" : "Sign In with Google"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                Your Nickname
              </label>
              <input
                type="text"
                required={Boolean(user)}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="How friends see you"
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2.5 text-sm font-bold text-[#3a2418]"
              />
            </div>

            <div>
              <label className="font-storybook mb-2 block text-sm font-bold text-[#3a2418]">
                Pick Your Winter Critter
              </label>
              <CritterPicker selectedId={critterId} onSelect={setCritterId} />
            </div>

            <button
              type="submit"
              disabled={joining}
              className="stitched-red-btn font-storybook flex w-full cursor-pointer items-center justify-center rounded-2xl py-3.5 text-base font-bold disabled:opacity-60"
            >
              {!user
                ? "Sign In & Step Inside!"
                : joining
                ? "Pinning Your Polaroid..."
                : "Step Inside the Cabin!"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
