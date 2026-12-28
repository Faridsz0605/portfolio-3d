// The chat exists only when the build knows where its API is. Without it the site
// shows no composer and claims no agent.
export const CHAT_URL = import.meta.env?.VITE_CHAT_API_URL ?? "";
export const chatEnabled = CHAT_URL !== "";
