import { Schema, model, Document } from 'mongoose';
import type { PieEvent } from '../types/pie-events.types';

export interface IPieDeadLetterDocument extends Document {
  eventId?: string;
  eventType: string;
  candidateId: string;
  sourceModule: string;
  event: PieEvent;
  errorReason: string;
  attempts: number;
  createdAt: Date;
}

const pieDeadLetterSchema = new Schema<IPieDeadLetterDocument>(
  {
    eventId: { type: String, index: true },
    eventType: { type: String, required: true, index: true },
    candidateId: { type: String, required: true, index: true },
    sourceModule: { type: String, required: true },
    event: { type: Schema.Types.Mixed, required: true },
    errorReason: { type: String, required: true },
    attempts: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const PieDeadLetterModel = model<IPieDeadLetterDocument>(
  'PieDeadLetter',
  pieDeadLetterSchema
);
