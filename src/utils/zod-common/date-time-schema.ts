import z from 'zod'

export function dateTimeSchema(label: string) {
  return z.date({ message: `${label} must be a valid date time` })
}
