import type { Express } from "express";
import type { Server } from "http";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat/routes";
import { authStorage } from "./replit_integrations/auth/storage";
import { isAuthenticated } from "./replit_integrations/auth/replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Chat
  registerChatRoutes(app);

  // Custom Profile Route
  app.patch("/api/users/me", isAuthenticated, async (req: any, res) => {
    try {
        const userId = req.user.claims.sub;
        const { firstName, lastName, profileImageUrl } = req.body;
        const user = await authStorage.updateUser(userId, { firstName, lastName, profileImageUrl });
        res.json(user);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Failed to update user" });
    }
  });

  return httpServer;
}
