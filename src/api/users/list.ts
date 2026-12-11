import { apiClient } from '#/lib/server/api-client'
import { getValidatedApiResponse } from '#/utils/get-validated-response'
import { createPaginatedResponseSchema } from '#/utils/zod-common/paginated-response-schema'
import { requiredStringSchema } from '#/utils/zod-common/required-string-schema'
import { apiListParamsSchema } from '#/utils/zod-common/api-list-params-schema'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import z from 'zod'

const userListSchema = createPaginatedResponseSchema(
  z.object({
    id: z.number().positive(),
    firstName: requiredStringSchema('first name'),
    lastName: requiredStringSchema('last name'),
    email: requiredStringSchema('email'),
    phone: requiredStringSchema('phone'),
    status: requiredStringSchema('status'),
    createdAt: requiredStringSchema('created at'),
    updatedAt: requiredStringSchema('updated at'),
  }),
)

export type User = z.infer<typeof userListSchema>['data'][number]

export const getUsersFn = createServerFn()
  .validator(apiListParamsSchema)
  .handler(async ({ data }) => {
    return getValidatedApiResponse({
      apiFn: apiClient.get('/users', {
        params: { page: data.page, limit: data.size, q: data.q, sort: data.sort },
      }),
      schema: userListSchema,
    })
  })

export function usersListQueryOptions() {
  return queryOptions({
    queryFn: () => getUsersFn({ data: {} }),
    queryKey: ['users'],
  })
}

export function useUsers() {
  const getUsers = useServerFn(getUsersFn)

  const { data, isLoading, error } = useQuery({
    ...usersListQueryOptions(),
    queryFn: () => getUsers({ data: {} }),
  })

  return {
    users: data,
    isLoadingUsers: isLoading,
    error,
  }
}
