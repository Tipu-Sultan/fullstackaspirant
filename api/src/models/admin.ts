import { model, Schema } from 'mongoose'

export const AdminToken = model('AdminToken', new Schema({
  digest: { type: String, unique: true, required: true },
  kind: { type: String, enum: ['challenge', 'session'], required: true },
  proof: String,
  attempts: { type: Number, default: 0 },
  lastSeen: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true }))
