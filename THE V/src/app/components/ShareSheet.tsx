import { useState, useEffect } from 'react';
import { X, Search, Send, Check, Copy, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Post, Message } from '@/app/types';
import { messageStore } from '@/app/data/messages';

interface User {
  id: string;
  username: string;
  name: string;
  avatar: string;
}

// Aligned with messageStore data
const MOCK_USERS: User[] = [
  { id: 'user1', username: 'alex_dev', name: 'Alex Rivera', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop' },
  { id: 'user2', username: 'sarah_m', name: 'Sarah Jones', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
  { id: 'user3', username: 'mike_photo', name: 'Mike Chen', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop' },
  { id: 'user4', username: 'emma_w', name: 'Emily Wilson', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop' },
  { id: 'user5', username: 'david_k', name: 'David Kim', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
  { id: 'user6', username: 'lisa_m', name: 'Lisa Martinez', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop' },
];

interface ShareSheetProps {
  isOpen: boolean;
  onClose: () => void;
  postUrl: string;
  post?: Post;
}

export function ShareSheet({ isOpen, onClose, postUrl, post }: ShareSheetProps) {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCopied, setShowCopied] = useState(false);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setSelectedUsers([]);
      setMessage('');
      setSearchQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredUsers = MOCK_USERS.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUser = (id: string) => {
    if (selectedUsers.includes(id)) {
      setSelectedUsers(selectedUsers.filter(u => u !== id));
    } else {
      setSelectedUsers([...selectedUsers, id]);
    }
  };

  const handleSend = () => {
    // Send to each selected user
    const sentNames: string[] = [];

    selectedUsers.forEach(userId => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        // Get or create conversation
        const conv = messageStore.createConversation({
          userId: user.id,
          username: user.username,
          userAvatar: user.avatar
        });

        // Create the message
        const newMessage: Message = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
          senderId: 'currentUser', // Assuming current user is always 'currentUser'
          text: message || undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false,
          sharedPost: post ? {
            id: post.id,
            imageUrl: post.imageUrl || (post.imageUrls && post.imageUrls.length > 0 ? post.imageUrls[0] : ''),
            caption: post.caption,
            username: post.username,
            userAvatar: post.userAvatar
          } : undefined
        };

        messageStore.sendMessage(conv.id, newMessage);
        sentNames.push(user.name);
      }
    });

    if (sentNames.length > 0) {
      toast.success(`Sent to ${sentNames.length > 2 ? `${sentNames.length} people` : sentNames.join(', ')}!`);
    } else {
      toast.success('Sent!');
    }
    
    onClose();
  };

  // Fallback copy method for when Clipboard API is blocked
  const fallbackCopyToClipboard = (text: string) => {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // Ensure it's part of the layout but invisible
    textArea.style.position = 'fixed';
    textArea.style.left = '0';
    textArea.style.top = '0';
    textArea.style.opacity = '0';
    textArea.style.pointerEvents = 'none';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      return successful;
    } catch (err) {
      console.error('Fallback copy failed', err);
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  };

  const handleCopyLink = async () => {
    // Try fallback first to avoid permission errors
    const success = fallbackCopyToClipboard(postUrl);
    
    if (success) {
      setShowCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setShowCopied(false), 2000);
    } else {
      toast.error('Failed to copy link');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Check out this Vibe',
          url: postUrl,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="absolute inset-0" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-background/95 backdrop-blur-xl border border-white/10 rounded-t-[2rem] sm:rounded-[2rem] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-foreground">Share to</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-muted-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Search people..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-accent/5 border border-accent/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-accent/50 text-foreground placeholder:text-muted-foreground/50 transition-colors"
            autoFocus
          />
        </div>

        {/* Users List */}
        <div className="max-h-[300px] overflow-y-auto mb-6 space-y-2 pr-2 custom-scrollbar">
          {filteredUsers.length > 0 ? (
            filteredUsers.map(user => (
              <button
                key={user.id}
                onClick={() => toggleUser(user.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                  selectedUsers.includes(user.id) ? 'bg-accent/20 border border-accent/50' : 'hover:bg-accent/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-black" />
                  <div className="text-left">
                    <p className="font-bold text-sm text-foreground">{user.name}</p>
                    <p className="text-xs text-muted-foreground">@{user.username}</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                  selectedUsers.includes(user.id) ? 'bg-accent border-accent scale-110' : 'border-muted-foreground/30'
                }`}>
                  {selectedUsers.includes(user.id) && <Check size={14} className="text-white" />}
                </div>
              </button>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-8">No users found</p>
          )}
        </div>

        {/* Message Input */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Write a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-transparent border-b border-white/10 py-2 text-sm focus:outline-none focus:border-accent text-foreground placeholder:text-muted-foreground/50 transition-colors"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <div className="flex-1 grid grid-cols-2 gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center justify-center gap-2 py-3.5 bg-accent/10 hover:bg-accent/20 text-accent font-bold rounded-xl transition-colors"
            >
              {showCopied ? <Check size={18} /> : <Copy size={18} />}
              {showCopied ? 'Copied' : 'Copy Link'}
            </button>
            <button
              onClick={handleNativeShare}
              className="flex items-center justify-center gap-2 py-3.5 bg-accent/10 hover:bg-accent/20 text-accent font-bold rounded-xl transition-colors"
            >
              <Share2 size={18} />
              Share via...
            </button>
          </div>
        </div>
        <div className="mt-6">
           <button
            onClick={handleSend}
            disabled={selectedUsers.length === 0}
            className="w-full py-3.5 bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-accent/20 transition-all flex items-center justify-center gap-2"
          >
            <Send size={18} />
            {selectedUsers.length > 0 
              ? `Send to ${selectedUsers.length} ${selectedUsers.length === 1 ? 'person' : 'people'}`
              : 'Select people to send'}
          </button>
        </div>
      </div>
    </div>
  );
}