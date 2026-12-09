import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { GIFT_STATUS_META, type GiftStatusKey } from "@/lib/critters";

const UpdateGiftStatusSchema = z.object({
  giftStatus: z.enum(["IDEA", "BOUGHT", "WRAPPED", "DELIVERED"]),
  giftNote: z.string().max(200).optional(),
});

/**
 * GET /api/cabins/[id]/my-match
 * Strictly scoped to the authenticated user's own assignment ONLY.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const cabin = await CabinModel.findById(id).lean();
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    if (cabin.status === "OPEN") {
      return NextResponse.json({ match: null, status: "OPEN" });
    }

    const myAssignment = (cabin.assignments ?? []).find(
      (a) => a.santaUid === authUser.uid
    );
    if (!myAssignment) {
      return NextResponse.json({ error: "You are not part of this draw." }, { status: 403 });
    }

    const giftee = cabin.members.find((m) => m.uid === myAssignment.gifteeUid);
    if (!giftee) {
      return NextResponse.json({ error: "Assigned giftee not found" }, { status: 404 });
    }

    // Anonymous progress hint from the user's OWN Secret Santa (never reveals identity!)
    const incomingAssignment = (cabin.assignments ?? []).find(
      (a) => a.gifteeUid === authUser.uid
    );
    const incomingStatus = (incomingAssignment?.giftStatus ?? "IDEA") as GiftStatusKey;

    return NextResponse.json({
      match: {
        revealedAt: myAssignment.revealedAt ?? null,
        giftStatus: myAssignment.giftStatus,
        giftNote: myAssignment.giftNote ?? "",
        giftee: {
          uid: giftee.uid,
          nickname: giftee.nickname,
          critterId: giftee.critterId,
          polaroidTint: giftee.polaroidTint,
          wishlist: giftee.wishlist,
        },
        mySantaProgress: {
          giftStatus: incomingStatus,
          hint: GIFT_STATUS_META[incomingStatus].santaHint,
          giftNote: incomingAssignment?.giftNote ?? "",
        },
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * POST /api/cabins/[id]/my-match
 * Marks the user's match as revealed once they crank the Name-Drawing Machine.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const cabin = await CabinModel.findById(id);
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const myAssignment = cabin.assignments.find((a) => a.santaUid === authUser.uid);
    if (!myAssignment) {
      return NextResponse.json({ error: "No assignment found" }, { status: 404 });
    }

    if (!myAssignment.revealedAt) {
      myAssignment.revealedAt = new Date();
      await cabin.save();
    }

    return NextResponse.json({ ok: true, revealedAt: myAssignment.revealedAt });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * PATCH /api/cabins/[id]/my-match
 * Updates the Santa's gift progress status (IDEA -> BOUGHT -> WRAPPED -> DELIVERED).
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const parsed = UpdateGiftStatusSchema.parse(await request.json());

    const cabin = await CabinModel.findById(id);
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const myAssignment = cabin.assignments.find((a) => a.santaUid === authUser.uid);
    if (!myAssignment) {
      return NextResponse.json({ error: "No assignment found" }, { status: 404 });
    }

    myAssignment.giftStatus = parsed.giftStatus;
    if (parsed.giftNote !== undefined) {
      myAssignment.giftNote = parsed.giftNote.trim();
    }
    await cabin.save();

    return NextResponse.json({
      ok: true,
      giftStatus: myAssignment.giftStatus,
      giftNote: myAssignment.giftNote,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
