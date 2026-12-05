// Adapted from Shadcn UI Kit "tables19" (people directory): segment toggles, search, filters,
// sortable columns, row selection with bulk actions, clickable rows, numbered pagination.
import * as React from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type RowSelectionState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ExternalLink,
  Inbox,
  ListFilter,
  MoreHorizontal,
  Pencil,
  Search,
  Star,
  Trash2,
  Undo2,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { type Job, type Status, EMPLOYMENT_TYPES, LABELS, LANG_NAMES_ZH, missing } from "@/lib/jobs"
import { type Key, useI18n } from "@/lib/i18n"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Segment = Status | "all"
type ColumnMeta = { className?: string }

const segmentKeys = { inbox: "segInbox", saved: "segSaved", all: "segAll" } as const

const ariaSort = (sorted: false | "asc" | "desc") =>
  sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined

function pageItems(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, "gap", total]
  if (current >= total - 3) return [1, "gap", total - 4, total - 3, total - 2, total - 1, total]
  return [1, "gap", current - 1, current, current + 1, "gap", total]
}

function SortHeader({ label, sorted, onClick }: { label: string; sorted: false | "asc" | "desc"; onClick: () => void }) {
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown
  return (
    <Button variant="ghost" size="sm" className="-ms-2.5" onClick={onClick}>
      {label}
      <Icon className={cn(!sorted && "text-muted-foreground")} />
    </Button>
  )
}

function LanguageBadges({ job }: { job: Job }) {
  const { lang } = useI18n()
  // Required first, then "nice to have", then languages the post only mentions.
  const order = { required: 0, nice: 1, mentioned: 2 } as const
  const shown = [...job.languages].sort((a, b) => order[a.need] - order[b.need])
  if (!shown.length) return <span className="text-muted-foreground">—</span>
  // At most three in the table so rows stay one height; the rest are named in the "+N" badge's tooltip and in the job.
  const name = (n: string) => (lang === "zh" ? LANG_NAMES_ZH[n] ?? n : n)
  const rest = shown.slice(3)
  return (
    <div className="flex max-w-80 flex-wrap gap-1">
      {shown.slice(0, 3).map((l) => (
        <Badge
          key={l.name}
          variant={l.need === "required" ? "outline" : "secondary"}
          className={l.need === "mentioned" ? "text-muted-foreground bg-transparent" : undefined}
          title={LABELS[lang][l.need]}
        >
          {lang === "zh" ? LANG_NAMES_ZH[l.name] ?? l.name : l.name}
          {l.need !== "required" ? ` · ${LABELS[lang][l.need]}` : ""}
        </Badge>
      ))}
      {rest.length > 0 && (
        <Badge variant="outline" className="text-muted-foreground" title={rest.map((l) => `${name(l.name)} (${LABELS[lang][l.need]})`).join(", ")}>
          +{rest.length}
        </Badge>
      )}
    </div>
  )
}

/** A job fits if you speak every language it requires ("nice to have" never rules a job out). */
const fitsLanguages = (j: Job, spoken: string[]) => j.languages.every((l) => l.need !== "required" || spoken.includes(l.name))

// Always offered, so you can tick the languages you speak even if no saved job mentions them yet.
const COMMON_LANGS = ["English", "Chinese", "Spanish", "French", "German", "Polish"]
const SPOKEN_KEY = "jd-collector.spoken"
function loadSpoken(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SPOKEN_KEY) || "[]")
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []
  } catch {
    return []
  }
}

export function JobsTable({
  jobs,
  segment,
  onSegmentChange,
  onOpen,
  onSetStatus,
  onRemove,
}: {
  jobs: Job[]
  segment: Segment
  onSegmentChange: (s: Segment) => void
  onOpen: (job: Job) => void
  onSetStatus: (ids: string[], status: Status) => void
  onRemove: (ids: string[]) => void
}) {
  const [type, setType] = React.useState("any")
  const { t, lang } = useI18n()
  const [spoken, setSpokenState] = React.useState<string[]>(loadSpoken)
  const setSpoken = (next: string[]) => {
    setSpokenState(next)
    try {
      localStorage.setItem(SPOKEN_KEY, JSON.stringify(next))
    } catch {
      /* storage unavailable */
    }
  }
  const [search, setSearch] = React.useState("")
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "capturedAt", desc: true }])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })

  const columnFilters = React.useMemo<ColumnFiltersState>(() => {
    const list: ColumnFiltersState = []
    if (segment !== "all") list.push({ id: "status", value: segment })
    if (type !== "any") list.push({ id: "employmentType", value: type })
    if (spoken.length) list.push({ id: "languages", value: spoken })
    return list
  }, [segment, type, spoken])

  const activeFilterCount = (type !== "any" ? 1 : 0) + (spoken.length ? 1 : 0)
  // Every language that appears in your jobs, plus whatever you already ticked.
  const languageOptions = React.useMemo(
    () => [...new Set([...COMMON_LANGS, ...jobs.flatMap((j) => j.languages.map((l) => l.name)), ...spoken])].sort(),
    [jobs, spoken],
  )
  const langName = (n: string) => (lang === "zh" ? LANG_NAMES_ZH[n] ?? n : n)
  const formatDate = (iso: string) => (iso ? new Date(iso).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { month: "short", day: "numeric" }) : "")

  const resetFilters = () => {
    setType("any")
    setSpoken([])
    setSearch("")
  }

  React.useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    setRowSelection({})
  }, [segment, type, spoken, search])

  const columns = React.useMemo<ColumnDef<Job>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        meta: { className: "w-10" },
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label={t("selectAll")}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            onClick={(event) => event.stopPropagation()}
            aria-label={t("select", { title: row.original.title })}
          />
        ),
      },
      {
        accessorKey: "title",
        header: ({ column }) => (
          <SortHeader label={t("colJob")} sorted={column.getIsSorted()} onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />
        ),
        // Takes the spare width, but never less than room for a readable title: other columns give way first.
        meta: { className: "w-full max-w-0 min-w-52" },
        cell: ({ row }) => {
          const j = row.original
          const gaps = j.status === "inbox" ? missing(j) : []
          const where = [j.company, j.location].filter(Boolean).join(" · ") || t("unknownCompany")
          return (
            <div className="flex min-w-0 flex-col gap-1">
              <button
                type="button"
                className="focus-visible:ring-ring/50 truncate rounded-sm text-left font-medium outline-none hover:underline focus-visible:ring-3"
                title={j.title}
                onClick={(e) => {
                  e.stopPropagation()
                  onOpen(j)
                }}
              >
                {j.title || t("noTitle")}
              </button>
              <span className="text-muted-foreground truncate text-xs" title={where}>
                {where}
              </span>
              {/* Phones hide the other columns; the essentials go on one more line. */}
              <span className="text-muted-foreground truncate text-xs sm:hidden">
                {[LABELS[lang][j.employmentType], j.languages.filter((l) => l.need === "required").map((l) => langName(l.name)).join(", ")].filter(Boolean).join(" · ")}
              </span>
              {gaps.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {gaps.map((g) => (
                    <Badge key={g} variant="outline" className="text-muted-foreground">
                      {t(g)}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: "status",
        filterFn: "equals",
      },
      {
        accessorKey: "employmentType",
        header: () => t("colType"),
        filterFn: "equals",
        meta: { className: "hidden sm:table-cell" },
        cell: ({ row }) => <Badge variant="outline">{LABELS[lang][row.original.employmentType]}</Badge>,
      },
      {
        accessorKey: "languages",
        header: () => t("colLangs"),
        enableSorting: false,
        filterFn: (row, _id, value: string[]) => fitsLanguages(row.original, value),
        // Room for a couple of badges per line; more wrap onto the next line.
        meta: { className: "hidden sm:table-cell lg:min-w-44" },
        cell: ({ row }) => <LanguageBadges job={row.original} />,
      },
      {
        accessorKey: "interest",
        header: ({ column }) => (
          <SortHeader label={t("colInterest")} sorted={column.getIsSorted()} onClick={() => column.toggleSorting(column.getIsSorted() !== "desc")} />
        ),
        meta: { className: "hidden md:table-cell" },
        cell: ({ row }) => {
          const n = row.original.interest
          return n ? (
            <span className="flex" title={t(`interest${n}` as Key)} aria-label={t(`interest${n}` as Key)}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className={cn("size-3.5", i <= n ? "fill-amber-400 text-amber-400" : "text-muted-foreground/25")} />
              ))}
            </span>
          ) : null
        },
      },
      {
        accessorKey: "source",
        header: () => t("colSource"),
        meta: { className: "hidden lg:table-cell" },
        // Long site addresses (zhaopin.meituan.com) are cut short so they never squeeze the job titles.
        cell: ({ row }) => <span className="text-muted-foreground block max-w-36 truncate" title={row.original.source}>{row.original.source}</span>,
      },
      {
        accessorKey: "capturedAt",
        header: ({ column }) => (
          <SortHeader label={t("colCaptured")} sorted={column.getIsSorted()} onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />
        ),
        meta: { className: "hidden lg:table-cell" },
        cell: ({ row }) => <span className="text-muted-foreground whitespace-nowrap tabular-nums">{formatDate(row.original.capturedAt)}</span>,
      },
      {
        id: "actions",
        enableSorting: false,
        meta: { className: "w-12 text-right" },
        cell: ({ row }) => {
          const j = row.original
          return (
            <div onClick={(event) => event.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-sm" aria-label={t("actionsFor", { title: j.title })}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="truncate">{j.title}</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => onOpen(j)}>
                    <Pencil />
                    {t("viewEdit")}
                  </DropdownMenuItem>
                  {j.url && (
                    <DropdownMenuItem asChild>
                      <a href={j.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink />
                        {t("openOriginal")}
                      </a>
                    </DropdownMenuItem>
                  )}
                  {j.status === "inbox" ? (
                    <DropdownMenuItem onSelect={() => onSetStatus([j.id], "saved")}>
                      <CircleCheck />
                      {t("markSaved")}
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem onSelect={() => onSetStatus([j.id], "inbox")}>
                      <Undo2 />
                      {t("moveBack")}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => onRemove([j.id])}>
                    <Trash2 />
                    {t("remove")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [onOpen, onSetStatus, onRemove, t, lang],
  )

  const table = useReactTable({
    data: jobs,
    columns,
    getRowId: (row) => row.id,
    state: { sorting, rowSelection, columnFilters, globalFilter: search, pagination, columnVisibility: { status: false } },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _id, value) => {
      const q = String(value).trim().toLowerCase()
      if (!q) return true
      const j = row.original
      return [j.title, j.company, j.location, j.note, j.description].some((f) => (f || "").toLowerCase().includes(q))
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id])
  const filteredCount = table.getFilteredRowModel().rows.length
  // "Mark as checked" acts on exactly the jobs on screen after search and filters, never on hidden ones.
  const visibleInbox = table.getFilteredRowModel().rows.map((r) => r.original).filter((j) => j.status === "inbox")
  const { pageIndex, pageSize } = table.getState().pagination
  const pageCount = Math.max(table.getPageCount(), 1)
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredCount)
  const segmentCount = (value: Segment) => (value === "all" ? jobs.length : jobs.filter((j) => j.status === value).length)
  const inboxCount = segmentCount("inbox")

  const filterSelects = (
    <>
      <Select value={type} onValueChange={setType}>
        <SelectTrigger size="sm" className="w-full sm:w-36" aria-label={t("colType")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">{t("typeAny")}</SelectItem>
          {EMPLOYMENT_TYPES.map((v) => (
            <SelectItem key={v} value={v}>{LABELS[lang][v]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="dark:bg-input/30 w-full justify-between rounded-[min(var(--radius-md),10px)] pr-2 pl-2.5 text-sm font-normal sm:w-auto sm:max-w-56" aria-label={t("iSpeakTitle")}>
            <span className="truncate">{spoken.length ? t("iSpeak", { list: spoken.map(langName).join(lang === "zh" ? "、" : ", ") }) : t("langAny")}</span>
            <ChevronDown data-icon="inline-end" className="text-muted-foreground size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span>{t("iSpeakTitle")}</span>
            <span className="text-muted-foreground text-xs font-normal">{t("iSpeakHint")}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {languageOptions.map((n) => (
            <DropdownMenuCheckboxItem
              key={n}
              checked={spoken.includes(n)}
              onCheckedChange={(on) => setSpoken(on ? [...spoken, n] : spoken.filter((x) => x !== n))}
              onSelect={(e) => e.preventDefault()}
            >
              {langName(n)}
            </DropdownMenuCheckboxItem>
          ))}
          {spoken.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setSpoken([])}>{t("iSpeakClear")}</DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t("jobs")}</CardTitle>
        {segment === "inbox" && visibleInbox.length > 0 && (
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => onSetStatus(visibleInbox.map((j) => j.id), "saved")}>
              <CircleCheck data-icon="inline-start" />
              {visibleInbox.length === inboxCount ? t("saveAllGood") : t("saveVisible", { n: visibleInbox.length })}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-0">
        <div className="flex flex-col gap-2 px-4">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={segment}
            onValueChange={(value) => value && onSegmentChange(value as Segment)}
            aria-label={t("jobs")}
          >
            {(["inbox", "saved", "all"] as Segment[]).map((value) => (
              <ToggleGroupItem key={value} value={value}>
                {value === "inbox" ? <Inbox /> : null}
                {t(segmentKeys[value])}
                <span className="text-muted-foreground tabular-nums">{segmentCount(value)}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {selectedIds.length > 0 ? (
            <div className="flex min-h-8 flex-wrap items-center gap-2">
              <span className="text-sm font-medium tabular-nums">{t("selected", { n: selectedIds.length })}</span>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setRowSelection({})}>
                  <X data-icon="inline-start" />
                  {t("clear")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { onSetStatus(selectedIds, "saved"); setRowSelection({}) }}>
                  <CircleCheck data-icon="inline-start" />
                  {t("markSaved")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { onSetStatus(selectedIds, "inbox"); setRowSelection({}) }}>
                  <Undo2 data-icon="inline-start" />
                  {t("moveBack")}
                </Button>
                <Button variant="destructive" size="sm" onClick={() => { onRemove(selectedIds); setRowSelection({}) }}>
                  <Trash2 data-icon="inline-start" />
                  {t("remove")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2 lg:w-72">
                <InputGroup>
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    placeholder={t("search")}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    aria-label={t("search")}
                  />
                  {search && (
                    <InputGroupAddon align="inline-end">
                      <Button variant="ghost" size="icon-xs" onClick={() => setSearch("")} aria-label={t("reset")}>
                        <X />
                      </Button>
                    </InputGroupAddon>
                  )}
                </InputGroup>
                <Button variant="outline" size="sm" className="sm:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
                  <ListFilter data-icon="inline-start" />
                  {t("filters")}
                  {activeFilterCount > 0 && <span className="text-muted-foreground tabular-nums">{activeFilterCount}</span>}
                </Button>
              </div>
              <div className={cn("grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center", filtersOpen ? "grid" : "hidden")}>
                {filterSelects}
                {(activeFilterCount > 0 || search) && (
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    <X data-icon="inline-start" />
                    {t("reset")}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <Table className="[&_td:first-child]:ps-4 [&_td:last-child]:pe-4 [&_th:first-child]:ps-4 [&_th:last-child]:pe-4">
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="bg-muted/50 hover:bg-muted/50 [&_th]:text-muted-foreground border-t">
                {group.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={ariaSort(header.column.getIsSorted())}
                    className={(header.column.columnDef.meta as ColumnMeta | undefined)?.className}
                  >
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="cursor-pointer"
                  onClick={() => onOpen(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      onClick={cell.column.id === "select" ? (event) => event.stopPropagation() : undefined}
                      className={(cell.column.columnDef.meta as ColumnMeta | undefined)?.className}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="text-muted-foreground h-24 text-center">
                  {jobs.length === 0
                    ? t("emptyNone")
                    : segment === "inbox" && segmentCount("inbox") === 0
                      ? t("emptyInbox")
                      : t("emptyFilter")}
                  {(activeFilterCount > 0 || search) && (
                    <Button variant="link" size="sm" onClick={resetFilters}>
                      {t("clearFilters")}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p className="text-muted-foreground text-sm tabular-nums">
          {t("rangeOf", { a: rangeStart, b: rangeEnd, n: filteredCount })}
        </p>
        <nav aria-label={t("jobs")} className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label={t("prev")}>
            <ChevronLeft />
          </Button>
          {pageItems(pageIndex + 1, pageCount).map((item, index) =>
            item === "gap" ? (
              <span key={`gap-${index}`} className="text-muted-foreground px-1 text-sm">...</span>
            ) : (
              <Button
                key={item}
                variant={item === pageIndex + 1 ? "outline" : "ghost"}
                size="icon-sm"
                aria-current={item === pageIndex + 1 ? "page" : undefined}
                aria-label={t("page", { n: item })}
                onClick={() => table.setPageIndex(item - 1)}
              >
                {item}
              </Button>
            ),
          )}
          <Button variant="ghost" size="icon-sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label={t("next")}>
            <ChevronRight />
          </Button>
        </nav>
      </CardFooter>
    </Card>
  )
}
