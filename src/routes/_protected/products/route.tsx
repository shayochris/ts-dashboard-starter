import { createFileRoute } from '@tanstack/react-router'
import * as Table from '#/components/table/index'
import { createColumnHelper } from '@tanstack/react-table'
import { getProductsFn, productsQueryOptions } from '#/api/products/list'
import type { Product } from '#/api/products/list'
import { useServerTable } from '#/hooks/use-server-table'
import { useServerFn } from '@tanstack/react-start'
import { StandardTable } from '#/components/table/standard-table'

export const Route = createFileRoute('/_protected/products')({
  component: RouteComponent,
})

const columnHelper = createColumnHelper<Product>()

const columns = [
  Table.createSelectionColumn<Product>(),
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('sku', { header: 'Sku' }),
  columnHelper.accessor('unitOfMeasure', { header: 'Unit Of Measure' }),
  columnHelper.accessor('buyingPrice', {
    header: 'Buying Price',
    cell: (data) => {
      const row = data.row.original.buyingPrice
      return <span>{row.toLocaleString()}</span>
    },
  }),
  columnHelper.accessor('sellingPrice', {
    header: 'Selling Price',
    cell: (data) => {
      const row = data.row.original.sellingPrice
      return <span>{row.toLocaleString()}</span>
    },
  }),
  columnHelper.accessor('createdAt', {
    header: 'Created At',
  }),
]

function RouteComponent() {
  const getProducts = useServerFn(getProductsFn)
  const { table, query } = useServerTable({
    queryKey: [...productsQueryOptions().queryKey],
    queryFn: () => getProducts({ data: {} }),
    columns,
  })
  return <StandardTable table={table} query={query} />
}
