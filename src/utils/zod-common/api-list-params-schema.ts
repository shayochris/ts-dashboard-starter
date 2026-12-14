import z from 'zod'

export const apiListParamsSchema = z.object({
  page: z.number().int().positive().catch(1).optional(),
  size: z.number().int().positive().catch(10).optional(),
  q: z.string().optional(),
  sort: z.string().optional(),
})

export type ApiListParams = z.infer<typeof apiListParamsSchema>
