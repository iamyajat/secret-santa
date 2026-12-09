import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";

const WishlistUpdateSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().trim().min(1).max(140),
        url: z.string().trim().max(500).optional().default(""),
        priceHint: z.string().trim().max(40).optional().default(""),
        priority: z.enum(["DREAM", "LOVE", "NICE"]).optional().default("LOVE"),
      })
    )
    .max(20)
    .default([]),
  likes: z.string().max(500).optional().default(""),
  dislikes: z.string().max(500).optional().default(""),
  sizes: z.string().max(200).optional().default(""),
  prompts: z
    .array(
      z.object({
        question: z.string().max(150),
        answer: z.string().max(300),
      })
    )
    .max(8)
    .optional()
    .default([]),
});

export async function PUT(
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

    const member = cabin.members.find((m) => m.uid === authUser.uid);
    if (!member) {
      return NextResponse.json({ error: "Not a member of this cabin" }, { status: 403 });
    }

    const parsed = WishlistUpdateSchema.parse(await request.json());

    member.set("wishlist", {
      items: parsed.items,
      likes: parsed.likes,
      dislikes: parsed.dislikes,
      sizes: parsed.sizes,
      prompts: parsed.prompts,
      updatedAt: new Date(),
    });

    await cabin.save();
    return NextResponse.json({ ok: true, wishlist: member.wishlist });
  } catch (err) {
    return handleApiError(err);
  }
}
