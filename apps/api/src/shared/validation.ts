import type { z } from 'zod'

export const rejectUnknownFields: z.core.$ZodErrorMap = (issue) => {
  if (issue.code === 'unrecognized_keys') {
    return `Campo no permitido: ${issue.keys.join(', ')}`
  }
  return undefined
}
