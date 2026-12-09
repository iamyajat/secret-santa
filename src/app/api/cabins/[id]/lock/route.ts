import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { AnonymousMessageModel } from "@/models/AnonymousMessage";
import { generateSecretSantaMatches } from "@/lib/matching";

/**
 * POST /api/cabins/[id]/lock
 * Leader locks the cabin & auto-assigns Secret Santas blindly on the server.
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

    if (cabin.leaderUid !== authUser.uid) {
      return NextResponse.json(
        { error: "Only the Cabin Leader can spin the Name-Drawing Machine!" },
        { status: 403 }
      );
    }

    if (cabin.status !== "OPEN") {
      return NextResponse.json(
        { error: "Matches are already drawn! Unlock first to re-spin." },
        { status: 409 }
      );
    }

    if (cabin.members.length < 3) {
      return NextResponse.json(
        { error: "You need at least 3 members in the cabin before spinning!" },
        { status: 400 }
      );
    }

    const memberIds = cabin.members.map((m) => m.uid);
    const pairs = generateSecretSantaMatches(memberIds, cabin.exclusions);

    cabin.set(
      "assignments",
      pairs.map((p) => ({
        santaUid: p.santaUid,
        gifteeUid: p.gifteeUid,
        revealedAt: null,
        giftStatus: "IDEA",
        giftNote: "",
      }))
    );

    cabin.status = "LOCKED";
    cabin.drawRound = (cabin.drawRound ?? 0) + 1;
    cabin.lockedAt = new Date();
    cabin.revealedAllAt = null;
    await cabin.save();

    // Notice: we NEVER return the assignments — leader remains completely blind!
    return NextResponse.json({
      ok: true,
      status: cabin.status,
      drawRound: cabin.drawRound,
      memberCount: cabin.members.length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * DELETE /api/cabins/[id]/lock
 * Safe Reset / Unlock:
 * - Free to unlock if nobody has revealed yet (revealedCount === 0).
 * - Requires `?forceReset=true` confirmation if anyone has already revealed.
 */
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const url = new URL(request.url);
    const forceReset = url.searchParams.get("forceReset") === "true";

    const cabin = await CabinModel.findById(id);
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    if (cabin.leaderUid !== authUser.uid) {
      return NextResponse.json(
        { error: "Only the Cabin Leader can unlock the cabin." },
        { status: 403 }
      );
    }

    if (cabin.status === "OPEN") {
      return NextResponse.json({ ok: true, status: "OPEN" });
    }

    const revealedCount = (cabin.assignments ?? []).filter((a) =>
      Boolean(a.revealedAt)
    ).length;

    if (revealedCount > 0 && !forceReset) {
      return NextResponse.json(
        {
          error:
            "Members have already peeked at their matches! Confirm reset to clear matches and anonymous mail.",
          requiresConfirmation: true,
          revealedCount,
        },
        { status: 409 }
      );
    }

    // Clear current draw's anonymous mail if resetting after reveals
    if (revealedCount > 0) {
      await AnonymousMessageModel.deleteMany({
        cabinId: cabin._id,
        drawRound: cabin.drawRound,
      });
    }

    cabin.status = "OPEN";
    cabin.set("assignments", []);
    cabin.lockedAt = null;
    cabin.revealedAllAt = null;
    await cabin.save();

    return NextResponse.json({ ok: true, status: "OPEN" });
  } catch (err) {
    return handleApiError(err);
  }
}
