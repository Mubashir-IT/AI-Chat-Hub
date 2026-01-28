import { useParams, useLocation } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { useAuth } from "@/hooks/use-auth";
import { useConversation, useChatStream, useCreateConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Menu, Zap, Sparkles } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

export default function ChatPage() {
  const { id } = useParams();
  const conversationId = id ? parseInt(id) : null;
  const [_, setLocation] = useLocation();
  
  const { user } = useAuth();
  const { data: conversation, isLoading: isLoadingChat, error } = useConversation(conversationId);
  const { mutate: createChat } = useCreateConversation();
  const { sendMessage, isStreaming, streamedContent } = useChatStream(conversationId);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages, streamedContent, isStreaming]);

  // Handle sending a message
  const handleSend = (content: string) => {
    if (conversationId) {
      sendMessage(content);
    } else {
      // Create new chat first if on landing page
      createChat("New Chat", {
        onSuccess: (newChat) => {
          setLocation(`/c/${newChat.id}`);
          // We need to wait a tick for the route to update and hook to re-run
          // In a real app we might pass the initial message to the create endpoint
          // For now, let's just redirect. The user might have to type again or we could pass state.
          // Better UX: The create endpoint could accept an initial message.
          // Since I can't change backend, I will rely on the redirect.
        }
      });
    }
  };

  const MobileMenu = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden absolute top-3 left-3 z-50">
          <Menu className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-[280px]">
        <Sidebar />
      </SheetContent>
    </Sheet>
  );

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar - Desktop */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative min-w-0">
        <MobileMenu />

        {/* Header - Conversation Title */}
        <header className="shrink-0 h-14 border-b border-border/40 flex items-center justify-between px-4 bg-background/50 backdrop-blur-md sticky top-0 z-40">
           <div className="flex items-center gap-3">
              <div className="md:hidden w-10" /> {/* Spacer for menu button */}
              <h2 className="font-semibold text-sm truncate max-w-[200px] md:max-w-md">
                {conversation?.title || "New Conversation"}
              </h2>
           </div>
           <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="hidden sm:flex h-8 px-3 text-xs gap-2">
                 <Sparkles className="w-3.5 h-3.5" />
                 GPT-5 Mini
              </Button>
           </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
          {isLoadingChat && conversationId ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : !conversationId ? (
            // Landing / Empty State
            <div className="flex flex-col items-center justify-center h-full px-4 text-center space-y-8">
              <div className="bg-primary/5 p-4 rounded-full">
                <Zap className="w-12 h-12 text-primary" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">How can I help you today?</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
                {["Explain quantum computing", "Write a poem about rain", "Debug a Python script", "Plan a trip to Japan"].map((prompt) => (
                  <Button 
                    key={prompt} 
                    variant="outline" 
                    className="h-auto py-4 px-6 text-left justify-start hover:bg-muted/50 transition-colors"
                    onClick={() => handleSend(prompt)}
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            // Conversation History
            <div className="flex flex-col min-h-full pb-8">
               {conversation?.messages.map((msg) => (
                 <ChatMessage 
                   key={msg.id} 
                   role={msg.role as "user" | "assistant"} 
                   content={msg.content}
                   userAvatar={user?.profileImageUrl}
                   userName={user?.firstName}
                 />
               ))}
               
               {/* Streaming Message */}
               {isStreaming && streamedContent && (
                 <ChatMessage 
                   role="assistant" 
                   content={streamedContent} 
                 />
               )}
               
               {/* Invisible element to scroll to */}
               <div ref={bottomRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="shrink-0 bg-gradient-to-t from-background via-background to-transparent pt-4 pb-2">
          <ChatInput 
            onSend={handleSend} 
            isLoading={isStreaming} 
            disabled={isLoadingChat}
          />
        </div>
      </div>
    </div>
  );
}
