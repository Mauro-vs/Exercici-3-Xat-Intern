import { Schema, model } from 'mongoose';

// Archivo adjunto (imagen, PDF, etc.). _id: false → es parte del mensaje, no un documento aparte
const attachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
  },
  { _id: false }
);

const messageSchema = new Schema(
  {
    from: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    // to: null → mensaje del chat general
    to: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    attachment: { type: attachmentSchema, default: null },
    seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Un mensaje necesita texto, un adjunto o las dos cosas
messageSchema.pre('validate', function () {
  if (!this.text && !this.attachment) {
    this.invalidate('text', 'El mensaje no puede estar vacío');
  }
});

// Aceleran el historial privado y el del general
messageSchema.index({ from: 1, to: 1, createdAt: 1 });
messageSchema.index({ to: 1, createdAt: 1 });

// Al convertir a JSON: ObjectIds como texto y sin __v
messageSchema.set('toJSON', { versionKey: false, flattenObjectIds: true });

export const Message = model('Message', messageSchema);
