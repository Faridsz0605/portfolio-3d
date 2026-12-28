// The chat exists only when the build knows where its API is. Without it the site
// shows no composer and claims no agent.
// No "?." here: Vite only replaces the exact expression, and the replaced constant
// is what lets a build without the chat drop its code and content.
export const CHAT_URL = import.meta.env.VITE_CHAT_API_URL ?? "";
export const chatEnabled = CHAT_URL !== "";
