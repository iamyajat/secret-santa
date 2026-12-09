import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AnonymousMessageSchema = new Schema(
  {
    cabinId: {
      type: Schema.Types.ObjectId,
      ref: "Cabin",
      required: true,
      index: true,
    },
    drawRound: { type: Number, required: true, default: 1 },
    santaUid: { type: String, required: true, index: true },
    gifteeUid: { type: String, required: true, index: true },
    senderRole: {
      type: String,
      enum: ["SANTA", "GIFTEE"],
      required: true,
    },
    body: { type: String, required: true, maxlength: 1000 },
    readByRecipient: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AnonymousMessageSchema.index({ cabinId: 1, drawRound: 1, santaUid: 1 });
AnonymousMessageSchema.index({ cabinId: 1, drawRound: 1, gifteeUid: 1 });

export type AnonymousMessageDoc = InferSchemaType<
  typeof AnonymousMessageSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const AnonymousMessageModel: Model<AnonymousMessageDoc> =
  (mongoose.models.AnonymousMessage as Model<AnonymousMessageDoc>) ||
  mongoose.model<AnonymousMessageDoc>(
    "AnonymousMessage",
    AnonymousMessageSchema
  );
