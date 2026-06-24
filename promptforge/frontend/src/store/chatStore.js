import { create } from 'zustand';
import { chatAPI } from '../services/api';

// Stores the list of past chats so the sidebar and Studio page stay in sync
const useChatStore = create((set, get) => ({
  chats: [],
  isLoadingChats: false,

  // Fetch all chats for the logged-in user
  fetchChats: async () => {
    set({ isLoadingChats: true });
    try {
      const { data } = await chatAPI.getChats();
      set({ chats: data.chats, isLoadingChats: false });
    } catch {
      set({ isLoadingChats: false });
    }
  },

  // Add a freshly created chat to the top of the list (optimistic update)
  addChat: (chat) => {
    set((state) => ({ chats: [chat, ...state.chats] }));
  },

  // Toggle favorite status locally after the API call succeeds
  toggleFavoriteLocal: (chatId) => {
    set((state) => ({
      chats: state.chats.map((c) =>
        c.id === chatId ? { ...c, isFavorite: !c.isFavorite } : c
      ),
    }));
  },

  // Remove a chat from the list after deletion
  removeChat: (chatId) => {
    set((state) => ({ chats: state.chats.filter((c) => c.id !== chatId) }));
  },
}));

export default useChatStore;
