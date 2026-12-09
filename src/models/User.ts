import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { DEFAULT_CRITTER_ID } from "@/lib/critters";

const UserSchema = new Schema(
  {
    uid: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: "" },
    displayName: { type: String, required: true },
    photoURL: { type: String, default: "" },
    defaultCritterId: { type: String, default: DEFAULT_CRITTER_ID },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UserModel: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) ||
  mongoose.model<UserDoc>("User", UserSchema);
