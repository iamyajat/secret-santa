import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { AnonymousMessageModel } from "@/models/AnonymousMessage";
import { CorkboardNoteModel } from "@/models/CorkboardNote";
import { SnowballModel } from "@/models/Snowball";
import { serializeCabinForMember, type RawCabin } from "@/lib/secrecy";
import { checkMatchingFeasibility } from "@/lib/matching";

const UpdateCabinSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  rules: z
    .object({
      budget: z.string().max(60).optional(),
      currency: z.string().max(10).optional(),
      theme: z.string().max(80).optional(),
      exchangeDate: z.string().nullable().optional(),
      notes: z.string().max(600).optional(),
    })
    .optional(),
  exclusions: z
    .array(
      z.object({
        memberA: z.string().min(1),
        memberB: z.string().min(1),
        mutual: z.boolean().default(true),
      })
    )
    .optional(),
  removeMemberUid: z.string().optional(),
  updateSelf: z
    .object({
      nickname: z.string().trim().min(1).max(40).optional(),
      critterId: z.string().min(1).max(40).optional(),
      polaroidTint: z.string().max(20).optional(),
    })
    .optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid cabin ID" }, { status: 400 });
    }

    const cabin = await CabinModel.findById(id).lean();
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const isMember = cabin.members.some((m) => m.uid === authUser.uid);
    if (!isMember) {
      return NextResponse.json(
        { error: "You need an invite code to enter this cabin!" },
        { status: 403 }
      );
    }

    const [notes, snowballs, unreadMailCount] = await Promise.all([
      CorkboardNoteModel.find({ cabinId: cabin._id })
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),
      SnowballModel.find({ cabinId: cabin._id })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      AnonymousMessageModel.countDocuments({
        cabinId: cabin._id,
        drawRound: cabin.drawRound,
        readByRecipient: false,
        $or: [
          { gifteeUid: authUser.uid, senderRole: "SANTA" },
          { santaUid: authUser.uid, senderRole: "GIFTEE" },
        ],
      }),
    ]);

    const snowballCounts: Record<string, number> = {};
    for (const s of snowballs) {
      snowballCounts[s.toUid] = (snowballCounts[s.toUid] ?? 0) + 1;
    }

    const serialized = serializeCabinForMember(
      cabin as unknown as RawCabin,
      authUser.uid
    );
    const feasibility = checkMatchingFeasibility(
      cabin.members.map((m) => m.uid),
      cabin.exclusions
    );

    return NextResponse.json({
      cabin: serialized,
      feasibility,
      unreadMailCount,
      notes: notes.map((n) => ({
        id: String(n._id),
        authorUid: n.authorUid,
        authorNickname: n.authorNickname,
        authorCritterId: n.authorCritterId,
        body: n.body,
        color: n.color,
        tiltDeg: n.tiltDeg,
        createdAt: n.createdAt,
      })),
      snowballCounts,
      recentSnowballsAtMe: snowballs
        .filter((s) => s.toUid === authUser.uid && !s.seen)
        .slice(0, 5)
        .map((s) => ({
          id: String(s._id),
          fromUid: s.fromUid,
          fromNickname: s.fromNickname,
          createdAt: s.createdAt,
        })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid cabin ID" }, { status: 400 });
    }

    const cabin = await CabinModel.findById(id);
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const parsed = UpdateCabinSchema.parse(await request.json());

    // Any member can update their own nickname / critter avatar
    if (parsed.updateSelf) {
      const me = cabin.members.find((m) => m.uid === authUser.uid);
      if (!me) {
        return NextResponse.json({ error: "Not a member of this cabin" }, { status: 403 });
      }
      if (parsed.updateSelf.nickname) me.nickname = parsed.updateSelf.nickname;
      if (parsed.updateSelf.critterId) me.critterId = parsed.updateSelf.critterId;
      if (parsed.updateSelf.polaroidTint) me.polaroidTint = parsed.updateSelf.polaroidTint;
      await cabin.save();
      return NextResponse.json({ ok: true });
    }

    // All other updates require leader privileges
    if (cabin.leaderUid !== authUser.uid) {
      return NextResponse.json(
        { error: "Only the Cabin Leader can change cabin settings." },
        { status: 403 }
      );
    }

    if (parsed.name) cabin.name = parsed.name;
    if (parsed.rules) {
      const nextRules = {
        budget: parsed.rules.budget ?? cabin.rules?.budget ?? "$20 max",
        currency: parsed.rules.currency ?? cabin.rules?.currency ?? "USD",
        theme: parsed.rules.theme ?? cabin.rules?.theme ?? "Cozy & Quirky!",
        notes: parsed.rules.notes ?? cabin.rules?.notes ?? "",
        exchangeDate:
          parsed.rules.exchangeDate !== undefined
            ? parsed.rules.exchangeDate
              ? new Date(parsed.rules.exchangeDate)
              : null
            : cabin.rules?.exchangeDate ?? null,
      };
      cabin.set("rules", nextRules);
    }

    if (parsed.exclusions !== undefined) {
      if (cabin.status !== "OPEN") {
        return NextResponse.json(
          { error: "Unlock the cabin before changing exclusion rules." },
          { status: 409 }
        );
      }
      cabin.set(
        "exclusions",
        parsed.exclusions.filter((e) => e.memberA !== e.memberB)
      );
    }

    if (parsed.removeMemberUid) {
      if (cabin.status !== "OPEN") {
        return NextResponse.json(
          { error: "Unlock the cabin before removing members." },
          { status: 409 }
        );
      }
      if (parsed.removeMemberUid === cabin.leaderUid) {
        return NextResponse.json(
          { error: "The Cabin Leader cannot remove themselves." },
          { status: 400 }
        );
      }
      cabin.set(
        "members",
        cabin.members.filter((m) => m.uid !== parsed.removeMemberUid)
      );
      cabin.set(
        "exclusions",
        cabin.exclusions.filter(
          (e) =>
            e.memberA !== parsed.removeMemberUid &&
            e.memberB !== parsed.removeMemberUid
        )
      );
    }

    await cabin.save();
    const feasibility = checkMatchingFeasibility(
      cabin.members.map((m) => m.uid),
      cabin.exclusions
    );

    return NextResponse.json({ ok: true, feasibility });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    const cabin = await CabinModel.findById(id);
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    if (action === "leave") {
      if (cabin.leaderUid === authUser.uid) {
        return NextResponse.json(
          { error: "Leaders cannot leave—delete the cabin instead." },
          { status: 400 }
        );
      }
      if (cabin.status !== "OPEN") {
        return NextResponse.json(
          { error: "Matches are already locked! Ask the leader to unlock first." },
          { status: 409 }
        );
      }
      cabin.set(
        "members",
        cabin.members.filter((m) => m.uid !== authUser.uid)
      );
      cabin.set(
        "exclusions",
        cabin.exclusions.filter(
          (e) => e.memberA !== authUser.uid && e.memberB !== authUser.uid
        )
      );
      await cabin.save();
      return NextResponse.json({ ok: true });
    }

    if (cabin.leaderUid !== authUser.uid) {
      return NextResponse.json(
        { error: "Only the Cabin Leader can delete this cabin." },
        { status: 403 }
      );
    }

    await Promise.all([
      CabinModel.deleteOne({ _id: cabin._id }),
      AnonymousMessageModel.deleteMany({ cabinId: cabin._id }),
      CorkboardNoteModel.deleteMany({ cabinId: cabin._id }),
      SnowballModel.deleteMany({ cabinId: cabin._id }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
