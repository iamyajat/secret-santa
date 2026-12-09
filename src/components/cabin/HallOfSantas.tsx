"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { getCritter, GIFT_STATUS_META } from "@/lib/critters";
import { GiftStatusIcon, PartyBurstIcon } from "@/components/icons/StorybookIcons";
import type { CabinDetail } from "@/lib/types";

interface HallOfSantasProps {
  cabin: CabinDetail;
  snowballCounts?: Record<string, number>;
}

export function HallOfSantas({ cabin, snowballCounts = {} }: HallOfSantasProps) {
  const chain = cabin.revealedChain ?? [];
  const findMember = (uid: string) => cabin.members.find((m) => m.uid === uid);

  const topSnowballedEntry = Object.entries(snowballCounts).sort(
    (a, b) => b[1] - a[1]
  )[0];
  const topSnowballedMember = topSnowballedEntry
    ? findMember(topSnowballedEntry[0])
    : null;

  return (
    <div className="space-y-6">
      <div className="wood-sign rounded-2xl p-5 text-center text-[#fff8eb]">
        <h3 className="font-storybook flex items-center justify-center gap-2 text-2xl font-bold sm:text-3xl">
          <PartyBurstIcon size={24} />
          <span>{cabin.name}</span>
        </h3>
        <p className="mt-1 text-sm text-[#fde9c8]">
          Gift Day Reveal · {chain.length} swaps
          {topSnowballedMember && topSnowballedEntry[1] > 0
            ? ` · Most snowballed: ${topSnowballedMember.nickname} (${topSnowballedEntry[1]})`
            : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {chain.map((pair, idx) => {
          const santa = findMember(pair.santaUid);
          const giftee = findMember(pair.gifteeUid);
          const santaCritter = getCritter(santa?.critterId);
          const gifteeCritter = getCritter(giftee?.critterId);
          const statusMeta = GIFT_STATUS_META[pair.giftStatus];

          return (
            <motion.div
              key={`${pair.santaUid}-${pair.gifteeUid}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="storybook-card flex items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="flex items-center gap-2.5">
                <img
                  src={santaCritter.image}
                  alt={santaCritter.name}
                  className="h-14 w-14 rounded-xl border-2 border-[#59331c] object-cover shadow-sm"
                />
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c94a4a]">
                    Secret Santa
                  </span>
                  <p className="font-hand text-xl font-bold leading-tight text-[#3a2418]">
                    {santa?.nickname ?? "Member"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center px-1 text-[#c94a4a]">
                <ArrowRight size={20} strokeWidth={3} />
                <span className="mt-1 inline-flex" title={statusMeta.label}>
                  <GiftStatusIcon status={pair.giftStatus} size={18} />
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-right">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3d6b4e]">
                    Gifted To
                  </span>
                  <p className="font-hand text-xl font-bold leading-tight text-[#3a2418]">
                    {giftee?.nickname ?? "Friend"}
                  </p>
                  {pair.giftNote && (
                    <p className="max-w-[200px] text-[11px] font-semibold leading-tight text-[#7a5035]">
                      &ldquo;{pair.giftNote}&rdquo;
                    </p>
                  )}
                </div>
                <img
                  src={gifteeCritter.image}
                  alt={gifteeCritter.name}
                  className="h-14 w-14 rounded-xl border-2 border-[#59331c] object-cover shadow-sm"
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
