import { getUsersFn } from '#/api/users/list'
import type { User } from '#/api/users/list'
import { createFileRoute } from '@tanstack/react-router'
import { createColumnHelper } from '@tanstack/react-table'
import * as Table from '#/components/table/index.ts'
import { useServerTable } from '#/hooks/use-server-table'
import { useServerFn } from '@tanstack/react-start'
import { apiListParamsSchema } from '#/utils/zod-common/api-list-params-schema'
import { StandardTable } from '#/components/table/standard-table'

export const Route = createFileRoute('/_protected/home')({
  component: RouteComponent,
  validateSearch: apiListParamsSchema,
})

const columnHelper = createColumnHelper<User>()

const columns = [
  Table.createSelectionColumn<User>(),
  columnHelper.accessor('firstName', { header: 'First name' }),
  columnHelper.accessor('lastName', { header: 'Last name' }),
  columnHelper.accessor('email', { header: 'Email' }),
  columnHelper.accessor('phone', { header: 'Phone' }),
  columnHelper.accessor('status', { header: 'Status' }),
  columnHelper.accessor('createdAt', { header: 'CreatedAt' }),
]

function RouteComponent() {
  const getUsers = useServerFn(getUsersFn)

  const { table, query } = useServerTable({
    queryFn: (params) => getUsers({ data: params }),
    queryKey: ['users'],
    columns,
  })

  return <StandardTable table={table} query={query} />
}
