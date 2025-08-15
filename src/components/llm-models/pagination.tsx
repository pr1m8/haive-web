import React from "react";
import { Button } from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface PaginationProps {
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  totalItems: number;
  handlePageChange: (newPageIndex: number) => void;
  handlePageSizeChange: (newPageSize: number) => void;
}

export function TablePagination({
  pageIndex,
  pageSize,
  pageCount,
  totalItems,
  handlePageChange,
  handlePageSizeChange,
}: PaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-800 pt-3 pb-3 px-4 gap-4 sm:gap-0">
      <div className="flex-1 text-sm text-muted-foreground text-center sm:text-left">
        {totalItems > 0 ? (
          <>
            {pageIndex * pageSize + 1}-
            {Math.min((pageIndex + 1) * pageSize, totalItems)} of {totalItems}{" "}
            models
          </>
        ) : (
          "No models found"
        )}
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Rows:</span>
          <Select
            value={`${pageSize}`}
            onValueChange={(value) => handlePageSizeChange(Number(value))}
          >
            <SelectTrigger className="h-8 w-[75px] bg-gray-900/70 border-gray-700 text-white">
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent
              side="top"
              className="bg-gray-800 border-gray-700 text-white"
            >
              {[10, 20, 50, 100].map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-[100px] items-center justify-center text-sm font-medium text-gray-400">
          Page {pageIndex + 1} of {pageCount || 1}
        </div>
        <div className="flex items-center space-x-1">
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800 disabled:text-gray-600 disabled:opacity-50"
            onClick={() => handlePageChange(0)}
            disabled={pageIndex === 0}
            title="First page"
          >
            {" "}
            <ChevronsLeft className="h-4 w-4" />{" "}
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800 disabled:text-gray-600 disabled:opacity-50"
            onClick={() => handlePageChange(pageIndex - 1)}
            disabled={pageIndex === 0}
            title="Previous page"
          >
            {" "}
            <ChevronLeft className="h-4 w-4" />{" "}
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800 disabled:text-gray-600 disabled:opacity-50"
            onClick={() => handlePageChange(pageIndex + 1)}
            disabled={pageIndex >= pageCount - 1}
            title="Next page"
          >
            {" "}
            <ChevronRight className="h-4 w-4" />{" "}
          </Button>
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex bg-gray-900/70 border-gray-700 text-white hover:bg-gray-800 disabled:text-gray-600 disabled:opacity-50"
            onClick={() => handlePageChange(pageCount - 1)}
            disabled={pageIndex >= pageCount - 1}
            title="Last page"
          >
            {" "}
            <ChevronsRight className="h-4 w-4" />{" "}
          </Button>
        </div>
      </div>
    </div>
  );
}
