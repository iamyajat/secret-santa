import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { DEFAULT_CRITTER_ID, WISHLIST_PROMPTS } from "@/lib/critters";

const JoinSchema = z.object({
  nickname: z.string().trim().min(1).max(40).optional(),
  critterId: z.string().min(1).max(40).optional(),
});

/** Public cabin preview by invite code (no private info or matches) */
export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    await connectDB();
    const { code } = await context.params;
    const normalized = code.trim().toUpperCase();

    const cabin = await CabinModel.findOne({ code: normalized }).lean();
    if (!cabin) {
      return NextResponse.json(
        { error: "We couldn't find a cabin with that secret code!" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      preview: {
        id: String(cabin._id),
        code: cabin.code,
        name: cabin.name,
        status: cabin.status,
        rules: cabin.rules,
        memberCount: cabin.members.length,
        members: cabin.members.map((m) => ({
          nickname: m.nickname,
          critterId: m.critterId,
        })),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

/** Authenticated instant join while cabin is OPEN */
export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { code } = await context.params;
    const normalized = code.trim().toUpperCase();
    const body = await request.json().catch(() => ({}));
    const parsed = JoinSchema.parse(body);

    const cabin = await CabinModel.findOne({ code: normalized });
    if (!cabin) {
      return NextResponse.json(
        { error: "Cabin not found. Double-check the festive code!" },
        { status: 404 }
      );
    }

    const alreadyIn = cabin.members.find((m) => m.uid === authUser.uid);
    if (alreadyIn) {
      return NextResponse.json({
        cabinId: String(cabin._id),
        alreadyMember: true,
      });
    }

    if (cabin.status !== "OPEN") {
      return NextResponse.json(
        {
          error:
            "This cabin has already spun the Name-Drawing Machine! Ask the leader if they want to unlock it.",
        },
        { status: 409 }
      );
    }

    cabin.members.push({
      uid: authUser.uid,
      nickname: parsed.nickname || authUser.name.split(" ")[0] || "Elf Friend",
      critterId: parsed.critterId || DEFAULT_CRITTER_ID,
      polaroidTint: "#FFFDF8",
      joinedAt: new Date(),
      wishlist: {
        items: [],
        likes: "",
        dislikes: "",
        sizes: "",
        prompts: WISHLIST_PROMPTS.map((question) => ({ question, answer: "" })),
        updatedAt: null,
      },
    });

    await cabin.save();

    return NextResponse.json({
      cabinId: String(cabin._id),
      alreadyMember: false,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
