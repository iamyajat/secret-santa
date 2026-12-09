"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import { HallOfSantas } from "@/components/cabin/HallOfSantas";
import { apiClient } from "@/lib/api-client";
import { GiftBoxIcon, TrophyIcon } from "@/components/icons/StorybookIcons";
import type { CabinBundle } from "@/lib/types";

export default function HallPage() {
  const { user, loading: authLoading, loginWithGoogle } = useAuth();
  const [revealedBundles, setRevealedBundles] = useState<CabinBundle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    apiClient
      .listCabins()
      .then(async (list) => {
        const revealed = list.filter((c) => c.status === "REVEALED");
        const details = await Promise.all(
          revealed.map((c) => apiClient.getCabin(c.id))
        );
        if (active) setRevealedBundles(details);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  if (authLoading || loading) {
    return (
      <div className="py-16 text-center font-storybook text-lg font-bold text-[#6b442b]">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="storybook-card rounded-3xl p-8">
          <div className="flex justify-center">
            <TrophyIcon size={44} />
          </div>
          <h2 className="font-storybook mt-3 text-2xl font-bold text-[#3a2418]">
            Gift Day Hall
          </h2>
          <p className="mt-2 text-sm text-[#6b4b38]">
            Sign in to relive past Gift Day reveals—see who was everyone&apos;s Secret Santa and who won the Snowball Magnet award!
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="stitched-gold-btn font-storybook mt-5 cursor-pointer rounded-2xl px-6 py-2.5 text-sm font-bold text-[#3a2418]"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="font-storybook flex items-center justify-center gap-2 text-3xl font-bold text-[#3a2418]">
          <TrophyIcon size={28} />
          <span>Gift Day Hall</span>
        </h2>
        <p className="mt-1 text-sm font-semibold text-[#6b4b38]">
          Your keepsake gallery of finished cabins—once a host opens Gift Day, the full Secret Santa chain appears here!
        </p>
      </div>

      {revealedBundles.length === 0 ? (
        <div className="storybook-card mx-auto max-w-lg rounded-3xl p-10 text-center">
          <div className="flex justify-center">
            <GiftBoxIcon size={46} />
          </div>
          <h3 className="font-storybook mt-3 text-xl font-bold text-[#3a2418]">
            No Gift Days unwrapped yet!
          </h3>
          <p className="mt-1 text-sm text-[#6b4b38]">
            Your active swaps are still top-secret. When Gift Day arrives, the cabin host can click &ldquo;Unwrap Gift Day!&rdquo; in the Host Workshop.
          </p>
          <Link
            href="/cabins"
            className="stitched-gold-btn font-storybook mt-5 inline-block rounded-xl px-5 py-2.5 text-sm font-bold text-[#3a2418]"
          >
            My Cabins
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {revealedBundles.map((b) => (
            <div key={b.cabin.id} className="storybook-card rounded-3xl p-5 sm:p-7">
              <HallOfSantas cabin={b.cabin} snowballCounts={b.snowballCounts} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
