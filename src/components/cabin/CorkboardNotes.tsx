"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Pin, Trash2 } from "lucide-react";
import { getCritter } from "@/lib/critters";
import { sfx } from "@/lib/sfx";
import type { CorkboardNote } from "@/lib/types";

interface CorkboardNotesProps {
  notes: CorkboardNote[];
  currentUid: string;
  isLeader: boolean;
  onAddNote: (body: string, color: CorkboardNote["color"]) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
}

const NOTE_STYLES: Record<CorkboardNote["color"], string> = {
  cream: "bg-[#FFFDF2] border-[#D7B98E]",
  blush: "bg-[#FDE9E9] border-[#DDA3A3]",
  mint: "bg-[#E6F6EE] border-[#99C8B0]",
  honey: "bg-[#FEF3CE] border-[#DFB967]",
};

export function CorkboardNotes({
  notes,
  currentUid,
  isLeader,
  onAddNote,
  onDeleteNote,
}: CorkboardNotesProps) {
  const [body, setBody] = useState("");
  const [color, setColor] = useState<CorkboardNote["color"]>("honey");
  const [posting, setPosting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setPosting(true);
    try {
      await onAddNote(body.trim(), color);
      sfx.playWoodClick();
      setBody("");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-dashed border-[#b68257] bg-[#fffaf0] p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={280}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Pin a festive announcement, clue, or snowball dare to the cabin board..."
            className="flex-1 rounded-xl border-2 border-[#c89b72] bg-white px-3.5 py-2 text-sm text-[#3a2418] focus:border-[#a0623b] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            {(["cream", "honey", "blush", "mint"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-7 w-7 cursor-pointer rounded-full border-2 ${NOTE_STYLES[c]} ${
                  color === c ? "ring-2 ring-[#4e2b17] ring-offset-1" : ""
                }`}
                title={`Sticky note color: ${c}`}
              />
            ))}
            <button
              type="submit"
              disabled={posting || !body.trim()}
              className="stitched-gold-btn font-storybook inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-[#3a2418] disabled:opacity-50"
            >
              <Pin size={15} />
              Pin Note
            </button>
          </div>
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="py-6 text-center text-sm font-semibold text-[#7a5035]">
          The bulletin board is clear—pin the first festive sticky note!
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const critter = getCritter(note.authorCritterId);
            const canDelete = isLeader || note.authorUid === currentUid;
            return (
              <motion.div
                key={note.id}
                style={{ rotate: note.tiltDeg }}
                whileHover={{ rotate: 0, scale: 1.02 }}
                className={`relative rounded-xl border-2 p-4 shadow-[2px_4px_0_rgba(58,36,24,0.16)] ${NOTE_STYLES[note.color]}`}
              >
                <div className="masking-tape absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2" />
                <p className="font-hand text-lg leading-snug text-[#3a2418]">
                  &ldquo;{note.body}&rdquo;
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#b68d67]/40 pt-2">
                  <div className="flex items-center gap-1.5">
                    <img
                      src={critter.image}
                      alt={critter.name}
                      className="h-6 w-6 rounded-full border border-[#59331c] object-cover"
                    />
                    <span className="text-xs font-extrabold text-[#6b442b]">
                      {note.authorNickname}
                    </span>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      className="cursor-pointer rounded p-1 text-[#9c3030] hover:bg-white/70"
                      title="Unpin note"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
