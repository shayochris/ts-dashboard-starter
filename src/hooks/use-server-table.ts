import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import type {
  ColumnDef,
  PaginationState,
  RowSelectionState,
  SortingState,
  Updater,
  VisibilityState,
} from '@tanstack/react-table'

import type { TableQuery } from '#/hooks/use-client-table'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { ApiListParams } from '#/utils/zod-common/api-list-params-schema'

export type ServerTableParams = {
  q?: string
  sort?: string
  page?: number
  size?: number
}

export type ServerTableResponse<TData> = {
  data: TData[]
  meta?: { currentPage: number; totalItems: number; totalPages: number }
}

type UseServerTableOptions<TData> = {
  queryKey: string[]
  queryFn: (params: ServerTableParams) => Promise<ServerTableResponse<TData>>
  columns: ColumnDef<TData, any>[]
  initialPageSize?: number
  initialColumnVisibility?: VisibilityState
}

const NO_ROWS: any[] = []

// "firstName,desc" -> [{ id: 'firstName', desc: true }]
function parseSort(sort: string | undefined): SortingState {
  if (!sort) return []
  const [id, dir] = sort.split(',')
  return [{ id, desc: dir === 'desc' }]
}

// [{ id: 'firstName', desc: true }] -> "firstName,desc"
function toSortParam(sorting: SortingState): string | undefined {
  if (sorting.length === 0) return undefined
  const s = sorting[0]
  return `${s.id},${s.desc ? 'desc' : 'asc'}`
}

export function useServerTable<TData extends { id: string | number }>({
  queryKey,
  queryFn,
  columns,
  initialPageSize = 10,
  initialColumnVisibility,
}: UseServerTableOptions<TData>) {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  const search = useSearch({ strict: false }) as ApiListParams
  const navigate = useNavigate()

  // Search text and sorting live in the URL (?q=john&sort=firstName,desc)
  const globalFilter = search.q ?? ''
  const sorting = parseSort(search.sort)

  const setSearch = (patch: Partial<ApiListParams>) =>
    navigate({
      to: '.',
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
    })

  // NEW: the "shopping cart" → { "1": {…product 1…}, "25": {…product 25…} }
  // Keeps the FULL row of everything ticked, even after you leave its page.
  const [selectedById, setSelectedById] = useState<Record<string, TData>>({})

  // NEW: TanStack only needs the ids, so build { "1": true, "25": true } from the cart
  const rowSelection: RowSelectionState = {}
  for (const id of Object.keys(selectedById)) {
    rowSelection[id] = true
  }

  // Pagination lives in the URL (?page=5&size=20), not in React state.
  const pagination: PaginationState = {
    pageIndex: (search.page ?? 1) - 1,
    pageSize: search.size ?? initialPageSize,
  }

  const onPaginationChange = (updater: Updater<PaginationState>) => {
    const next = typeof updater === 'function' ? updater(pagination) : updater
    setSearch({ page: next.pageIndex + 1, size: next.pageSize })
  }

  const params: ServerTableParams = {
    q: search.q,
    sort: search.sort,
    page: pagination.pageIndex + 1,
    size: pagination.pageSize,
  }

  const query = useQuery({
    queryKey: [...queryKey, params],
    queryFn: () => queryFn(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

  const rows: TData[] = query.data?.data ?? NO_ROWS

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter, pagination, rowSelection }, // NEW: rowSelection
    // One navigate per change: update the param AND reset to page 1 together
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater
      setSearch({ sort: toSortParam(next), page: undefined })
    },
    onGlobalFilterChange: (updater) => {
      const next: string =
        typeof updater === 'function' ? updater(globalFilter) : updater
      setSearch({ q: next || undefined, page: undefined })
    },
    onPaginationChange,
    // NEW: runs whenever a checkbox is ticked or unticked
    onRowSelectionChange: (updater) => {
      // 1. Work out the new { id: true } list. `updater` may be a value or a function (see Milestone 7)
      const nextSelection =
        typeof updater === 'function' ? updater(rowSelection) : updater

      // 2. Rebuild the cart from it
      const nextCart: Record<string, TData> = {}
      for (const [id, isSelected] of Object.entries(nextSelection)) {
        if (!isSelected) continue

        // Already in the cart (e.g. picked on another page)? Keep that copy.
        // Newly ticked? It's on THIS page right now, so find it in `rows`.
        const row =
          id in selectedById
            ? selectedById[id]
            : rows.find((r) => String(r.id) === id)
        if (row) nextCart[id] = row // never put `undefined` in the cart (it would crash the export)
      }

      setSelectedById(nextCart)
    },

    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualFiltering: true,
    manualPagination: true,
    pageCount: query.data?.meta?.totalPages ?? 0,
    getRowId: (row) => String(row.id),
    initialState: { columnVisibility: initialColumnVisibility },
  })

  const tableQuery: TableQuery<TData> = {
    items: rows,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error,
    selectedRows: Object.values(selectedById), // NEW: everything in the cart, from every page
  }

  return { table, query: tableQuery }
}
