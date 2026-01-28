import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useCallback, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Conversation, Message } from "@shared/models/chat";

// Hook for fetching all conversations
export function useConversations() {
  return useQuery({
    queryKey: [api.conversations.list.path],
    queryFn: async () => {
      const res = await fetch(api.conversations.list.path, { credentials: "include" });
      if (res.status === 401) return []; // Guest mode or not logged in
      if (!res.ok) throw new Error("Failed to fetch conversations");
      return await res.json() as Conversation[];
    },
    // Don't refetch too aggressively to avoid flickering
    staleTime: 1000 * 60, 
  });
}

// Hook for fetching a single conversation
export function useConversation(id: number | null) {
  return useQuery({
    queryKey: [api.conversations.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) throw new Error("No ID");
      const url = buildUrl(api.conversations.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch conversation");
      return await res.json() as (Conversation & { messages: Message[] });
    },
  });
}

// Hook for creating a conversation
export function useCreateConversation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (title: string = "New Chat") => {
      const res = await fetch(api.conversations.create.path, {
        method: api.conversations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to create conversation");
      }
      return await res.json() as Conversation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.conversations.list.path] });
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err.message === "Unauthorized" 
          ? "Please log in to create persistent chats." 
          : "Failed to start conversation.",
        variant: "destructive",
      });
    },
  });
}

// Hook for deleting a conversation
export function useDeleteConversation() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.conversations.delete.path, { id });
      const res = await fetch(url, { 
        method: api.conversations.delete.method,
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete conversation");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.conversations.list.path] });
      toast({ title: "Deleted", description: "Conversation deleted successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not delete conversation.", variant: "destructive" });
    },
  });
}

// Custom hook for streaming chat messages
export function useChatStream(conversationId: number | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedContent, setStreamedContent] = useState("");

  const sendMessage = useCallback(async (content: string) => {
    if (!conversationId) return;
    
    setIsStreaming(true);
    setStreamedContent(""); // Reset buffer

    try {
      // 1. Optimistically add user message to cache (optional, but makes it snappy)
      // For simplicity, we'll let the re-fetch handle history, but we need to show the UI state
      
      const url = buildUrl(api.messages.create.path, { id: conversationId });
      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to send message");
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        
        // Process SSE Format: "data: {...}\n\n"
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || ""; // Keep the last incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const jsonStr = line.slice(6);
            if (jsonStr === "[DONE]" || jsonStr.includes(`"done":true`)) {
              // Stream finished
              break;
            }
            try {
              const data = JSON.parse(jsonStr);
              if (data.content) {
                setStreamedContent(prev => prev + data.content);
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (e) {
              console.error("Failed to parse SSE JSON", e);
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Streaming error:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsStreaming(false);
      // Invalidate to fetch the full saved message history including the AI response
      queryClient.invalidateQueries({ queryKey: [api.conversations.get.path, conversationId] });
      setStreamedContent(""); // Clear buffer as it's now in the history
    }
  }, [conversationId, queryClient, toast]);

  return {
    sendMessage,
    isStreaming,
    streamedContent
  };
}
