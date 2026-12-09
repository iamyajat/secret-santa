"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiClient } from "@/lib/api-client";
import { getCritter } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import {
  CabinHouseIcon,
  GiftBoxIcon,
  SparkleStarIcon,
  StockingIcon,
} from "@/components/icons/StorybookIcons";
import type { CabinSummary } from "@/lib/types";

export default function ClubhouseHomePage() {
  const router = useRouter();
  const { user, loginWithGoogle } = useAuth();
  const [joinCode, setJoinCode] = useState("");
  const [cabins, setCabins] = useState<CabinSummary[]>([]);

  useEffect(() => {
    if (!user) {
      setCabins([]);
      return;
    }
    apiClient
      .listCabins()
      .then((list) => setCabins(list.slice(0, 3)))
      .catch(() => {});
  }, [user]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) return;
    sfx.playWoodClick();
    router.push(`/join/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="space-y-10">
      {/* WHIMSICAL, BREATHING HERO */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-12">
        {/* Left: Illustrated Name-Drawing Machine Centerpiece */}
        <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
          <div className="relative w-full max-w-[540px]">
            <img
              src="/art/hero-machine.jpg"
              alt="The Name-Drawing Machine with winter critters"
              className="w-full rounded-2xl object-contain mix-blend-multiply"
            />
          </div>

          <h2 className="font-storybook mt-2 text-3xl font-bold leading-tight text-[#3a2418] sm:text-4xl">
            The Name-Drawing Machine!
          </h2>
          <p className="mt-1.5 max-w-lg text-base font-semibold text-[#6b4b38]">
            Gather your friends in a cozy cabin, wind up the machine, and swap secret gifts together.
          </p>
        </div>

        {/* Right: Cozy Step-Inside Card (Start/Join OR Your Real Cabins) */}
        <div className="lg:col-span-5">
          <div className="storybook-card relative rounded-3xl p-6 sm:p-7">
            <div
              className="pointer-events-none absolute -right-3 -top-8 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#8c5a37] bg-[#fdf6e7] p-1 shadow-[0_3px_0_#6b3d22]"
              aria-hidden="true"
            >
              <img
                src="/art/cabin-roof.jpg"
                alt=""
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>

            {user ? (
              <div className="space-y-5">
                <div>
                  <h3 className="font-storybook flex items-center gap-2 text-2xl font-bold text-[#3a2418]">
                    <CabinHouseIcon size={24} />
                    <span>Welcome back, {user.displayName.split(" ")[0]}!</span>
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#6b4b38]">
                    Hop into a cozy cabin or open a brand-new swap.
                  </p>
                </div>

                {cabins.length > 0 && (
                  <div className="space-y-2.5">
                    {cabins.map((c) => (
                      <Link
                        key={c.id}
                        href={`/cabins/${c.id}`}
                        onClick={() => sfx.playWoodClick()}
                        className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#dfc3a3] bg-[#fffaf0] px-4 py-3 transition-colors hover:border-[#a0623b]"
                      >
                        <div className="min-w-0">
                          <p className="font-storybook truncate text-base font-bold text-[#3a2418]">
                            {c.name}
                          </p>
                          <p className="text-xs font-bold text-[#7a5035]">
                            {c.memberCount} friends ·{" "}
                            {c.status === "OPEN"
                              ? "Open"
                              : c.status === "LOCKED"
                              ? "Matches Drawn"
                              : "Gift Day Revealed"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {c.memberPreview.slice(0, 3).map((m) => (
                              <img
                                key={m.uid}
                                src={getCritter(m.critterId).image}
                                alt={m.nickname}
                                className="h-7 w-7 rounded-full border-2 border-[#fffdf8] object-cover"
                              />
                            ))}
                          </div>
                          <ArrowRight size={16} className="text-[#8e5430]" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="flex gap-2.5">
                  <Link
                    href="/cabins?create=1"
                    onClick={() => sfx.playWoodClick()}
                    className="stitched-red-btn font-storybook inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-sm font-bold"
                  >
                    <GiftBoxIcon size={17} />
                    <span>Start a Cabin</span>
                  </Link>
                  <Link
                    href="/cabins"
                    onClick={() => sfx.playWoodClick()}
                    className="wood-plank font-storybook inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-bold text-[#3a2418]"
                  >
                    All Cabins
                  </Link>
                </div>

                <form
                  onSubmit={handleJoinSubmit}
                  className="border-t-2 border-dashed border-[#e4ccb0] pt-4"
                >
                  <label className="font-storybook block text-xs font-bold uppercase tracking-wide text-[#7a5035]">
                    Have a secret cabin code?
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="relative flex-1">
                      <KeyRound
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a6b48]"
                      />
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        placeholder="HOLLY-847"
                        className="h-11 w-full rounded-xl border-2 border-[#c89b72] bg-white pl-8 pr-3 text-sm font-bold uppercase tracking-wide text-[#3a2418] shadow-[0_4px_0_#c89b72] focus:border-[#c94a4a] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="stitched-pine-btn font-storybook inline-flex h-11 cursor-pointer items-center justify-center rounded-xl px-5 text-sm font-bold"
                    >
                      Knock!
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <h3 className="font-storybook flex items-center gap-2 text-2xl font-bold text-[#3a2418]">
                    <CabinHouseIcon size={24} />
                    <span>Step Inside!</span>
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#6b4b38]">
                    Open a cozy cabin for your gang, or knock on a friend&apos;s door with their secret code.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playWoodClick();
                    loginWithGoogle();
                  }}
                  className="stitched-red-btn font-storybook flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-bold transition-transform hover:scale-[1.01]"
                >
                  <GiftBoxIcon size={18} />
                  <span>Start a Cabin</span>
                </button>

                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#9c785c]">
                  <span className="h-px flex-1 bg-[#e2c9ab]" />
                  <span>or join a friend</span>
                  <span className="h-px flex-1 bg-[#e2c9ab]" />
                </div>

                <form onSubmit={handleJoinSubmit} className="space-y-2">
                  <label className="font-storybook block text-sm font-bold text-[#3a2418]">
                    Secret Cabin Code
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <KeyRound
                        size={15}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a6b48]"
                      />
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                        placeholder="HOLLY-847"
                        className="h-11 w-full rounded-xl border-2 border-[#c89b72] bg-white pl-9 pr-3 text-sm font-bold uppercase tracking-wide text-[#3a2418] shadow-[0_4px_0_#c89b72] focus:border-[#c94a4a] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="stitched-pine-btn font-storybook inline-flex h-11 cursor-pointer items-center justify-center rounded-xl px-5 text-sm font-bold"
                    >
                      Knock!
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* COZY STEPS TO SWAP — WHIMSICAL WOODEN 4-VIGNETTE STRIP */}
      <section className="relative rounded-3xl border-[3px] border-[#6b3d22] bg-gradient-to-b from-[#f6e3c2] to-[#edd2a7] p-5 pt-8 shadow-[0_6px_0_#59331c,0_12px_24px_rgba(58,36,24,0.14)] sm:p-6 sm:pt-9">
        <div className="wood-sign absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl px-5 py-1.5 text-center">
          <h3 className="font-storybook flex items-center gap-2 text-sm font-bold tracking-wide text-[#fff8eb] sm:text-base">
            <SparkleStarIcon size={15} />
            <span>COZY STEPS TO SWAP</span>
            <SparkleStarIcon size={15} />
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center rounded-2xl border-2 border-[#c9a176] bg-[#fdf6e7] p-4 text-center">
            <img
              src="/art/steps/invite.jpg"
              alt="Invite the gang"
              className="h-28 w-28 rounded-xl object-contain mix-blend-multiply"
            />
            <p className="font-storybook mt-2 text-base font-bold text-[#3a2418]">
              1. Invite the Gang!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6b4b38]">
              Share a link or festive code. Everyone pins their critter Polaroid to the corkboard.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border-2 border-[#c9a176] bg-[#fdf6e7] p-4 text-center">
            <img
              src="/art/steps/draw.jpg"
              alt="The magical draw"
              className="h-28 w-28 rounded-xl object-contain mix-blend-multiply"
            />
            <p className="font-storybook mt-2 text-base font-bold text-[#3a2418]">
              2. The Magical Draw!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6b4b38]">
              Set exclusions and crank the machine. Even the host stays blind to everyone&apos;s match!
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl border-2 border-[#c9a176] bg-[#fdf6e7] p-4 text-center">
            <div className="relative">
              <img
                src="/art/steps/gossip.jpg"
                alt="Wish and gossip anonymously"
                className="h-28 w-28 rounded-xl object-contain mix-blend-multiply"
              />
              <span className="font-hand absolute -left-2 top-0 inline-flex items-center gap-1 rounded-full border border-[#6b442b] bg-white px-2 py-0.5 text-[11px] font-bold text-[#3a2418] shadow-sm">
                Cute socks! <StockingIcon size={12} />
              </span>
            </div>
            <p className="font-storybook mt-2 text-base font-bold text-[#3a2418]">
              3. Wish &amp; Gossip!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6b4b38]">
              Fill out the Wishlist Machine, send sneaky Santa mail, and toss a snowball or two.
            </p>
          </div>

          <div className="group flex flex-col items-center rounded-2xl border-2 border-[#c9a176] bg-[#fdf6e7] p-4 text-center">
            <div className="relative flex h-28 w-28 items-end justify-center overflow-hidden pt-2">
              <div className="flex items-end -space-x-2.5 transition-transform duration-300 group-hover:-translate-y-1.5">
                <img
                  src="/art/critters/bear.jpg"
                  alt="Bear"
                  className="h-10 w-10 rounded-full border-2 border-[#4e2b17] object-cover"
                />
                <img
                  src="/art/critters/kitty.jpg"
                  alt="Kitty"
                  className="z-10 h-12 w-12 -translate-y-1 rounded-full border-2 border-[#4e2b17] object-cover"
                />
                <img
                  src="/art/critters/hamster.jpg"
                  alt="Hamster"
                  className="h-10 w-10 rounded-full border-2 border-[#4e2b17] object-cover"
                />
              </div>
              <div className="absolute bottom-0 h-12 w-22 rounded-b-lg border-2 border-[#592020] bg-gradient-to-b from-[#d85c5c] to-[#be4242]">
                <div className="mx-auto h-full w-3.5 bg-[#f9dc8c]" />
                <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-[#f9dc8c]" />
              </div>
            </div>
            <p className="font-storybook mt-2 text-base font-bold text-[#3a2418]">
              4. Gift Day Party!
            </p>
            <p className="mt-1 text-xs font-semibold text-[#6b4b38]">
              Track wrapped gifts and unveil every Secret Santa together in the Gift Day Hall!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
