import { Schema, model } from 'mongoose';

const messageSchema = new Schema(
  {
    from: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Acelera la búsqueda del historial entre dos usuarios
messageSchema.index({ from: 1, to: 1, createdAt: 1 });

// Al convertir a JSON: ObjectIds como texto y sin __v
messageSchema.set('toJSON', { versionKey: false, flattenObjectIds: true });

export const Message = model('Message', messageSchema);
