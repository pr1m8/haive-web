"use server";

// Re-export server actions from API layer
import { getModels as getModelsImpl } from "@/lib/api/models";

export async function getModels() {
  return getModelsImpl();
}
