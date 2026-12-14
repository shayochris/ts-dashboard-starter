import z from 'zod'

export function positiveNumberSchema(label: string) {
  return z
    .number()
    .int()
    .positive({ message: `${label} must be a positive number` })
}
