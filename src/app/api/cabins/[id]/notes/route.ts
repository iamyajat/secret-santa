import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { verifyAuthRequest } from "@/lib/firebase-admin";
import { handleApiError } from "@/lib/api-helpers";
import { CabinModel } from "@/models/Cabin";
import { CorkboardNoteModel } from "@/models/CorkboardNote";

const NoteSchema = z.object({
  body: z.string().trim().min(1).max(280),
  color: z.enum(["cream", "blush", "mint", "honey"]).default("cream"),
});

export async function POST(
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

    const member = cabin.members.find((m) => m.uid === authUser.uid);
    if (!member) {
      return NextResponse.json({ error: "Not a member" }, { status: 403 });
    }

    const parsed = NoteSchema.parse(await request.json());
    const tiltDeg = Math.round((Math.random() * 6 - 3) * 10) / 10;

    const note = await CorkboardNoteModel.create({
      cabinId: cabin._id,
      authorUid: member.uid,
      authorNickname: member.nickname,
      authorCritterId: member.critterId,
      body: parsed.body,
      color: parsed.color,
      tiltDeg,
    });

    return NextResponse.json(
      {
        note: {
          id: String(note._id),
          authorUid: note.authorUid,
          authorNickname: note.authorNickname,
          authorCritterId: note.authorCritterId,
          body: note.body,
          color: note.color,
          tiltDeg: note.tiltDeg,
          createdAt: note.createdAt,
        },
      },
      { status: 201 }
    );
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
    const noteId = url.searchParams.get("noteId");
    if (!noteId) {
      return NextResponse.json({ error: "noteId required" }, { status: 400 });
    }

    const cabin = await CabinModel.findById(id).lean();
    if (!cabin) {
      return NextResponse.json({ error: "Cabin not found" }, { status: 404 });
    }

    const note = await CorkboardNoteModel.findById(noteId);
    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    if (note.authorUid !== authUser.uid && cabin.leaderUid !== authUser.uid) {
      return NextResponse.json({ error: "Cannot delete another friend's note" }, { status: 403 });
    }

    await note.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
