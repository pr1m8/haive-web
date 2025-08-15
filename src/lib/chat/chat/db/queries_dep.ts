// Re-export from the correct file
import {
  deleteMessagesByChatIdAfterTimestamp,
  getMessageById,
  updateChatVisiblityById,
  getSuggestionsByDocumentId,
} from "@/lib/chat/db/queries_dep";

export {
  deleteMessagesByChatIdAfterTimestamp,
  getMessageById,
  updateChatVisiblityById,
  getSuggestionsByDocumentId,
};
