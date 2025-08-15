import React from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  RowSelectionState,
  Table as TanStackTable,
  Row as TanStackRow,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@haive/ui"
import { Loader2 } from "lucide-react";
import { Checkbox } from "@haive/ui"
import { ModelWithDetails } from "./types";

interface TableProps {
  columns: any[];
  data: ModelWithDetails[];
  loading: boolean;
  pageCount: number;
  pageIndex: number;
  pageSize: number;
  onRowClick?: (model: ModelWithDetails) => void;
  selectedModelId?: string | null;
  rowSelection?: RowSelectionState;
  setRowSelection?: React.Dispatch<React.SetStateAction<RowSelectionState>>;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
}

export function ModelsTable({
  columns: userColumns,
  data,
  loading,
  pageCount,
  pageIndex,
  pageSize,
  onRowClick,
  selectedModelId,
  rowSelection = {},
  setRowSelection,
  onRowSelectionChange,
}: TableProps) {
  // Add checkbox column if row selection is enabled
  const columns = React.useMemo(() => {
    if (!setRowSelection && !onRowSelectionChange) return userColumns;

    return [
      {
        id: "select",
        header: () => null, // No "select all" checkbox for single selection
        cell: ({ row }: { row: TanStackRow<ModelWithDetails> }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => {
              // If checked, clear all other selections and select only this row
              if (value) {
                // Create an empty selection state first
                const newSelection: RowSelectionState = {};
                // Then add only this row
                newSelection[row.id] = true;

                // Use the table's setRowSelection method to update selection
                if (setRowSelection) {
                  setRowSelection(newSelection);
                }
                if (onRowSelectionChange) {
                  onRowSelectionChange(newSelection);
                }
              } else {
                // If unchecked, just remove this row's selection
                if (setRowSelection) {
                  setRowSelection((prev) => {
                    const newSelection = { ...prev };
                    delete newSelection[row.id];
                    return newSelection;
                  });
                }
                if (onRowSelectionChange) {
                  const newSelection = { ...rowSelection };
                  delete newSelection[row.id];
                  onRowSelectionChange(newSelection);
                }
              }
            }}
            aria-label="Select row"
            className="mr-1"
            onClick={(e) => e.stopPropagation()}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      ...userColumns,
    ];
  }, [userColumns, setRowSelection, onRowSelectionChange, rowSelection]);

  // Remove onRowSelectionChange method from table to prevent default behavior
  const table = useReactTable({
    data,
    columns,
    pageCount,
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    enableRowSelection: true,
    state: {
      pagination: { pageIndex, pageSize },
      rowSelection,
    },
    // We're managing row selection manually, so no need for this handler
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="rounded-md border border-gray-700/80 overflow-hidden">
      <Table className="min-w-full divide-y divide-gray-700/80">
        <TableHeader className="bg-gray-800/50">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow
              key={headerGroup.id}
              className="hover:bg-gray-800/70 border-b border-gray-700/80"
            >
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="h-10 px-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                >
                  {header.isPlaceholder ? null : (
                    <div
                      className={`flex items-center ${header.column.getCanSort() ? "cursor-pointer select-none group" : ""}`}
                      onClick={header.column.getToggleSortingHandler()}
                      title={
                        header.column.getCanSort()
                          ? `Sort by ${header.column.columnDef.header}`
                          : undefined
                      }
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </div>
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="bg-gray-900 divide-y divide-gray-800/70">
          {loading && data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-36 text-center">
                <div className="flex justify-center items-center text-gray-400">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading
                  models...
                </div>
              </TableCell>
            </TableRow>
          ) : !loading && table.getRowModel().rows?.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-36 text-center text-gray-500"
              >
                No models found matching your criteria.
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() ? "selected" : ""}
                className={`hover:bg-gray-800/60 cursor-pointer ${
                  selectedModelId === row.original.id
                    ? "bg-blue-900/30 border-l-2 border-l-blue-500"
                    : ""
                } ${row.getIsSelected() ? "bg-gray-800/80" : ""}`}
                onClick={() => onRowClick && onRowClick(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="py-2.5 px-4 text-sm text-gray-200 whitespace-nowrap"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
