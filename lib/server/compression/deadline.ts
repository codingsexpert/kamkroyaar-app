export function createDeadline(timeoutMs: number) {
  return Date.now() + timeoutMs
}

export function ensureDeadline(deadlineAt: number, message: string) {
  if (Date.now() > deadlineAt) {
    throw new Error(message)
  }
}
