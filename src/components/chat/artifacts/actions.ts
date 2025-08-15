"use server";

import { getSuggestionsByDocumentId } from "@/lib/chat/chat/db/queries_dep";

export async function getSuggestions({ documentId }: { documentId: string }) {
  const suggestions = await getSuggestionsByDocumentId({ documentId });
  return suggestions ?? [];
}
