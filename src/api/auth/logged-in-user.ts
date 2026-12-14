import { SESSION_COOKIE } from '#/api/auth/login'
import { apiClient } from '#/lib/server/api-client'
import { getSessionStore } from '#/lib/storage'
import { getValidatedApiResponse } from '#/utils/get-validated-response'
import { requiredStringSchema } from '#/utils/zod-common/required-string-schema'
import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import { getCookie } from '@tanstack/react-start/server'
import { z } from 'zod'

const loggedInUserSchema = z.object({
  id: z.number(),
  firstName: requiredStringSchema('first name'),
  lastName: requiredStringSchema('last name'),
  email: requiredStringSchema('email'),
  phone: requiredStringSchema('phone'),
})

export type UserProfile = z.infer<typeof loggedInUserSchema>

export const getLoggedInUser = createServerFn({ method: 'GET' }).handler(
  async () => {
    const sessionId = getCookie(SESSION_COOKIE)

    if (!sessionId) return null

    const sessionData = await getSessionStore().get(sessionId)

    if (!sessionData) return null

    try {
      return await getValidatedApiResponse({
        apiFn: apiClient.get(`/users/${sessionData.userId}`),
        schema: loggedInUserSchema,
      })
    } catch {
      return null
    }
  },
)

export function loggedInUserQueryOptions() {
  return queryOptions({
    queryKey: ['logged-in-user'],
    queryFn: getLoggedInUser,
  })
}
