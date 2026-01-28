import { db } from "../../db";
import { conversations, messages } from "@shared/schema";
import { eq, desc, and, isNull } from "drizzle-orm";

export interface IChatStorage {
  getConversation(id: number): Promise<typeof conversations.$inferSelect | undefined>;
  getUserConversations(userId?: string): Promise<(typeof conversations.$inferSelect)[]>;
  createConversation(title: string, userId?: string): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number, userId?: string): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect>;
}

export const chatStorage: IChatStorage = {
  async getConversation(id: number) {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  },

  async getUserConversations(userId?: string) {
    if (userId) {
      return db.select().from(conversations)
        .where(eq(conversations.userId, userId))
        .orderBy(desc(conversations.createdAt));
    }
    // For guests, we might not return anything via API list, or they rely on local state.
    // Or we could support session-based if we had session ID passed here.
    // For now, return empty or implement guest logic if needed.
    return []; 
  },

  async createConversation(title: string, userId?: string) {
    const [conversation] = await db.insert(conversations).values({ 
      title,
      userId: userId || null 
    }).returning();
    return conversation;
  },

  async deleteConversation(id: number, userId?: string) {
    // If userId provided, verify ownership
    if (userId) {
        const [conv] = await db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
        if (!conv) return; // Not found or not owned
    }
    
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  },

  async getMessagesByConversation(conversationId: number) {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  },

  async createMessage(conversationId: number, role: string, content: string) {
    const [message] = await db.insert(messages).values({ conversationId, role, content }).returning();
    return message;
  },
};
