import { redirect } from "next/navigation";

export default function AssistantUIPage() {
  // Redirect to the unified chat interface
  redirect("/chat");
}