import mongoose, { Schema, model, Document } from 'mongoose';

export interface IAIUsage extends Document {
  userId: mongoose.Types.ObjectId;
  feature: string;
  date: string; // YYYY-MM-DD format
  count: number;
  createdAt: Date;
  updatedAt: Date;
}

const aiUsageSchema = new Schema<IAIUsage>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    feature: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    count: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index to guarantee atomic uniqueness and fast query lookup
aiUsageSchema.index({ userId: 1, feature: 1, date: 1 }, { unique: true });

export const AIUsage = model<IAIUsage>('AIUsage', aiUsageSchema);
export default AIUsage;
