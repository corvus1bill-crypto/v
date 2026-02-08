import { Conversation, Message } from "@/app/types";

// Initial mock data
export const initialConversations: Conversation[] = [
  {
    id: '1',
    userId: 'user1',
    username: 'alex_dev',
    userAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    lastMessage: "That sounds awesome! Let me know when you're free.",
    timestamp: '2m ago',
    unreadCount: 2,
  },
  {
    id: '2',
    userId: 'user2',
    username: 'sarah_m',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    lastMessage: 'Thanks for the recommendation! 😊',
    timestamp: '1h ago',
    unreadCount: 0,
  },
  {
    id: '3',
    userId: 'user3',
    username: 'mike_photo',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    lastMessage: 'Sent you the files',
    timestamp: '3h ago',
    unreadCount: 1,
  },
  {
    id: '4',
    userId: 'user4',
    username: 'emma_w',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    lastMessage: 'See you tomorrow!',
    timestamp: '1d ago',
    unreadCount: 0,
  },
];

export const initialConversationMessages: Record<string, Message[]> = {
  '1': [
    { id: '1', senderId: 'user1', text: 'Hey! How are you doing?', timestamp: '10:30 AM', read: true },
    { id: '2', senderId: 'currentUser', text: 'Hey! I\'m doing great, thanks! How about you?', timestamp: '10:32 AM', read: true },
    { id: '3', senderId: 'user1', imageUrl: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=400&h=400&fit=crop', timestamp: '10:35 AM', read: true },
    { id: '4', senderId: 'currentUser', text: 'Wow, that\'s beautiful! Where was this taken?', timestamp: '10:36 AM', read: true },
    { id: '5', senderId: 'user1', voiceUrl: 'voice.mp3', voiceDuration: 12, timestamp: '10:38 AM', read: true },
    { id: '6', senderId: 'user1', text: "That sounds awesome! Let me know when you're free.", timestamp: '10:40 AM', read: false },
  ],
  '2': [
    { id: '1', senderId: 'user2', text: 'Did you see the vibe today?', timestamp: '09:00 AM', read: true },
    { id: '2', senderId: 'currentUser', text: 'Not yet, checking now.', timestamp: '09:05 AM', read: true },
    { id: '3', senderId: 'user2', text: 'Thanks for the recommendation! 😊', timestamp: '1h ago', read: true },
  ],
  '3': [
    { id: '1', senderId: 'user3', text: 'Can you review the photos?', timestamp: '4h ago', read: true },
    { id: '2', senderId: 'user3', text: 'Sent you the files', timestamp: '3h ago', read: false },
  ],
  '4': [
    { id: '1', senderId: 'user4', text: 'Are we still on for lunch?', timestamp: 'Yesterday', read: true },
    { id: '2', senderId: 'user4', text: 'See you tomorrow!', timestamp: '1d ago', read: true },
  ],
};

// Global store to persist state between component unmounts
export const messageStore = {
  conversations: [...initialConversations],
  messages: JSON.parse(JSON.stringify(initialConversationMessages)) as Record<string, Message[]>,

  getConversations: () => messageStore.conversations,
  
  getMessages: (conversationId: string) => messageStore.messages[conversationId] || [],

  sendMessage: (conversationId: string, message: Message) => {
    if (!messageStore.messages[conversationId]) {
      messageStore.messages[conversationId] = [];
    }
    
    // Check for duplicates before adding
    if (messageStore.messages[conversationId].some(m => m.id === message.id)) {
      return;
    }

    messageStore.messages[conversationId].push(message);

    // Update conversation list
    const convIndex = messageStore.conversations.findIndex(c => c.id === conversationId);
    if (convIndex >= 0) {
      const conv = messageStore.conversations[convIndex];
      // Move to top
      messageStore.conversations.splice(convIndex, 1);
      messageStore.conversations.unshift({
        ...conv,
        lastMessage: message.text || (message.sharedPost ? `Shared a post` : (message.imageUrl ? 'Sent an image' : 'Sent a message')),
        timestamp: 'Just now',
        // If message is from us (currentUser or generic), no unread. If from others, increment unread?
        // For simplicity, we'll let the UI handle read status updates or assume "read" if we are in the chat
      });
    }
  },

  receiveMessage: (conversationId: string, message: Message) => {
    messageStore.sendMessage(conversationId, message);
    
    // Increment unread count if we wanted to (but we'd need to know if we are viewing it)
    // For now, simple reuse of sendMessage is fine
  },

  createConversation: (user: { userId: string, username: string, userAvatar: string }) => {
    // Check if conversation exists
    const existing = messageStore.conversations.find(c => c.userId === user.userId);
    if (existing) return existing;

    const newConv: Conversation = {
      id: `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.userId,
      username: user.username,
      userAvatar: user.userAvatar,
      lastMessage: 'Start a conversation',
      timestamp: 'Now',
      unreadCount: 0
    };

    messageStore.conversations.unshift(newConv);
    messageStore.messages[newConv.id] = [];
    return newConv;
  }
};
