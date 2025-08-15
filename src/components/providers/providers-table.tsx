"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@haive/ui"
import { DataTable } from "@haive/ui"
import { Button } from "@haive/ui"
import { PlusIcon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";

// Define the Provider type based on your database schema
export interface Provider {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  type_id?: string;
  is_available?: boolean;
  created_at?: string;
  icon_url?: string;
}

interface ProvidersTableProps {
  providers: Provider[];
  isLoading?: boolean;
}

export function ProvidersTable({
  providers,
  isLoading = false,
}: ProvidersTableProps) {
  const columns: ColumnDef<Provider>[] = [
    {
      accessorKey: "display_name",
      header: "Provider",
      cell: ({ row }) => {
        const provider = row.original;
        return (
          <div className="flex items-center gap-2">
            {provider.icon_url && (
              <img
                src={provider.icon_url}
                alt={provider.display_name}
                className="h-6 w-6 rounded-full"
              />
            )}
            <div className="font-medium">{provider.display_name}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "name",
      header: "Identifier",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate">
          {row.getValue("description") || "-"}
        </div>
      ),
    },
    {
      accessorKey: "is_available",
      header: "Status",
      cell: ({ row }) => {
        const isAvailable = row.getValue("is_available");
        return isAvailable ? (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Available
          </Badge>
        ) : (
          <Badge variant="secondary">Unavailable</Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const provider = row.original;
        return (
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/settings/providers/${provider.id}`}>
                <ExternalLinkIcon className="h-4 w-4" />
                <span className="sr-only">View Details</span>
              </Link>
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2 className="text-xl font-bold">Providers</h2>
        <Button>
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Provider
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={providers || []}
        searchColumn="display_name"
        searchPlaceholder="Search providers..."
      />
    </div>
  );
}
