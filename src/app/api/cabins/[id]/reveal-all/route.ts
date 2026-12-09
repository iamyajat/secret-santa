import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";

/**
 * POST /api/cabins/[id]/reveal-all
 * Leader opens Gift Day Party — reveals the entire Santa -> Giftee chain in the Hall of Secret Santas!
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
        { error: "Only the Cabin Leader can open Gift Day Party!" },
        { status: 403 }
      );
    }

    if (cabin.status !== "LOCKED") {
      return NextResponse.json(
        { error: "Spin the Name-Drawing Machine before opening Gift Day!" },
        { status: 409 }
      );
    }

    cabin.status = "REVEALED";
    cabin.revealedAllAt = new Date();
    await cabin.save();

    return NextResponse.json({
      ok: true,
      status: cabin.status,
      revealedAllAt: cabin.revealedAllAt,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
