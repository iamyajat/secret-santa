"use client";

import React, { useState } from "react";
import { Send, Lock } from "lucide-react";
import { sfx } from "@/lib/sfx";
import { SantaFaceIcon, WaxEnvelopeIcon } from "@/components/icons/StorybookIcons";
import type { AnonymousMailBundle } from "@/lib/types";

interface AnonymousMailProps {
  mail: AnonymousMailBundle;
  gifteeNickname: string;
  isLocked: boolean;
  onSend: (channel: "TO_GIFTEE" | "TO_SANTA", body: string) => Promise<void>;
}

export function AnonymousMail({
  mail,
  gifteeNickname,
  isLocked,
  onSend,
}: AnonymousMailProps) {
  const [gifteeDraft, setGifteeDraft] = useState("");
  const [santaDraft, setSantaDraft] = useState("");
  const [sending, setSending] = useState<"TO_GIFTEE" | "TO_SANTA" | null>(null);

  if (!isLocked) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-[#b68257] bg-[#fffaf0] p-8 text-center">
        <Lock className="mx-auto mb-2 text-[#a0623b]" size={26} />
        <h3 className="font-storybook text-lg font-bold text-[#3a2418]">
          Secret Mail opens after matching
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#6b4b38]">
          Once the host spins the machine, you can ask your giftee questions anonymously and reply to your own Secret Santa here.
        </p>
      </div>
    );
  }

  const handleSend = async (channel: "TO_GIFTEE" | "TO_SANTA") => {
    const body = channel === "TO_GIFTEE" ? gifteeDraft.trim() : santaDraft.trim();
    if (!body) return;
    setSending(channel);
    try {
      await onSend(channel, body);
      sfx.playBellTing(channel === "TO_GIFTEE" ? 2 : 4);
      if (channel === "TO_GIFTEE") setGifteeDraft("");
      else setSantaDraft("");
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* To My Giftee */}
      <div className="flex flex-col rounded-2xl border-2 border-[#59331c] bg-[#fffdf8] p-4 shadow-[0_4px_0_#7b4e31]">
        <div className="mb-3 border-b-2 border-dashed border-[#e5caa9] pb-2.5">
          <h4 className="font-storybook flex items-center gap-2 text-lg font-bold text-[#3a2418]">
            <SantaFaceIcon size={20} /> Write to {gifteeNickname}
          </h4>
          <p className="text-xs font-semibold text-[#7a5035]">
            Delivered incognito as &ldquo;Your Secret Santa&rdquo;—they won&apos;t know it&apos;s you!
          </p>
        </div>

        <div className="mb-3 min-h-[160px] max-h-72 flex-1 space-y-2.5 overflow-y-auto rounded-xl bg-[#fdf6e7] p-3">
          {mail.toGiftee.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-[#8a654a]">
              No messages yet. Ask {gifteeNickname} a question to help pick their gift.
            </p>
          ) : (
            mail.toGiftee.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl border px-3.5 py-2 text-sm font-semibold ${
                    m.isMine
                      ? "rounded-br-sm border-[#9c3030] bg-[#c94a4a] text-white"
                      : "rounded-bl-sm border-[#c89b72] bg-white text-[#3a2418]"
                  }`}
                >
                  <p className="text-[10px] font-extrabold uppercase opacity-80">
                    {m.isMine ? "You (Secret Santa)" : gifteeNickname}
                  </p>
                  <p className="mt-0.5">{m.body}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={gifteeDraft}
            onChange={(e) => setGifteeDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend("TO_GIFTEE")}
            placeholder={`Ask ${gifteeNickname} something...`}
            className="flex-1 rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm text-[#3a2418] focus:border-[#c94a4a] focus:outline-none"
          />
          <button
            type="button"
            disabled={sending === "TO_GIFTEE"}
            onClick={() => handleSend("TO_GIFTEE")}
            className="stitched-red-btn inline-flex cursor-pointer items-center rounded-xl px-4 py-2 text-sm font-bold"
            aria-label="Send message to giftee"
          >
            <Send size={15} />
          </button>
        </div>
      </div>

      {/* From My Secret Santa */}
      <div className="flex flex-col rounded-2xl border-2 border-[#2a4d37] bg-[#fffdf8] p-4 shadow-[0_4px_0_#3d6b4e]">
        <div className="mb-3 border-b-2 border-dashed border-[#c8dfd1] pb-2.5">
          <h4 className="font-storybook flex items-center gap-2 text-lg font-bold text-[#254430]">
            <WaxEnvelopeIcon size={20} /> From Your Secret Santa
          </h4>
          <p className="text-xs font-semibold text-[#50705b]">
            Your mysterious Santa can drop clues or quiz you here!
          </p>
        </div>

        <div className="mb-3 min-h-[160px] max-h-72 flex-1 space-y-2.5 overflow-y-auto rounded-xl bg-[#f4faf6] p-3">
          {mail.fromSanta.length === 0 ? (
            <p className="py-8 text-center text-xs font-semibold text-[#60806b]">
              No messages from your Secret Santa yet.
            </p>
          ) : (
            mail.fromSanta.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl border px-3.5 py-2 text-sm font-semibold ${
                    m.isMine
                      ? "rounded-br-sm border-[#2a4d37] bg-[#3d6b4e] text-white"
                      : "rounded-bl-sm border-[#a5cdb6] bg-white text-[#254430]"
                  }`}
                >
                  <p className="text-[10px] font-extrabold uppercase opacity-80">
                    {m.isMine ? "You" : "Your Secret Santa"}
                  </p>
                  <p className="mt-0.5">{m.body}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={santaDraft}
            onChange={(e) => setSantaDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend("TO_SANTA")}
            placeholder="Reply to your Secret Santa..."
            className="flex-1 rounded-xl border-2 border-[#a5cdb6] bg-white px-3 py-2 text-sm text-[#254430] focus:border-[#3d6b4e] focus:outline-none"
          />
          <button
            type="button"
            disabled={sending === "TO_SANTA"}
            onClick={() => handleSend("TO_SANTA")}
            className="stitched-pine-btn inline-flex cursor-pointer items-center rounded-xl px-4 py-2 text-sm font-bold"
            aria-label="Send reply to Secret Santa"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
