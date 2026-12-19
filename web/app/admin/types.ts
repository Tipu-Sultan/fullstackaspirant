import type { Lesson } from '../data'

export type Snapshot = Lesson & { published: boolean, updatedAt?: string }
export type Post = Snapshot & {
  _id: string
  __v: number
  deletedAt?: string
  history?: Snapshot[]
}
export type Overview = {
  items: Omit<Post, 'body'>[]
  total: number
  live: number
  drafts: number
  trash: number
  limit: number
}
export type Row = Overview['items'][number]
