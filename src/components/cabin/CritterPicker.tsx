"use client";

import React from "react";
import { CRITTERS } from "@/lib/critters";
import { sfx } from "@/lib/sfx";

interface CritterPickerProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export function CritterPicker({ selectedId, onSelect }: CritterPickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {CRITTERS.map((critter) => {
        const active = critter.id === selectedId;
        return (
          <button
            key={critter.id}
            type="button"
            onClick={() => {
              sfx.playWoodClick();
              onSelect(critter.id);
            }}
            className={`group flex cursor-pointer flex-col items-center rounded-xl border-2 p-2 text-center transition-all ${
              active
                ? "border-[#c94a4a] bg-[#fff3d6] shadow-[0_3px_0_#9c3030] -translate-y-0.5"
                : "border-[#c59b78] bg-[#fffdf8] hover:border-[#8e5430]"
            }`}
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-[#b99678]">
              <img
                src={critter.image}
                alt={critter.name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
              {active && (
                <span className="absolute right-0.5 top-0.5 rounded-full bg-[#c94a4a] px-1 text-[10px] text-white">
                  ✓
                </span>
              )}
            </div>
            <span className="font-hand mt-1.5 text-sm font-bold leading-tight text-[#3a2418]">
              {critter.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
