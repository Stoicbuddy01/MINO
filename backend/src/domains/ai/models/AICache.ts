import { Schema, model, Document } from 'mongoose';

export interface IAICache extends Document {
  hash: string;
  suggestion: string;
  createdAt: Date;
}

const aiCacheSchema = new Schema<IAICache>(
  {
    hash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    suggestion: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: '7d', // Auto-expire after 7 days
    },
  }
);

export const AICache = model<IAICache>('AICache', aiCacheSchema);
export default AICache;
