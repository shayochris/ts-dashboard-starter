import * as StdTable from '#/components/table/index.ts'
import type { Table } from '@tanstack/react-table'
import type { TableQuery } from '#/hooks/use-client-table'

export function StandardTable({
  table,
  query,
}: {
  table: Table<any>
  query: TableQuery<any>
}) {
  return (
    <StdTable.Root table={table} query={query}>
      <StdTable.Header>
        <StdTable.Search />
        <StdTable.BulkActions />
      </StdTable.Header>
      <StdTable.Content />
      <StdTable.Footer>
        <StdTable.PageSize />
        <StdTable.SelectedCount />
        <StdTable.Pagination />
      </StdTable.Footer>
    </StdTable.Root>
  )
}
