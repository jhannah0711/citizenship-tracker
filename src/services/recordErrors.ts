export class RecordError extends Error {
  readonly code: 'invalidRecord' | 'missingRecord' | 'conflict' | 'residenceConflict'

  constructor(code: RecordError['code'], message: string) {
    super(message)
    this.code = code
  }
}

export function readErrorKey(error: unknown, fallback: string) {
  return error instanceof RecordError ? `records.${error.code}` : fallback
}
