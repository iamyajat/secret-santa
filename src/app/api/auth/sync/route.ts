import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { UserModel } from "@/models/User";
import { DEFAULT_CRITTER_ID } from "@/lib/critters";

const SyncSchema = z.object({
  displayName: z.string().min(1).max(60).optional(),
  defaultCritterId: z.string().min(1).max(40).optional(),
});

export async function POST(request: Request) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const body = await request.json().catch(() => ({}));
    const parsed = SyncSchema.parse(body);

    const existing = await UserModel.findOne({ uid: authUser.uid });
    if (existing) {
      if (parsed.displayName) existing.displayName = parsed.displayName;
      if (parsed.defaultCritterId) existing.defaultCritterId = parsed.defaultCritterId;
      if (authUser.picture) existing.photoURL = authUser.picture;
      if (authUser.email) existing.email = authUser.email;
      await existing.save();
      return NextResponse.json({
        user: {
          uid: existing.uid,
          email: existing.email,
          displayName: existing.displayName,
          photoURL: existing.photoURL,
          defaultCritterId: existing.defaultCritterId,
        },
      });
    }

    const created = await UserModel.create({
      uid: authUser.uid,
      email: authUser.email,
      displayName: parsed.displayName ?? authUser.name,
      photoURL: authUser.picture ?? "",
      defaultCritterId: parsed.defaultCritterId ?? DEFAULT_CRITTER_ID,
    });

    return NextResponse.json({
      user: {
        uid: created.uid,
        email: created.email,
        displayName: created.displayName,
        photoURL: created.photoURL,
        defaultCritterId: created.defaultCritterId,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
