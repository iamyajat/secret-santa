"use client";

import React, { useState } from "react";
import { Plus, Trash2, ExternalLink } from "lucide-react";
import { WISHLIST_PROMPTS } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import { LollipopIcon } from "@/components/icons/StorybookIcons";
import type { MemberWishlist, WishlistItem } from "@/lib/types";

interface WishlistMachineProps {
  initialWishlist?: MemberWishlist;
  onSave: (wishlist: MemberWishlist) => Promise<void>;
}

export function WishlistMachine({
  initialWishlist,
  onSave,
}: WishlistMachineProps) {
  const [items, setItems] = useState<WishlistItem[]>(
    initialWishlist?.items ?? []
  );
  const [likes, setLikes] = useState(initialWishlist?.likes ?? "");
  const [dislikes, setDislikes] = useState(initialWishlist?.dislikes ?? "");
  const [sizes, setSizes] = useState(initialWishlist?.sizes ?? "");
  const [prompts, setPrompts] = useState(
    WISHLIST_PROMPTS.map((q) => ({
      question: q,
      answer:
        initialWishlist?.prompts?.find((p) => p.question === q)?.answer ?? "",
    }))
  );

  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newPriority, setNewPriority] = useState<WishlistItem["priority"]>("LOVE");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const addItem = () => {
    if (!newTitle.trim()) return;
    sfx.playWoodClick();
    setItems((prev) => [
      ...prev,
      {
        id: `wish-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        title: newTitle.trim(),
        url: newUrl.trim(),
        priceHint: newPrice.trim(),
        priority: newPriority,
      },
    ]);
    setNewTitle("");
    setNewUrl("");
    setNewPrice("");
  };

  const removeItem = (id: string) => {
    sfx.playWoodClick();
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ items, likes, dislikes, sizes, prompts });
      sfx.playBellTing(4);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-storybook flex items-center gap-2 text-xl font-bold text-[#3a2418]">
            <LollipopIcon size={21} /> My Wishlist Machine
          </h3>
          <p className="text-sm text-[#6b4b38]">
            Drop gift wishes, cozy hints, and allergies so your Secret Santa nails it!
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="stitched-pine-btn font-storybook cursor-pointer rounded-xl px-5 py-2 text-sm font-bold disabled:opacity-60"
        >
          {saving ? "Saving..." : savedNotice ? "Saved!" : "Save Wishes"}
        </button>
      </div>

      {/* Add Gift Item */}
      <div className="rounded-2xl border-2 border-dashed border-[#b68257] bg-[#fffaf0] p-4">
        <p className="font-storybook mb-2.5 text-sm font-bold text-[#59331c]">
          Add a gift idea
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g., Fluffy knitted socks"
            className="rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm font-semibold text-[#3a2418] focus:border-[#c94a4a] focus:outline-none sm:col-span-5"
          />
          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="Link (optional)"
            className="rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm text-[#3a2418] focus:border-[#c94a4a] focus:outline-none sm:col-span-3"
          />
          <input
            type="text"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="$15"
            className="rounded-xl border-2 border-[#c89b72] bg-white px-3 py-2 text-sm text-[#3a2418] focus:border-[#c94a4a] focus:outline-none sm:col-span-2"
          />
          <button
            type="button"
            onClick={addItem}
            className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-bold text-[#3a2418] sm:col-span-2"
          >
            <Plus size={15} />
            Add
          </button>
        </div>

        <div className="mt-2.5 flex items-center gap-2 text-xs font-bold text-[#6b4b38]">
          <span>Priority:</span>
          {(["DREAM", "LOVE", "NICE"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setNewPriority(p)}
              className={`cursor-pointer rounded-full border px-2.5 py-0.5 transition-colors ${
                newPriority === p
                  ? "border-[#9c3030] bg-[#f4c2c2] text-[#6e1e1e]"
                  : "border-[#d4b08e] bg-white text-[#7c5c46]"
              }`}
            >
              {p === "DREAM" ? "Top Pick" : p === "LOVE" ? "Love" : "Nice"}
            </button>
          ))}
        </div>

        {items.length > 0 && (
          <div className="mt-4 space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#dfc3a3] bg-white px-3.5 py-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#3a2418]">{item.title}</span>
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
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#a63434] underline"
                    >
                      Link <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="cursor-pointer rounded-lg p-1 text-[#9c3030] hover:bg-[#fde8e8]"
                  aria-label="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Likes, Dislikes & Sizes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="font-storybook mb-1 block text-sm font-bold text-[#3a2418]">
            Things I Love
          </label>
          <textarea
            rows={3}
            value={likes}
            onChange={(e) => setLikes(e.target.value)}
            placeholder="Matcha, cozy socks, board games..."
            className="w-full rounded-xl border-2 border-[#c89b72] bg-white p-3 text-sm text-[#3a2418] focus:border-[#3d6b4e] focus:outline-none"
          />
        </div>
        <div>
          <label className="font-storybook mb-1 block text-sm font-bold text-[#3a2418]">
            Dislikes &amp; Allergies
          </label>
          <textarea
            rows={3}
            value={dislikes}
            onChange={(e) => setDislikes(e.target.value)}
            placeholder="Peanuts, strong perfume..."
            className="w-full rounded-xl border-2 border-[#c89b72] bg-white p-3 text-sm text-[#3a2418] focus:border-[#c94a4a] focus:outline-none"
          />
        </div>
        <div>
          <label className="font-storybook mb-1 block text-sm font-bold text-[#3a2418]">
            Sizes &amp; Notes
          </label>
          <textarea
            rows={3}
            value={sizes}
            onChange={(e) => setSizes(e.target.value)}
            placeholder="Sweater M, Socks 8-10..."
            className="w-full rounded-xl border-2 border-[#c89b72] bg-white p-3 text-sm text-[#3a2418] focus:border-[#e5a93b] focus:outline-none"
          />
        </div>
      </div>

      {/* Prompts */}
      <div className="rounded-2xl border-2 border-[#dfc3a3] bg-[#fffdf8] p-4">
        <p className="font-storybook mb-3 text-sm font-bold text-[#3a2418]">
          Quick Prompts
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prompts.map((p, idx) => (
            <div key={p.question}>
              <label className="font-hand block text-base font-bold text-[#6b442b]">
                {p.question}
              </label>
              <input
                type="text"
                value={p.answer}
                onChange={(e) => {
                  const val = e.target.value;
                  setPrompts((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, answer: val } : item))
                  );
                }}
                placeholder="Write an answer..."
                className="mt-1 w-full rounded-xl border-2 border-[#dfc3a3] bg-[#fffaf0] px-3 py-2 text-sm text-[#3a2418] focus:border-[#a0623b] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
