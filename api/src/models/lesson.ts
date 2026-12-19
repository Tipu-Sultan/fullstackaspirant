import { Schema, model } from 'mongoose'

const schema = new Schema({
  slug: { type: String, required: true, unique: true, maxlength: 100, match: /^[a-z0-9-]+$/ },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  topic: { type: String, required: true, trim: true, maxlength: 60 },
  summary: { type: String, required: true, maxlength: 500 },
  body: { type: [String], validate: (value: string[]) => value.length > 0 },
  document: { type: Schema.Types.Mixed, default: null },
  deletedAt: { type: Date, default: null },
  history: { type: [Schema.Types.Mixed], default: [], select: false },
  published: { type: Boolean, default: false }
}, { timestamps: true, strict: 'throw' })

schema.index({ published: 1, topic: 1, createdAt: -1 })
schema.index({ published: 1, createdAt: -1 })
export const Lesson = model('Lesson', schema)
