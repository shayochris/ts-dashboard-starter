import z from 'zod'

export function positiveNumberSchema(label: string) {
  return z
    .number()
    .nonnegative({ message: `${label} must be a positive number` })
}
