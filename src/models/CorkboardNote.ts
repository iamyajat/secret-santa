import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CorkboardNoteSchema = new Schema(
  {
    cabinId: {
      type: Schema.Types.ObjectId,
      ref: "Cabin",
      required: true,
      index: true,
    },
    authorUid: { type: String, required: true },
    authorNickname: { type: String, required: true },
    authorCritterId: { type: String, required: true },
    body: { type: String, required: true, maxlength: 280 },
    color: {
      type: String,
      enum: ["cream", "blush", "mint", "honey"],
      default: "cream",
    },
    tiltDeg: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type CorkboardNoteDoc = InferSchemaType<typeof CorkboardNoteSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CorkboardNoteModel: Model<CorkboardNoteDoc> =
  (mongoose.models.CorkboardNote as Model<CorkboardNoteDoc>) ||
  mongoose.model<CorkboardNoteDoc>("CorkboardNote", CorkboardNoteSchema);
