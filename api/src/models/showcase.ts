import { model, Schema } from 'mongoose'

export const kinds = ['projects', 'youtube', 'instagram'] as const
export type Kind = typeof kinds[number]

const schema = new Schema({
  kind: { type: String, enum: kinds, required: true },
  seedKey: { type: String, unique: true, sparse: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, default: '', maxlength: 600 },
  stack: { type: String, default: '', maxlength: 200 },
  url: { type: String, default: '', maxlength: 512 },
  published: { type: Boolean, default: false },
  removed: { type: Boolean, default: false }
}, { timestamps: true, strict: 'throw' })

schema.index({ kind: 1, removed: 1, published: 1, createdAt: -1 })
export const Showcase = model('Showcase', schema)
