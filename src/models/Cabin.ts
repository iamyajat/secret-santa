import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { DEFAULT_CRITTER_ID } from "@/lib/critters";

const WishlistItemSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, maxlength: 140 },
    url: { type: String, default: "", maxlength: 500 },
    priceHint: { type: String, default: "", maxlength: 40 },
    priority: {
      type: String,
      enum: ["DREAM", "LOVE", "NICE"],
      default: "LOVE",
    },
  },
  { _id: false }
);

const WishlistPromptSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "", maxlength: 300 },
  },
  { _id: false }
);

const WishlistSchema = new Schema(
  {
    items: { type: [WishlistItemSchema], default: [] },
    likes: { type: String, default: "", maxlength: 500 },
    dislikes: { type: String, default: "", maxlength: 500 },
    sizes: { type: String, default: "", maxlength: 200 },
    prompts: { type: [WishlistPromptSchema], default: [] },
    updatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const MemberSchema = new Schema(
  {
    uid: { type: String, required: true },
    nickname: { type: String, required: true, maxlength: 40 },
    critterId: { type: String, default: DEFAULT_CRITTER_ID },
    polaroidTint: { type: String, default: "#FFFDF8" },
    joinedAt: { type: Date, default: Date.now },
    wishlist: { type: WishlistSchema, default: () => ({}) },
  },
  { _id: false }
);

const ExclusionSchema = new Schema(
  {
    memberA: { type: String, required: true },
    memberB: { type: String, required: true },
    mutual: { type: Boolean, default: true },
  },
  { _id: false }
);

const AssignmentSchema = new Schema(
  {
    santaUid: { type: String, required: true },
    gifteeUid: { type: String, required: true },
    revealedAt: { type: Date, default: null },
    giftStatus: {
      type: String,
      enum: ["IDEA", "BOUGHT", "WRAPPED", "DELIVERED"],
      default: "IDEA",
    },
    giftNote: { type: String, default: "", maxlength: 200 },
  },
  { _id: false }
);

const CabinSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    name: { type: String, required: true, maxlength: 80 },
    leaderUid: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["OPEN", "LOCKED", "REVEALED"],
      default: "OPEN",
    },
    rules: {
      budget: { type: String, default: "$20 max" },
      currency: { type: String, default: "USD" },
      theme: { type: String, default: "Cozy & Quirky!" },
      exchangeDate: { type: Date, default: null },
      notes: { type: String, default: "", maxlength: 600 },
    },
    members: { type: [MemberSchema], default: [] },
    exclusions: { type: [ExclusionSchema], default: [] },
    assignments: { type: [AssignmentSchema], default: [] },
    drawRound: { type: Number, default: 0 },
    lockedAt: { type: Date, default: null },
    revealedAllAt: { type: Date, default: null },
  },
  { timestamps: true }
);

CabinSchema.index({ "members.uid": 1 });

export type CabinDoc = InferSchemaType<typeof CabinSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CabinModel: Model<CabinDoc> =
  (mongoose.models.Cabin as Model<CabinDoc>) ||
  mongoose.model<CabinDoc>("Cabin", CabinSchema);
