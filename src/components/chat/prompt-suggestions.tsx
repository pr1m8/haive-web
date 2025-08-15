// components/chat/chat-card-suggestions.tsx
"use client";

import { toast } from "sonner";
import { Card, CardContent } from "@haive/ui"
import { Brain, Code, Lightbulb, Mail, FileText, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createNewChat } from "@/app/actions/chat/actions";

const suggestions = [
  {
    icon: <Code className="w-8 h-8" />,
    title: "Write Code",
    content: "Help me write a React component with TypeScript",
    description: "Get help with coding and development",
  },
  {
    icon: <Brain className="w-8 h-8" />,
    title: "Learn & Explain",
    content: "Explain quantum computing in simple terms",
    description: "Learn about complex topics simply",
  },
  {
    icon: <Lightbulb className="w-8 h-8" />,
    title: "Brainstorm Ideas",
    content: "Let's brainstorm startup ideas in the AI space",
    description: "Generate creative solutions",
  },
  {
    icon: <Mail className="w-8 h-8" />,
    title: "Content Writing",
    content: "Help me write a compelling marketing email",
    description: "Create engaging content",
  },
  {
    icon: <FileText className="w-8 h-8" />,
    title: "Documentation",
    content: "Create technical documentation for my API",
    description: "Write clear documentation",
  },
  {
    icon: <Search className="w-8 h-8" />,
    title: "Research",
    content: "Research recent advancements in machine learning",
    description: "Dive deep into topics",
  },
];

interface PromptSuggestionsProps {
  onSelect: (content: string) => Promise<void>;
}

export function PromptSuggestions({ onSelect }: PromptSuggestionsProps) {
  return (
    <motion.div
      className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {suggestions.map((suggestion, index) => (
        <motion.div
          key={suggestion.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { delay: index * 0.1 },
          }}
        >
          <Card
            className="cursor-pointer hover:bg-secondary/50 transition-colors border-2 h-full"
            onClick={() => onSelect(suggestion.content)}
          >
            <CardContent className="p-6 space-y-4">
              <div className="bg-primary/10 rounded-xl p-4 w-fit">
                {suggestion.icon}
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold">{suggestion.title}</h2>
                <p className="text-muted-foreground text-base">
                  {suggestion.description}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
