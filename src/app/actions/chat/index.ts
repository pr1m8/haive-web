// Export all chat actions
export * from "./threads";
export * from "./messages";
export * from "./documents";

// Define action types for easier imports
export type {
  GetThreadsActionResult,
  GetThreadActionResult,
  CreateThreadActionResult,
  UpdateThreadActionResult,
  DeleteThreadActionResult,
} from "./types";

export type {
  GetMessagesActionResult,
  AddMessageActionResult,
  DeleteMessageActionResult,
  VoteOnMessageActionResult,
  GetMessageVotesActionResult,
  SaveMessagesActionResult,
} from "./types";

export type {
  GetDocumentsActionResult,
  GetDocumentActionResult,
  CreateDocumentActionResult,
  UpdateDocumentActionResult,
  DeleteDocumentActionResult,
  GetDocumentSuggestionsActionResult,
  ApplySuggestionActionResult,
} from "./types";
