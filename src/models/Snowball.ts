import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SnowballSchema = new Schema(
  {
    cabinId: {
      type: Schema.Types.ObjectId,
      ref: "Cabin",
      required: true,
      index: true,
    },
    fromUid: { type: String, required: true },
    fromNickname: { type: String, required: true },
    toUid: { type: String, required: true, index: true },
    toNickname: { type: String, required: true },
    seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type SnowballDoc = InferSchemaType<typeof SnowballSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SnowballModel: Model<SnowballDoc> =
  (mongoose.models.Snowball as Model<SnowballDoc>) ||
  mongoose.model<SnowballDoc>("Snowball", SnowballSchema);
