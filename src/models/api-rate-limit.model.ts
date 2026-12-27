import mongoose, { Document, Schema } from "mongoose";

interface IApiRateLimit extends Document<string> {
  count: number;
  expiresAt: Date;
}

const apiRateLimitSchema = new Schema<IApiRateLimit>(
  {
    _id: { type: String },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
);

apiRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ApiRateLimit =
  (mongoose.models.ApiRateLimit as mongoose.Model<IApiRateLimit> | undefined) ??
  mongoose.model<IApiRateLimit>("ApiRateLimit", apiRateLimitSchema);
