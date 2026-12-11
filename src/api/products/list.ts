import { apiClient } from '#/lib/server/api-client'
import { getValidatedApiResponse } from '#/utils/get-validated-response'
import { apiListParamsSchema } from '#/utils/zod-common/api-list-params-schema'
import { createPaginatedResponseSchema } from '#/utils/zod-common/paginated-response-schema'
import { positiveNumberSchema } from '#/utils/zod-common/positive-number-schema'
import { requiredStringSchema } from '#/utils/zod-common/required-string-schema'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import z from 'zod'

export const productsListSchema = createPaginatedResponseSchema(
  z.object({
    id: positiveNumberSchema('product id'),
    name: requiredStringSchema('product name'),
    sku: requiredStringSchema('sku'),
    unitOfMeasure: requiredStringSchema('unit of measure'),
    buyingPrice: positiveNumberSchema('buying price'),
    sellingPrice: positiveNumberSchema('selling price'),
    category: requiredStringSchema('category'),
    createdAt: requiredStringSchema('createdAt'),
  }),
)

export type Product = z.infer<typeof productsListSchema>['data'][number]

export const getProductsFn = createServerFn()
  .validator(apiListParamsSchema)
  .handler(async ({ data }) => {
    const { page, sort, size, q } = data
    return getValidatedApiResponse({
      apiFn: () =>
        apiClient.get('/products', {
          params: { page, sort, q, limit: size },
        }),
      schema: productsListSchema,
    })
  })

export function productsQueryOptions() {
  return queryOptions({
    queryKey: ['products'],
    queryFn: () => getProductsFn({ data: {} }),
  })
}

export function useGetProducts() {
  const getProducts = useServerFn(getProductsFn)
  const { data, isLoading, error } = useQuery({
    ...productsQueryOptions(),
    queryFn: () => getProducts({ data: {} }),
  })

  return {
    products: data,
    isLoadingProducts: isLoading,
    error,
  }
}
