## Packages
react-markdown | For rendering chat messages with formatting
remark-gfm | GitHub Flavored Markdown support for code blocks and tables
date-fns | Date formatting for chat timestamps
framer-motion | Smooth animations for UI transitions

## Notes
Integration assumptions:
- Backend has /api/conversations and /api/messages endpoints
- Backend uses Replit Auth at /api/auth/user
- Streaming responses for chat messages use standard fetch/reader pattern
- Guest mode relies on the backend allowing unauthenticated conversation creation (or handling 401s gracefully)
