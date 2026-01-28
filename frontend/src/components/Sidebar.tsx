import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/components/ThemeProvider";
import { 
  MessageSquarePlus, 
  Trash2, 
  User as UserIcon, 
  LogOut, 
  Settings, 
  MessageSquare,
  Sparkles,
  Sun,
  Moon,
  Laptop
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Sidebar({ className }: { className?: string }) {
  const [location, setLocation] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { data: conversations } = useConversations();
  const { mutate: createChat, isPending: isCreating } = useCreateConversation();
  const { mutate: deleteChat } = useDeleteConversation();
  const { theme, setTheme } = useTheme();

  const handleNewChat = () => {
    createChat("New Chat", {
      onSuccess: (newChat) => {
        setLocation(`/c/${newChat.id}`);
      }
    });
  };

  return (
    <div className={cn("flex flex-col h-full bg-sidebar border-r border-sidebar-border w-[280px]", className)}>
      {/* Header / New Chat */}
      <div className="p-4 border-b border-sidebar-border">
        <Button 
          onClick={handleNewChat} 
          disabled={isCreating}
          className="w-full justify-start gap-2 shadow-sm" 
          size="lg"
        >
          <MessageSquarePlus className="w-5 h-5" />
          <span>New Chat</span>
        </Button>
      </div>

      {/* Conversations List */}
      <ScrollArea className="flex-1 px-2 py-4">
        <div className="space-y-1">
          {conversations?.length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8 px-4">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No conversations yet.</p>
              <p className="text-xs mt-1">Start a new chat to begin.</p>
            </div>
          )}
          
          {conversations?.map((chat) => (
            <div 
              key={chat.id}
              className="group flex items-center gap-1 pr-1"
            >
              <Link href={`/c/${chat.id}`} className="flex-1 min-w-0">
                <Button
                  variant={location === `/c/${chat.id}` ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start text-left font-normal truncate h-10 px-3",
                    location === `/c/${chat.id}` && "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                >
                  <MessageSquare className="w-4 h-4 mr-2 shrink-0 opacity-70" />
                  <span className="truncate">{chat.title || "New Chat"}</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  if (confirm("Delete this chat?")) {
                    deleteChat(chat.id);
                    if (location === `/c/${chat.id}`) setLocation("/");
                  }
                }}
              >
                <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* User / Auth Section */}
      <div className="p-4 border-t border-sidebar-border mt-auto space-y-2">
        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start px-2 h-auto py-2 hover:bg-sidebar-accent">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback>{user?.firstName?.[0] || "U"}</AvatarFallback>
                  </Avatar>
                  <div className="text-left truncate">
                    <p className="text-sm font-medium leading-none">
                      {user?.firstName ? `${user.firstName} ${user.lastName || ""}` : user?.email}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 truncate max-w-[160px]">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setLocation("/profile")}>
                <Settings className="w-4 h-4 mr-2" />
                Profile Settings
              </DropdownMenuItem>
              
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <div className="flex items-center">
                    {theme === "light" && <Sun className="w-4 h-4 mr-2" />}
                    {theme === "dark" && <Moon className="w-4 h-4 mr-2" />}
                    {theme === "system" && <Laptop className="w-4 h-4 mr-2" />}
                    Theme
                  </div>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setTheme("light")}>
                      <Sun className="w-4 h-4 mr-2" /> Light
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                      <Moon className="w-4 h-4 mr-2" /> Dark
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("system")}>
                      <Laptop className="w-4 h-4 mr-2" /> System
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:text-destructive font-medium">
                <LogOut className="w-4 h-4 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="space-y-3">
            <div className="px-2 text-[10px] text-muted-foreground text-center uppercase tracking-widest font-semibold">
              Save your history
            </div>
            <Button asChild className="w-full shadow-md" variant="default">
              <Link href="/auth">
                <UserIcon className="w-4 h-4 mr-2" />
                Sign In
              </Link>
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full text-xs h-8"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="w-3 h-3 mr-2" /> : <Moon className="w-3 h-3 mr-2" />}
              Toggle Theme
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
