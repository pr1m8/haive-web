import { LLMModelsTable } from "@/components/llm-models-table";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function ModelsPage() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getUser();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">LLM Models</h1>
        <p className="text-muted-foreground mt-2">
          View and manage available language models for your agents
        </p>
      </div>

      <LLMModelsTable />
    </div>
  );
}
