import { z } from 'zod'

export const MAX_INT = 2147483647

export const rejectUnknownFields: z.core.$ZodErrorMap = (issue) => {
  if (issue.code === 'unrecognized_keys') {
    return `Campo no permitido: ${issue.keys.join(', ')}`
  }
  return undefined
}

export function idField(message: string) {
  return z
    .number({ error: message })
    .int({ error: message })
    .positive({ error: message })
    .max(MAX_INT, { error: message })
}

export function idParam(message: string) {
  return z.coerce
    .number({ error: message })
    .int({ error: message })
    .positive({ error: message })
    .max(MAX_INT, { error: message })
}

export function likePattern(text: string) {
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`
}
