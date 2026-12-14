import { z } from 'zod'

export function createPaginatedResponseSchema<TSchema extends z.ZodType>(
  schema: TSchema,
) {
  return z.object({
    data: z.array(schema),
    meta: z.object({
      currentPage: z.number().positive(),
      totalItems: z.number().nonnegative(),
      itemsPerPage: z.number().positive(),
      totalPages: z.number().nonnegative(),
    }),
  })
}
