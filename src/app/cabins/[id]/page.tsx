"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Copy,
  Check,
  Eye,
  EyeOff,
  RotateCw,
  Share2,
  ExternalLink,
  ArrowLeft,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { PolaroidCard } from "@/components/cabin/PolaroidCard";
import { RevealMachineModal } from "@/components/cabin/RevealMachineModal";
import { WishlistMachine } from "@/components/cabin/WishlistMachine";
import { AnonymousMail } from "@/components/cabin/AnonymousMail";
import { CorkboardNotes } from "@/components/cabin/CorkboardNotes";
import { LeaderWorkshop } from "@/components/cabin/LeaderWorkshop";
import { HallOfSantas } from "@/components/cabin/HallOfSantas";
import { CritterPicker } from "@/components/cabin/CritterPicker";
import { apiClient } from "@/lib/api-client";
import { getCritter, GIFT_STATUS_META, type GiftStatusKey } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import {
  CabinHouseIcon,
  CalendarStampIcon,
  CoinPouchIcon,
  GiftStatusIcon,
  LollipopIcon,
  PrivacyShieldIcon,
  ScarfIcon,
  ScrollRulesIcon,
  SnowballIcon,
  StockingIcon,
} from "@/components/icons/StorybookIcons";
import type {
  AnonymousMailBundle,
  CabinBundle,
  MyMatchPayload,
} from "@/lib/types";

type TabKey = "MATCH" | "WISHLIST" | "MAIL" | "NOTES" | "LEADER" | "HALL";

const POLAROID_TILTS = [-2.2, 1.8, -1.4, 2.1, -1.9, 1.5, -1.7, 2.0];

export default function GroupWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, loading: authLoading, isDemoMode, loginWithGoogle } = useAuth();

  const [bundle, setBundle] = useState<CabinBundle | null>(null);
  const [match, setMatch] = useState<MyMatchPayload | null>(null);
  const [mail, setMail] = useState<AnonymousMailBundle>({
    toGiftee: [],
    fromSanta: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("WISHLIST");
  const [revealModalOpen, setRevealModalOpen] = useState(false);
  const [hideMatchShield, setHideMatchShield] = useState(false);
  const [giftNoteDraft, setGiftNoteDraft] = useState("");
  const [copiedType, setCopiedType] = useState<"LINK" | "ANNOUNCE" | null>(null);

  const [splattedUid, setSplattedUid] = useState<string | null>(null);
  const [snowballToast, setSnowballToast] = useState<string | null>(null);

  const [editSelfOpen, setEditSelfOpen] = useState(false);
  const [selfNickname, setSelfNickname] = useState("");
  const [selfCritter, setSelfCritter] = useState("barnaby-bear");

  const loadAll = useCallback(
    async (silent = false) => {
      if (!user) {
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);
      setError(null);
      try {
        const data = await apiClient.getCabin(id);
        setBundle(data);

        const me = data.cabin.members.find((m) => m.uid === user.uid);
        if (me) {
          setSelfNickname(me.nickname);
          setSelfCritter(me.critterId);
        }

        if (data.cabin.status !== "OPEN") {
          const [m, msgs] = await Promise.all([
            apiClient.getMyMatch(id),
            apiClient.getMessages(id),
          ]);
          setMatch(m);
          setMail(msgs);
          if (m) setGiftNoteDraft(m.giftNote || "");
        } else {
          setMatch(null);
          setMail({ toGiftee: [], fromSanta: [] });
        }

        if (!silent) {
          if (data.cabin.status === "REVEALED") setActiveTab("HALL");
          else if (data.cabin.status === "LOCKED") setActiveTab("MATCH");
          else setActiveTab("WISHLIST");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load group");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id, user]
  );

  useEffect(() => {
    if (!authLoading) {
      loadAll(false);
    }
  }, [authLoading, loadAll]);

  const handleCopyInvite = async (mode: "LINK" | "ANNOUNCE") => {
    if (!bundle) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${origin}/join/${bundle.cabin.code}`;
    const text =
      mode === "LINK"
        ? link
        : bundle.cabin.status === "OPEN"
        ? `Join "${bundle.cabin.name}" on The Secret Santa Clubhouse!\nBudget: ${bundle.cabin.rules.budget} | Theme: ${bundle.cabin.rules.theme}\nCode: ${bundle.cabin.code}\n${link}`
        : `Matches are drawn for "${bundle.cabin.name}"! Open the group to reveal your Secret Santa match:\n${origin}/cabins/${bundle.cabin.id}`;

    await navigator.clipboard.writeText(text);
    sfx.playBellTing(3);
    setCopiedType(mode);
    setTimeout(() => setCopiedType(null), 2200);
  };

  const handleThrowSnowball = async (targetUid?: string) => {
    if (!bundle || !user) return;
    const others = bundle.cabin.members.filter((m) => m.uid !== user.uid);
    if (others.length === 0) return;

    const target = targetUid
      ? others.find((m) => m.uid === targetUid) ?? others[0]
      : others[Math.floor(Math.random() * others.length)];

    sfx.playSnowballPoof();
    setSplattedUid(target.uid);
    setSnowballToast(`Snowball hit ${target.nickname}!`);

    setTimeout(() => {
      setSplattedUid((cur) => (cur === target.uid ? null : cur));
    }, 1250);
    setTimeout(() => setSnowballToast(null), 2500);

    try {
      await apiClient.throwSnowball(id, target.uid);
      await loadAll(true);
    } catch {
      // keep animation smooth
    }
  };

  if (authLoading || loading) {
    return (
      <div className="py-16 text-center font-storybook text-lg font-bold text-[#6b442b]">
        Unlatching the cabin door...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <div className="storybook-card rounded-3xl p-8">
          <h2 className="font-storybook text-xl font-bold text-[#3a2418]">
            Sign in to open this group
          </h2>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="stitched-gold-btn font-storybook mt-5 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold text-[#3a2418]"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div className="mx-auto max-w-md py-12 text-center">
        <div className="storybook-card rounded-3xl p-8">
          <div className="flex justify-center">
            <ScarfIcon size={40} />
          </div>
          <h2 className="font-storybook mt-2 text-xl font-bold text-[#3a2418]">
            {error || "Group not found"}
          </h2>
          <Link
            href="/cabins"
            className="stitched-gold-btn font-storybook mt-5 inline-block rounded-xl px-5 py-2 text-sm font-bold text-[#3a2418]"
          >
            My Groups
          </Link>
        </div>
      </div>
    );
  }

  const { cabin, snowballCounts, recentSnowballsAtMe } = bundle;
  const me = cabin.members.find((m) => m.uid === user.uid);
  const gifteeCritter = match ? getCritter(match.giftee.critterId) : null;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/cabins"
          onClick={() => sfx.playWoodClick()}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#6b442b] hover:text-[#c94a4a]"
        >
          <ArrowLeft size={14} /> My Cabins
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyInvite("LINK")}
            className="wood-plank font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#3a2418]"
          >
            {copiedType === "LINK" ? <Check size={13} /> : <Copy size={13} />}
            {copiedType === "LINK" ? "Copied" : cabin.code}
          </button>
          <button
            type="button"
            onClick={() => handleCopyInvite("ANNOUNCE")}
            className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#3a2418]"
          >
            {copiedType === "ANNOUNCE" ? <Check size={13} /> : <Share2 size={13} />}
            {copiedType === "ANNOUNCE" ? "Copied" : "Share Invite"}
          </button>
          {!cabin.isLeader && cabin.status === "OPEN" && (
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(`Leave "${cabin.name}"?`)) return;
                await apiClient.leaveCabin(id);
                sfx.playWoodClick();
                router.push("/cabins");
              }}
              className="cursor-pointer rounded-xl border-2 border-[#d4a0a0] bg-white px-3 py-1.5 text-xs font-bold text-[#9c3030] hover:bg-[#fde8e8]"
            >
              Leave Cabin
            </button>
          )}
        </div>
      </div>

      {/* Incoming Snowball Banner */}
      {recentSnowballsAtMe.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#4f7b96] bg-[#eef7fc] px-4 py-2.5 text-sm font-bold text-[#2b5b78]">
          <span className="inline-flex items-center gap-2">
            <SnowballIcon size={18} />
            <span>
              <strong>{recentSnowballsAtMe[0].fromNickname}</strong>
              {recentSnowballsAtMe.length > 1
                ? ` (+${recentSnowballsAtMe.length - 1} more)`
                : ""}{" "}
              threw a snowball at you!
            </span>
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                await apiClient.markSnowballsSeen(id);
                await handleThrowSnowball(recentSnowballsAtMe[0].fromUid);
              }}
              className="cursor-pointer rounded-xl bg-[#3b6e8c] px-3 py-1 text-xs font-extrabold text-white hover:bg-[#2c5670]"
            >
              Throw Back
            </button>
            <button
              type="button"
              onClick={async () => {
                await apiClient.markSnowballsSeen(id);
                await loadAll(true);
              }}
              className="cursor-pointer rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-[#3b6e8c]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Snowball Toast */}
      <AnimatePresence>
        {snowballToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-2xl border-2 border-[#3b6e8c] bg-white px-4 py-2.5 text-sm font-extrabold text-[#2b5b78] shadow-xl"
          >
            <SnowballIcon size={16} />
            <span>{snowballToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORKBOARD */}
      <section className="relative pt-5">
        <div className="pointer-events-none absolute -top-3 left-4 z-20 h-18 w-18 sm:h-22 sm:w-22">
          <img
            src="/art/cabin-roof.jpg"
            alt=""
            className="h-full w-full object-contain drop-shadow-md mix-blend-multiply"
          />
        </div>

        <div className="rounded-3xl border-[4px] border-[#6b3d22] bg-[#9b5d33] p-2.5 shadow-[0_8px_0_#522d17,0_16px_30px_rgba(58,36,24,0.18)]">
          <div className="bg-corkboard relative rounded-2xl border-2 border-[#6b3d22] p-4 pt-6 sm:p-6">
            {/* Group Header */}
            <div className="mb-5 flex flex-col items-center text-center">
              <div className="rounded-2xl border-2 border-[#59331c] bg-[#fffdf8] px-6 py-2 shadow-[0_3px_0_#7b4e31]">
                <h2 className="font-storybook flex items-center gap-2 text-xl font-bold text-[#3a2418] sm:text-2xl">
                  <CabinHouseIcon size={22} />
                  <span>{cabin.name}</span>
                </h2>
              </div>
              <p className="mt-2 rounded-full bg-[#4e2b17]/75 px-3.5 py-0.5 text-xs font-bold text-[#fff8eb]">
                {cabin.status === "OPEN" && `${cabin.members.length} friends inside · Open to join`}
                {cabin.status === "LOCKED" &&
                  `Matches Drawn · ${cabin.progress.revealedCount}/${cabin.progress.totalMembers} revealed · ${cabin.progress.wrappedOrDoneCount} wrapped`}
                {cabin.status === "REVEALED" && "Gift Day Party Unlocked!"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Member Polaroids */}
              <div className="lg:col-span-8">
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
                  {cabin.members.map((member, idx) => (
                    <PolaroidCard
                      key={member.uid}
                      nickname={member.nickname}
                      critterId={member.critterId}
                      tiltDeg={POLAROID_TILTS[idx % POLAROID_TILTS.length]}
                      isLeader={member.uid === cabin.leaderUid}
                      isSelf={member.uid === user.uid}
                      hasWishlist={member.hasWishlist}
                      snowballHits={snowballCounts[member.uid] ?? 0}
                      isSplatted={splattedUid === member.uid}
                      onThrowSnowball={
                        member.uid !== user.uid
                          ? () => handleThrowSnowball(member.uid)
                          : undefined
                      }
                      onClick={
                        member.uid === user.uid
                          ? () => {
                              sfx.playWoodClick();
                              setEditSelfOpen(true);
                            }
                          : undefined
                      }
                      badgeText={member.uid === user.uid ? "Edit avatar" : undefined}
                    />
                  ))}
                </div>
              </div>

              {/* Right Column: Rules & Actions */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-4">
                <div className="relative rotate-1 rounded-2xl border-2 border-[#b99265] bg-[#fff9e8] p-4 shadow-md">
                  <div className="masking-tape absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-2" />
                  <h3 className="font-storybook flex items-center justify-center gap-1.5 text-base font-bold text-[#3a2418]">
                    <ScrollRulesIcon size={17} /> Cabin Rules
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-sm font-bold text-[#5a3b26]">
                    <li className="flex items-center gap-1.5">
                      <CoinPouchIcon size={15} /> Budget: {cabin.rules.budget}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <StockingIcon size={15} /> Theme: {cabin.rules.theme}
                    </li>
                    {cabin.rules.exchangeDate && (
                      <li className="flex items-center gap-1.5">
                        <CalendarStampIcon size={15} />
                        <span>
                          Gift Day:{" "}
                          {new Date(cabin.rules.exchangeDate).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </li>
                    )}
                  </ul>
                  {cabin.rules.notes && (
                    <p className="mt-2.5 border-t border-dashed border-[#dcc099] pt-2 text-xs font-semibold text-[#7a5035]">
                      {cabin.rules.notes}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5">
                  {cabin.status === "OPEN" && cabin.isLeader && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playWoodClick();
                        setActiveTab("LEADER");
                      }}
                      className="stitched-red-btn font-storybook flex w-full cursor-pointer items-center justify-center rounded-2xl px-4 py-3 text-sm font-bold"
                    >
                      Spin for Matches!
                    </button>
                  )}

                  {cabin.status === "LOCKED" && match && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playWoodClick();
                        setRevealModalOpen(true);
                      }}
                      className="stitched-red-btn font-storybook flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-base font-bold"
                    >
                      <RotateCw size={17} />
                      {match.revealedAt ? "Replay Magic" : "Wind Up & Reveal!"}
                    </button>
                  )}

                  {cabin.status === "REVEALED" && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playRevealFanfare();
                        setActiveTab("HALL");
                      }}
                      className="stitched-gold-btn font-storybook flex w-full cursor-pointer items-center justify-center rounded-2xl px-4 py-3 text-sm font-bold text-[#3a2418]"
                    >
                      Gift Day Hall
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {cabin.members.length > 1 && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleThrowSnowball()}
                        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#4f7b96] bg-[#eef7fc] px-3 py-2 text-xs font-extrabold text-[#2b5b78] shadow-[0_3px_0_#4f7b96]"
                      >
                        <SnowballIcon size={14} />
                        Snowball
                      </motion.button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        sfx.playWoodClick();
                        setEditSelfOpen(true);
                      }}
                      className={`wood-plank font-storybook cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-[#4e2b17] ${
                        cabin.members.length <= 1 ? "col-span-2" : ""
                      }`}
                    >
                      Edit Critter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN TAB BAR */}
      <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-[#d4b08e] pb-3">
        {cabin.status === "REVEALED" && (
          <TabButton
            active={activeTab === "HALL"}
            onClick={() => setActiveTab("HALL")}
            label="Gift Day Hall"
          />
        )}
        {cabin.status !== "OPEN" && (
          <TabButton
            active={activeTab === "MATCH"}
            onClick={() => setActiveTab("MATCH")}
            label="My Match"
            highlight={!match?.revealedAt}
          />
        )}
        <TabButton
          active={activeTab === "WISHLIST"}
          onClick={() => setActiveTab("WISHLIST")}
          label="Wishlist Machine"
        />
        <TabButton
          active={activeTab === "MAIL"}
          onClick={() => setActiveTab("MAIL")}
          label="Secret Santa Mail"
          badge={bundle.unreadMailCount}
        />
        <TabButton
          active={activeTab === "NOTES"}
          onClick={() => setActiveTab("NOTES")}
          label={`Corkboard Notes (${bundle.notes.length})`}
        />
        {cabin.isLeader && (
          <TabButton
            active={activeTab === "LEADER"}
            onClick={() => setActiveTab("LEADER")}
            label="Host Workshop"
          />
        )}
      </div>

      {/* TAB CONTENT */}
      <div className="storybook-card rounded-3xl p-5 sm:p-7">
        {activeTab === "HALL" && cabin.status === "REVEALED" && (
          <HallOfSantas cabin={cabin} snowballCounts={snowballCounts} />
        )}

        {activeTab === "MATCH" && match && gifteeCritter && (
          <div className="space-y-6">
            {/* Incoming Anonymous Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#3d6b4e] bg-[#edf8f1] px-4 py-3">
              <div className="flex items-center gap-3">
                <GiftStatusIcon status={match.mySantaProgress.giftStatus} size={28} />
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2a4d37]">
                    From your Secret Santa
                  </p>
                  <p className="font-storybook text-base font-bold text-[#1e3c28]">
                    {match.mySantaProgress.hint}
                  </p>
                  {match.mySantaProgress.giftNote && (
                    <p className="font-hand text-sm text-[#3d6b4e]">
                      &ldquo;{match.mySantaProgress.giftNote}&rdquo;
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("MAIL")}
                className="stitched-pine-btn font-storybook cursor-pointer rounded-xl px-4 py-2 text-xs font-bold"
              >
                Open Mail
              </button>
            </div>

            {!match.revealedAt ? (
              <div className="rounded-2xl border-2 border-dashed border-[#c94a4a] bg-[#fff5f0] p-8 text-center">
                <img
                  src="/art/hero-machine.jpg"
                  alt="Name-Drawing Machine"
                  className="mx-auto max-w-xs rounded-2xl mix-blend-multiply"
                />
                <h3 className="font-storybook mt-3 text-2xl font-bold text-[#3a2418]">
                  Your match is ready
                </h3>
                <p className="mt-1 text-sm text-[#6b4b38]">
                  Make sure nobody is looking over your shoulder, then crank the machine to see who you drew.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playWoodClick();
                    setRevealModalOpen(true);
                  }}
                  className="stitched-red-btn font-storybook mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl px-7 py-3 text-base font-bold"
                >
                  <RotateCw size={17} />
                  Reveal Match
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-storybook text-xl font-bold text-[#3a2418]">
                    Your Match
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playWoodClick();
                        setHideMatchShield((v) => !v);
                      }}
                      className="wood-plank font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#4e2b17]"
                    >
                      {hideMatchShield ? <Eye size={14} /> : <EyeOff size={14} />}
                      {hideMatchShield ? "Show Match" : "Hide Match"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealModalOpen(true)}
                      className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#3a2418]"
                    >
                      <RotateCw size={14} />
                      Replay
                    </button>
                  </div>
                </div>

                {hideMatchShield ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#a0623b] bg-[#fdf1d0] p-10 text-center">
                    <div className="flex justify-center">
                      <PrivacyShieldIcon size={52} />
                    </div>
                    <p className="font-storybook mt-2 text-lg font-bold text-[#4e2b17]">
                      Match hidden
                    </p>
                    <button
                      type="button"
                      onClick={() => setHideMatchShield(false)}
                      className="stitched-gold-btn font-storybook mt-3 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-[#3a2418]"
                    >
                      Show Match
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="flex flex-col items-center md:col-span-4">
                      <div className="w-48">
                        <PolaroidCard
                          nickname={match.giftee.nickname}
                          critterId={match.giftee.critterId}
                          tiltDeg={-1.8}
                          badgeText="Your Giftee"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("MAIL")}
                        className="stitched-red-btn font-storybook mt-4 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        Message Anonymously
                      </button>
                    </div>

                    <div className="space-y-5 md:col-span-8">
                      {/* Gift Status Tracker */}
                      <div className="rounded-2xl border-2 border-[#dfc3a3] bg-[#fffaf0] p-4">
                        <p className="font-storybook text-sm font-bold text-[#3a2418]">
                          Gift Progress
                        </p>
                        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {(Object.keys(GIFT_STATUS_META) as GiftStatusKey[]).map(
                            (st) => {
                              const meta = GIFT_STATUS_META[st];
                              const active = match.giftStatus === st;
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={async () => {
                                    sfx.playBellTing(3);
                                    await apiClient.updateGiftStatus(
                                      id,
                                      st,
                                      giftNoteDraft
                                    );
                                    await loadAll(true);
                                  }}
                                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 px-2.5 py-2 text-center text-xs font-extrabold transition-all ${
                                    active
                                      ? "border-[#4e2b17] bg-[#f9dc8c] text-[#3a2418] shadow-[0_3px_0_#59331c]"
                                      : "border-[#dec5a8] bg-white text-[#7a5035] hover:border-[#a0623b]"
                                  }`}
                                >
                                  <GiftStatusIcon status={st} size={22} />
                                  <span>{meta.shortLabel}</span>
                                </button>
                              );
                            }
                          )}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={giftNoteDraft}
                            onChange={(e) => setGiftNoteDraft(e.target.value)}
                            placeholder="Optional anonymous hint (e.g., Wrapped in red paper)"
                            className="flex-1 rounded-xl border-2 border-[#dfc3a3] bg-white px-3 py-1.5 text-xs font-semibold text-[#3a2418]"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await apiClient.updateGiftStatus(
                                id,
                                match.giftStatus,
                                giftNoteDraft
                              );
                              sfx.playWoodClick();
                              await loadAll(true);
                            }}
                            className="wood-plank font-storybook cursor-pointer rounded-xl px-4 py-1.5 text-xs font-bold text-[#4e2b17]"
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      {/* Giftee's Wishlist */}
                      <div className="space-y-3 rounded-2xl border-2 border-[#dfc3a3] bg-white p-4">
                        <h4 className="font-storybook flex items-center gap-1.5 text-base font-bold text-[#3a2418]">
                          <LollipopIcon size={18} /> {match.giftee.nickname}&apos;s Wishlist Machine
                        </h4>

                        {match.giftee.wishlist?.items &&
                        match.giftee.wishlist.items.length > 0 ? (
                          <div className="space-y-2">
                            {match.giftee.wishlist.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e7d0b3] bg-[#fffaf0] px-3 py-2 text-sm"
                              >
                                <span className="font-bold text-[#3a2418]">
                                  {item.title}
                                </span>
                                <div className="flex items-center gap-2">
                                  {item.priceHint && (
                                    <span className="text-xs font-bold text-[#2a4d37]">
                                      {item.priceHint}
                                    </span>
                                  )}
                                  {item.url && (
                                    <a
                                      href={item.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#c94a4a] underline"
                                    >
                                      Link <ExternalLink size={12} />
                                    </a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-[#7a5035]">
                            No gift items listed yet.
                          </p>
                        )}

                        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                          {match.giftee.wishlist?.likes && (
                            <div className="rounded-xl bg-[#edf8f1] p-2.5">
                              <span className="font-extrabold text-[#2a4d37]">Loves</span>
                              <p className="mt-0.5 font-semibold text-[#3a2418]">
                                {match.giftee.wishlist.likes}
                              </p>
                            </div>
                          )}
                          {match.giftee.wishlist?.dislikes && (
                            <div className="rounded-xl bg-[#fdeeee] p-2.5">
                              <span className="font-extrabold text-[#9c3030]">Avoid</span>
                              <p className="mt-0.5 font-semibold text-[#3a2418]">
                                {match.giftee.wishlist.dislikes}
                              </p>
                            </div>
                          )}
                          {match.giftee.wishlist?.sizes && (
                            <div className="rounded-xl bg-[#fef6df] p-2.5">
                              <span className="font-extrabold text-[#7a4f0a]">Sizes</span>
                              <p className="mt-0.5 font-semibold text-[#3a2418]">
                                {match.giftee.wishlist.sizes}
                              </p>
                            </div>
                          )}
                        </div>

                        {match.giftee.wishlist?.prompts &&
                          match.giftee.wishlist.prompts.some((p) => p.answer) && (
                            <div className="space-y-1.5 border-t border-dashed border-[#e7d0b3] pt-2.5">
                              {match.giftee.wishlist.prompts
                                .filter((p) => p.answer)
                                .map((p) => (
                                  <p key={p.question} className="text-xs text-[#5a3b26]">
                                    <strong className="text-[#3a2418]">{p.question}</strong>{" "}
                                    {p.answer}
                                  </p>
                                ))}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "WISHLIST" && (
          <WishlistMachine
            initialWishlist={me?.wishlist}
            onSave={async (wishlist) => {
              await apiClient.saveWishlist(id, wishlist);
              await loadAll(true);
            }}
          />
        )}

        {activeTab === "MAIL" && (
          <AnonymousMail
            mail={mail}
            gifteeNickname={match?.giftee.nickname ?? "Your Giftee"}
            isLocked={cabin.status !== "OPEN"}
            onSend={async (channel, body) => {
              await apiClient.sendMessage(id, channel, body);
              const updated = await apiClient.getMessages(id);
              setMail(updated);
            }}
          />
        )}

        {activeTab === "NOTES" && (
          <CorkboardNotes
            notes={bundle.notes}
            currentUid={user.uid}
            isLeader={cabin.isLeader}
            onAddNote={async (body, color) => {
              await apiClient.addNote(id, body, color);
              await loadAll(true);
            }}
            onDeleteNote={async (noteId) => {
              await apiClient.deleteNote(id, noteId);
              await loadAll(true);
            }}
          />
        )}

        {activeTab === "LEADER" && cabin.isLeader && (
          <LeaderWorkshop
            bundle={bundle}
            isDemoMode={isDemoMode}
            onSaveRules={async (payload) => {
              await apiClient.updateCabin(id, payload);
              await loadAll(true);
            }}
            onUpdateExclusions={async (exclusions) => {
              await apiClient.updateCabin(id, { exclusions });
              await loadAll(true);
            }}
            onRemoveMember={async (uid) => {
              await apiClient.updateCabin(id, { removeMemberUid: uid });
              await loadAll(true);
            }}
            onLockAndSpin={async () => {
              await apiClient.lockCabin(id);
              sfx.playRevealFanfare();
              confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
              await loadAll(true);
              setActiveTab("MATCH");
              setRevealModalOpen(true);
            }}
            onUnlock={async (forceReset) => {
              await apiClient.unlockCabin(id, forceReset);
              sfx.playWoodClick();
              await loadAll(true);
            }}
            onRevealAll={async () => {
              await apiClient.revealAll(id);
              sfx.playRevealFanfare();
              confetti({ particleCount: 120, spread: 95, origin: { y: 0.5 } });
              await loadAll(true);
              setActiveTab("HALL");
            }}
            onDeleteCabin={async () => {
              await apiClient.deleteCabin(id);
              sfx.playWoodClick();
              router.push("/cabins");
            }}
            onAddDemoFriend={
              isDemoMode
                ? async (nickname, critterId) => {
                    await apiClient.updateCabin(id, {
                      addDemoFriend: { nickname, critterId },
                    });
                    await loadAll(true);
                  }
                : undefined
            }
          />
        )}
      </div>

      {/* Reveal Modal */}
      {match && (
        <RevealMachineModal
          open={revealModalOpen}
          onClose={() => setRevealModalOpen(false)}
          match={match}
          cabinName={cabin.name}
          onCompleteReveal={async () => {
            await apiClient.markRevealed(id);
            await loadAll(true);
          }}
          onGoToMail={() => setActiveTab("MAIL")}
        />
      )}

      {/* Edit Avatar Modal */}
      {editSelfOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a170d]/60 p-4 backdrop-blur-sm">
          <div className="bg-parchment relative max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border-[3px] border-[#4e2b17] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setEditSelfOpen(false)}
              className="wood-plank absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#4e2b17]"
            >
              <X size={16} />
            </button>
            <h3 className="font-storybook text-xl font-bold text-[#3a2418]">
              Customize Your Critter
            </h3>
            <div>
              <label className="text-xs font-extrabold text-[#6b442b]">
                Nickname
              </label>
              <input
                type="text"
                value={selfNickname}
                onChange={(e) => setSelfNickname(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-bold text-[#3a2418]"
              />
            </div>
            <CritterPicker selectedId={selfCritter} onSelect={setSelfCritter} />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditSelfOpen(false)}
                className="wood-plank font-storybook cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-[#4e2b17]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiClient.updateCabin(id, {
                    updateSelf: { nickname: selfNickname, critterId: selfCritter },
                  });
                  sfx.playBellTing(3);
                  setEditSelfOpen(false);
                  await loadAll(true);
                }}
                className="stitched-pine-btn font-storybook cursor-pointer rounded-xl px-5 py-2 text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  badge,
  highlight,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  badge?: number;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        sfx.playWoodClick();
        onClick();
      }}
      className={`font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
        active
          ? "border-[#59331c] bg-[#f9dc8c] text-[#3a2418] shadow-[0_3px_0_#59331c]"
          : "border-[#d8b893] bg-[#fffaf0] text-[#6b4b38] hover:border-[#a0623b]"
      } ${highlight && !active ? "ring-2 ring-[#c94a4a] ring-offset-1" : ""}`}
    >
      <span>{label}</span>
      {badge && badge > 0 ? (
        <span className="rounded-full bg-[#c94a4a] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
