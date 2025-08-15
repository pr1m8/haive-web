import { ModelsTable } from "@/components/models/models-table";
import { getAllModelsWithDetails } from "@/lib/models/queries";
import { Suspense } from "react";
import { Button } from "@haive/ui"
import { PlusCircle } from "lucide-react";
import Link from "next/link";

async function ModelsContent() {
  // Fetch models from Supabase
  const models = await getAllModelsWithDetails();

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Total Models
          </div>
          <div className="text-3xl font-bold">{models.length}</div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Active Models
          </div>
          <div className="text-3xl font-bold">
            {models.filter((m) => m.is_active).length}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Providers
          </div>
          <div className="text-3xl font-bold">
            {new Set(models.map((m) => m.provider_id)).size}
          </div>
        </div>
      </div>

      {/* Models Table */}
      <ModelsTable data={models} />
    </div>
  );
}

export default function ModelsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Models</h1>
            <p className="text-muted-foreground mt-2">
              Manage and configure your LLM models and their capabilities
            </p>
          </div>

          <Button asChild>
            <Link href="/models/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Model
            </Link>
          </Button>
        </div>

        <Suspense
          fallback={
            <div className="h-24 rounded-md border animate-pulse bg-muted" />
          }
        >
          <ModelsContent />
        </Suspense>
      </div>
    </div>
  );
}
