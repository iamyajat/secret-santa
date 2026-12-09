import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { AnonymousMessageModel } from "@/models/AnonymousMessage";
import { SnowballModel } from "@/models/Snowball";
import { DEFAULT_CRITTER_ID, generateCabinCode, WISHLIST_PROMPTS } from "@/lib/critters";

const CreateCabinSchema = z.object({
  name: z.string().trim().min(2).max(80),
  nickname: z.string().trim().min(1).max(40).optional(),
  critterId: z.string().min(1).max(40).optional(),
  rules: z
    .object({
      budget: z.string().max(60).optional(),
      currency: z.string().max(10).optional(),
      theme: z.string().max(80).optional(),
      exchangeDate: z.string().nullable().optional(),
      notes: z.string().max(600).optional(),
    })
    .optional(),
});

export async function GET(request: Request) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const cabins = await CabinModel.find({ "members.uid": authUser.uid })
      .sort({ updatedAt: -1 })
      .lean();

    const cabinIds = cabins.map((c) => c._id);

    const [unreadMsgs, unreadSnowballs] = await Promise.all([
      AnonymousMessageModel.aggregate([
        {
          $match: {
            cabinId: { $in: cabinIds },
            readByRecipient: false,
            $or: [
              { gifteeUid: authUser.uid, senderRole: "SANTA" },
              { santaUid: authUser.uid, senderRole: "GIFTEE" },
            ],
          },
        },
        { $group: { _id: "$cabinId", count: { $sum: 1 } } },
      ]),
      SnowballModel.aggregate([
        {
          $match: {
            cabinId: { $in: cabinIds },
            toUid: authUser.uid,
            seen: false,
          },
        },
        { $group: { _id: "$cabinId", count: { $sum: 1 } } },
      ]),
    ]);

    const msgMap = new Map<string, number>(
      unreadMsgs.map((x) => [String(x._id), x.count])
    );
    const snowMap = new Map<string, number>(
      unreadSnowballs.map((x) => [String(x._id), x.count])
    );

    return NextResponse.json({
      cabins: cabins.map((c) => {
        const myAssignment = (c.assignments ?? []).find(
          (a) => a.santaUid === authUser.uid
        );
        return {
          id: String(c._id),
          code: c.code,
          name: c.name,
          status: c.status,
          isLeader: c.leaderUid === authUser.uid,
          rules: c.rules,
          memberCount: c.members.length,
          memberPreview: c.members.slice(0, 5).map((m) => ({
            uid: m.uid,
            nickname: m.nickname,
            critterId: m.critterId,
          })),
          hasRevealed: Boolean(myAssignment?.revealedAt),
          unreadMail: msgMap.get(String(c._id)) ?? 0,
          unreadSnowballs: snowMap.get(String(c._id)) ?? 0,
          updatedAt: c.updatedAt,
        };
      }),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const raw = await request.json();
    const parsed = CreateCabinSchema.parse(raw);

    // Ensure unique festive code
    let code = generateCabinCode();
    for (let tries = 0; tries < 6; tries++) {
      const exists = await CabinModel.exists({ code });
      if (!exists) break;
      code = generateCabinCode();
    }

    const cabin = await CabinModel.create({
      code,
      name: parsed.name,
      leaderUid: authUser.uid,
      status: "OPEN",
      rules: {
        budget: parsed.rules?.budget?.trim() || "$20 max",
        currency: parsed.rules?.currency || "USD",
        theme: parsed.rules?.theme?.trim() || "Cozy & Quirky!",
        exchangeDate: parsed.rules?.exchangeDate
          ? new Date(parsed.rules.exchangeDate)
          : null,
        notes: parsed.rules?.notes?.trim() || "",
      },
      members: [
        {
          uid: authUser.uid,
          nickname: parsed.nickname || authUser.name.split(" ")[0] || "Cabin Host",
          critterId: parsed.critterId || DEFAULT_CRITTER_ID,
          polaroidTint: "#FFFDF8",
          wishlist: {
            items: [],
            likes: "",
            dislikes: "",
            sizes: "",
            prompts: WISHLIST_PROMPTS.map((question) => ({ question, answer: "" })),
          },
        },
      ],
    });

    return NextResponse.json(
      {
        cabin: {
          id: String(cabin._id),
          code: cabin.code,
          name: cabin.name,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
