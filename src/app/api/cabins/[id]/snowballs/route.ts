import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { SnowballModel } from "@/models/Snowball";

const ThrowSnowballSchema = z.object({
  toUid: z.string().min(1),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const parsed = ThrowSnowballSchema.parse(await request.json());

    const cabin = await CabinModel.findById(id).lean();
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const fromMember = cabin.members.find((m) => m.uid === authUser.uid);
    const toMember = cabin.members.find((m) => m.uid === parsed.toUid);
    if (!fromMember || !toMember) {
      return NextResponse.json({ error: "Member not found in cabin" }, { status: 404 });
    }

    const snowball = await SnowballModel.create({
      cabinId: cabin._id,
      fromUid: fromMember.uid,
      fromNickname: fromMember.nickname,
      toUid: toMember.uid,
      toNickname: toMember.nickname,
      seen: false,
    });

    const totalHits = await SnowballModel.countDocuments({
      cabinId: cabin._id,
      toUid: toMember.uid,
    });

    return NextResponse.json(
      {
        snowball: {
          id: String(snowball._id),
          fromNickname: snowball.fromNickname,
          toUid: snowball.toUid,
          toNickname: snowball.toNickname,
        },
        totalHits,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

/** Mark received snowballs as seen */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();
    const { id } = await context.params;

    await SnowballModel.updateMany(
      { cabinId: id, toUid: authUser.uid, seen: false },
      { $set: { seen: true } }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
