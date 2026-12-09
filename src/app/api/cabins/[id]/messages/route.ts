import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { AnonymousMessageModel } from "@/models/AnonymousMessage";
import {
  serializeAnonymousMail,
  type RawAnonymousMessage,
} from "@/lib/secrecy";

const SendMessageSchema = z.object({
  channel: z.enum(["TO_GIFTEE", "TO_SANTA"]),
  body: z.string().trim().min(1).max(1000),
});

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

    const isMember = cabin.members.some((m) => m.uid === authUser.uid);
    if (!isMember) {
      return NextResponse.json({ error: "Not a member" }, { status: 403 });
    }

    if (cabin.status === "OPEN") {
      return NextResponse.json({ toGiftee: [], fromSanta: [] });
    }

    const messages = await AnonymousMessageModel.find({
      cabinId: cabin._id,
      drawRound: cabin.drawRound,
      $or: [{ santaUid: authUser.uid }, { gifteeUid: authUser.uid }],
    })
      .sort({ createdAt: 1 })
      .lean();

    // Mark incoming messages as read
    await AnonymousMessageModel.updateMany(
      {
        cabinId: cabin._id,
        drawRound: cabin.drawRound,
        readByRecipient: false,
        $or: [
          { gifteeUid: authUser.uid, senderRole: "SANTA" },
          { santaUid: authUser.uid, senderRole: "GIFTEE" },
        ],
      },
      { $set: { readByRecipient: true } }
    );

    const payload = serializeAnonymousMail(
      messages as unknown as RawAnonymousMessage[],
      authUser.uid,
      cabin.status === "REVEALED"
    );

    return NextResponse.json(payload);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuthRequest(request);
    await connectDB();

    const { id } = await context.params;
    const parsed = SendMessageSchema.parse(await request.json());

    const cabin = await CabinModel.findById(id).lean();
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    if (cabin.status === "OPEN") {
      return NextResponse.json(
        { error: "Secret Santa Mail unlocks once matches are drawn!" },
        { status: 409 }
      );
    }

    let santaUid: string;
    let gifteeUid: string;
    let senderRole: "SANTA" | "GIFTEE";

    if (parsed.channel === "TO_GIFTEE") {
      const myAssignment = cabin.assignments.find(
        (a) => a.santaUid === authUser.uid
      );
      if (!myAssignment) {
        return NextResponse.json({ error: "No giftee assigned" }, { status: 404 });
      }
      santaUid = authUser.uid;
      gifteeUid = myAssignment.gifteeUid;
      senderRole = "SANTA";
    } else {
      const incoming = cabin.assignments.find(
        (a) => a.gifteeUid === authUser.uid
      );
      if (!incoming) {
        return NextResponse.json({ error: "No Secret Santa assigned" }, { status: 404 });
      }
      santaUid = incoming.santaUid;
      gifteeUid = authUser.uid;
      senderRole = "GIFTEE";
    }

    const created = await AnonymousMessageModel.create({
      cabinId: cabin._id,
      drawRound: cabin.drawRound,
      santaUid,
      gifteeUid,
      senderRole,
      body: parsed.body,
      readByRecipient: false,
    });

    return NextResponse.json(
      {
        message: {
          id: String(created._id),
          senderRole: created.senderRole,
          isMine: true,
          body: created.body,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
