import { studioRequest } from './actions'

// Scope private cache entries to one mounted dashboard, including in-flight reads.
export function createPostCache() {
  const reads = new Map<string, ReturnType<typeof studioRequest>>()
  return {
    clear() { reads.clear() },
    read(path: string) {
      const existing = reads.get(path)
      if (existing) return existing
      const request = studioRequest(path)
      reads.set(path, request)
      const remove = () => { if (reads.get(path) === request) reads.delete(path) }
      request.then(response => { if (response.error) remove() }, remove)
      if (reads.size > 32) reads.delete(reads.keys().next().value!)
      return request
    }
  }
}
