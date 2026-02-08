import { useState } from "react";
import { X, Search, Send, Check, Share2 } from "lucide-react";
import { User, Post, Message } from "@/app/types";
import { messageStore } from "@/app/data/messages";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  postUrl: string;
  post?: Post; // Optional post object to share rich content
}

const mockUsers: User[] = [
  {
    id: '1',
    username: 'alex_cool',
    displayName: 'Alex Chen',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    bio: '',
    followers: 1200,
    following: 300,
    postsCount: 45,
    isFollowing: true
  },
  {
    id: '2',
    username: 'sarah_m',
    displayName: 'Sarah Miller',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    bio: '',
    followers: 850,
    following: 400,
    postsCount: 120,
    isFollowing: true
  },
  {
    id: '3',
    username: 'mike_photo',
    displayName: 'Mike Ross',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    bio: '',
    followers: 2100,
    following: 150,
    postsCount: 89,
    isFollowing: true
  },
  {
    id: '4',
    username: 'emma_w',
    displayName: 'Emma Watson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    bio: '',
    followers: 5000,
    following: 200,
    postsCount: 300,
    isFollowing: true
  },
  {
    id: '5',
    username: 'jason_k',
    displayName: 'Jason Kidd',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    bio: '',
    followers: 400,
    following: 300,
    postsCount: 20,
    isFollowing: true
  }
];

export function ShareModal({ isOpen, onClose, postUrl, post }: ShareModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sentUsers, setSentUsers] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const filteredUsers = mockUsers.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = (user: User) => {
    // 1. Get or create conversation
    let conversation = messageStore.getConversations().find(c => c.userId === user.id);
    if (!conversation) {
      conversation = messageStore.createConversation({
        userId: user.id,
        username: user.username,
        userAvatar: user.avatar
      });
    }

    // 2. Create message
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'currentUser',
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      text: post ? '' : `Check this out: ${postUrl}`,
      sharedPost: post ? {
        id: post.id,
        imageUrl: post.imageUrls?.[0] || post.imageUrl || '',
        caption: post.caption,
        username: post.username,
        userAvatar: post.userAvatar
      } : undefined
    };

    // 3. Send message
    messageStore.sendMessage(conversation.id, newMessage);

    // 4. Update local UI state
    const newSent = new Set(sentUsers);
    newSent.add(user.id);
    setSentUsers(newSent);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-background via-background to-secondary/20 w-full max-w-md rounded-[2rem] border border-accent/20 shadow-2xl overflow-hidden flex flex-col h-[70vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-accent/10 flex items-center justify-between bg-background/50 backdrop-blur-xl z-10">
          <h3 className="font-bold text-lg text-foreground">Share to...</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <X size={18} className="text-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search people"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-secondary/50 rounded-xl outline-none text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-accent/30 transition-all"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
          {filteredUsers.map(user => {
            const isSent = sentUsers.has(user.id);
            return (
              <div key={user.id} className="flex items-center justify-between p-2 rounded-2xl hover:bg-accent/5 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img 
                      src={user.avatar} 
                      alt={user.username} 
                      className="w-12 h-12 rounded-full object-cover border border-accent/10"
                    />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm text-foreground">{user.displayName}</span>
                    <span className="text-xs text-muted-foreground">@{user.username}</span>
                  </div>
                </div>
                
                <button
                  onClick={() => !isSent && handleSend(user)}
                  disabled={isSent}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                    isSent 
                      ? "bg-transparent text-muted-foreground cursor-default" 
                      : "bg-accent text-background hover:brightness-110 active:scale-95 shadow-lg shadow-accent/20"
                  }`}
                >
                  {isSent ? (
                    <>
                      <Check size={16} />
                      Sent
                    </>
                  ) : (
                    "Send"
                  )}
                </button>
              </div>
            );
          })}
          
          {filteredUsers.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
              <p>No users found</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-accent/10 bg-background/50 backdrop-blur-xl">
           <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <button className="flex flex-col items-center gap-1 min-w-[70px]">
                 <div className="w-12 h-12 rounded-full bg-secondary/50 flex items-center justify-center border border-accent/10 hover:bg-secondary transition-colors">
                    <Share2 size={20} className="text-foreground" />
                 </div>
                 <span className="text-[10px] text-muted-foreground">Copy Link</span>
              </button>
              <button className="flex flex-col items-center gap-1 min-w-[70px]">
                 <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                    <span className="text-blue-500 font-bold">SMS</span>
                 </div>
                 <span className="text-[10px] text-muted-foreground">Message</span>
              </button>
              <button className="flex flex-col items-center gap-1 min-w-[70px]">
                 <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20 hover:bg-green-500/20 transition-colors">
                    <span className="text-green-500 font-bold">WA</span>
                 </div>
                 <span className="text-[10px] text-muted-foreground">WhatsApp</span>
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
