export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  imageUrl?: string;
  imageUrls?: string[]; // Support multiple images
  videoUrl?: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  isLiked: boolean;
  isSaved: boolean;
  commentsList?: Comment[]; // Actual comments data
  tags?: string[]; // For search
  type?: 'image' | 'video'; // Content type
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  imageUrl: string;
  timestamp: string;
  viewed: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text?: string;
  imageUrl?: string;
  voiceUrl?: string;
  voiceDuration?: number;
  likes: number;
  timestamp: string;
  replies?: Comment[];
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
  voiceUrl?: string;
  voiceDuration?: number;
  timestamp: string;
  read: boolean;
  sharedPost?: {
    id: string;
    imageUrl: string;
    caption: string;
    username: string;
    userAvatar: string;
  };
  replyTo?: {
    id: string;
    username: string;
    text?: string;
    imageUrl?: string;
    mediaType: 'text' | 'image' | 'voice' | 'video' | 'post';
  };
}

export interface Conversation {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  postsCount: number;
  isFollowing: boolean;
}