import mongoose from "mongoose";
import { connectDB, isMongoConfigured } from "./mongodb";
import { CabinModel } from "@/models/Cabin";
import { getCritter } from "./critters";

export interface PublicCabinSeo {
  id: string;
  code: string;
  name: string;
  status: "OPEN" | "LOCKED" | "REVEALED";
  budget: string;
  theme: string;
  exchangeDate: string | null;
  memberCount: number;
  critterImages: string[];
}

function mapLeanCabin(doc: {
  _id: unknown;
  code: string;
  name: string;
  status: "OPEN" | "LOCKED" | "REVEALED";
  rules?: {
    budget?: string;
    theme?: string;
    exchangeDate?: Date | string | null;
  } | null;
  members?: Array<{ critterId?: string }>;
}): PublicCabinSeo {
  const members = doc.members ?? [];
  const uniqueCritters = Array.from(
    new Set(members.map((m) => getCritter(m.critterId).image.replace(/^\/+/, "")))
  ).slice(0, 4);

  return {
    id: String(doc._id),
    code: doc.code,
    name: doc.name,
    status: doc.status,
    budget: doc.rules?.budget || "$20 max",
    theme: doc.rules?.theme || "Comfy & Quirky!",
    exchangeDate: doc.rules?.exchangeDate
      ? new Date(doc.rules.exchangeDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : null,
    memberCount: members.length,
    critterImages: uniqueCritters,
  };
}

/**
 * Fetches ONLY safe public display fields for SEO & Open Graph cards.
 * Never selects assignments, emails, or wishlists.
 */
export async function getPublicCabinSeoByCode(
  code: string
): Promise<PublicCabinSeo | null> {
  if (!isMongoConfigured()) return null;
  try {
    await connectDB();
    const doc = await CabinModel.findOne({ code: code.trim().toUpperCase() })
      .select("code name status rules.budget rules.theme rules.exchangeDate members.critterId")
      .lean();
    if (!doc) return null;
    return mapLeanCabin(doc as Parameters<typeof mapLeanCabin>[0]);
  } catch {
    return null;
  }
}

export async function getPublicCabinSeoById(
  id: string
): Promise<PublicCabinSeo | null> {
  if (!isMongoConfigured() || !mongoose.isValidObjectId(id)) return null;
  try {
    await connectDB();
    const doc = await CabinModel.findById(id)
      .select("code name status rules.budget rules.theme rules.exchangeDate members.critterId")
      .lean();
    if (!doc) return null;
    return mapLeanCabin(doc as Parameters<typeof mapLeanCabin>[0]);
  } catch {
    return null;
  }
}
