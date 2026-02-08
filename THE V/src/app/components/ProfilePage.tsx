import { useState } from "react";
import { Settings, Grid, TrendingUp, X, Search } from "lucide-react";
import { Post } from "@/app/types";
import { FullScreenPostView } from "@/app/components/FullScreenPostView";
import { CommentsModal } from "@/app/components/CommentsModal";
import { ShareModal } from "@/app/components/ShareModal";

// --- Types & Mock Data ---

interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isFollowing: boolean;
}

const mockFollowers: User[] = [
  { id: '1', name: 'Alice Smith', username: 'alicesmith', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', isFollowing: true },
  { id: '2', name: 'Bob Jones', username: 'bobjones', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop', isFollowing: false },
  { id: '3', name: 'Charlie Day', username: 'charlie', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', isFollowing: true },
  { id: '4', name: 'Dana White', username: 'dana_w', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop', isFollowing: false },
  { id: '5', name: 'Evan Peters', username: 'evan_p', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop', isFollowing: true },
];

const mockFollowing: User[] = [
  { id: '1', name: 'Alice Smith', username: 'alicesmith', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', isFollowing: true },
  { id: '3', name: 'Charlie Day', username: 'charlie', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', isFollowing: true },
  { id: '5', name: 'Evan Peters', username: 'evan_p', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop', isFollowing: true },
];

// Fallback posts if no posts are provided
const defaultUserPosts: Post[] = [
  {
    id: '1',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800&h=800&fit=crop',
    caption: 'Amazing sunset',
    likes: 2847,
    comments: 156,
    shares: 42,
    timestamp: '2 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '2',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?w=800&h=800&fit=crop',
    caption: 'City vibes',
    likes: 5234,
    comments: 289,
    shares: 94,
    timestamp: '4 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '3',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687221080-5cb261c645cb?w=800&h=800&fit=crop',
    caption: 'Coffee time',
    likes: 3421,
    comments: 198,
    shares: 56,
    timestamp: '1 week ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '4',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687220923-c58b9a4592ae?w=800&h=800&fit=crop',
    caption: 'Weekend adventure',
    likes: 6782,
    comments: 334,
    shares: 103,
    timestamp: '1 week ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '5',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    caption: 'Nature beauty',
    likes: 8923,
    comments: 421,
    shares: 187,
    timestamp: '2 weeks ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '6',
    userId: 'user123',
    username: 'YourUsername',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687218147-9806132dc697?w=800&h=800&fit=crop',
    caption: 'Urban exploration',
    likes: 4321,
    comments: 198,
    shares: 72,
    timestamp: '2 weeks ago',
    isLiked: false,
    isSaved: false,
  },
];

// --- Sub-Components ---

function UserListModal({ 
  title, 
  users, 
  onClose,
  onToggleFollow 
}: { 
  title: string; 
  users: User[]; 
  onClose: () => void;
  onToggleFollow: (userId: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="absolute inset-0" 
        onClick={onClose} 
        aria-label="Close modal"
      />
      <div className="relative w-full h-[85vh] sm:h-[600px] sm:w-[400px] bg-background border border-white/10 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
          <div className="w-8" /> {/* Spacer for centering */}
          <h2 className="text-lg font-bold text-foreground">{title}</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input 
              type="text" 
              placeholder="Search" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-secondary/50 border border-transparent focus:border-accent text-foreground text-sm rounded-xl py-2 pl-9 pr-4 outline-none transition-all placeholder:text-muted-foreground/50"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {filteredUsers.length > 0 ? (
            filteredUsers.map(user => (
              <div key={user.id} className="flex items-center gap-3">
                <img 
                  src={user.avatar} 
                  alt={user.username}
                  className="w-12 h-12 rounded-full bg-muted object-cover border border-white/5" 
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFollow(user.id);
                  }}
                  className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all active:scale-95 ${
                    user.isFollowing 
                      ? 'bg-secondary text-foreground hover:bg-muted border border-white/10' 
                      : 'bg-accent text-white hover:bg-accent/90 shadow-[0_0_10px_rgba(255,122,46,0.3)]'
                  }`}
                >
                  {user.isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <p>No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Main Component ---

interface ProfilePageProps {
  userId: string;
  userProfile?: {
    name: string;
    username: string;
    bio: string;
    avatar: string;
  };
  posts?: Post[]; // New prop for passing real posts
  onOpenSettings?: () => void;
  onNavigateToPost?: (postId: string) => void;
}

export function ProfilePage({ 
  userId, 
  userProfile, 
  posts, 
  onOpenSettings, 
  onNavigateToPost 
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<'posts' | 'leaderboard'>('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  
  // New state for user lists
  const [activeUserList, setActiveUserList] = useState<'followers' | 'following' | null>(null);
  const [followers, setFollowers] = useState(mockFollowers);
  const [following, setFollowing] = useState(mockFollowing);

  const isOwnProfile = userId === 'user123';

  // Use passed profile or defaults
  const displayProfile = userProfile || {
    name: 'Your Display Name',
    username: 'YourUsername',
    bio: '🎨 Creator & Designer\n📍 San Francisco, CA\n✨ Living my best life',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop'
  };

  // Use passed posts or fallback to defaults if none provided
  const displayPosts = posts || defaultUserPosts;

  const handlePostClick = (post: Post) => {
    if (onNavigateToPost) {
      onNavigateToPost(post.id);
    } else {
      setSelectedPost(post);
    }
  };

  const handleToggleFollowUser = (listType: 'followers' | 'following', userId: string) => {
    // Find the user object first - could be in either list
    let targetUser = listType === 'followers' 
      ? followers.find(u => u.id === userId)
      : following.find(u => u.id === userId);

    if (!targetUser) return;

    const isNowFollowing = !targetUser.isFollowing;

    // 1. Update Followers List (just update the flag, don't add/remove people from this list)
    // Followers are people who follow ME, my action of following THEM doesn't remove them as a follower.
    setFollowers(prev => prev.map(u => 
      u.id === userId ? { ...u, isFollowing: isNowFollowing } : u
    ));

    // 2. Update Following List (Add or Remove people)
    // Following are people I follow. If I follow someone, they go here. If I unfollow, they leave.
    if (isNowFollowing) {
      // Add to following list if not present
      setFollowing(prev => {
        if (prev.some(u => u.id === userId)) {
           // Already there, just update flag
           return prev.map(u => u.id === userId ? { ...u, isFollowing: true } : u);
        }
        // Add new
        return [...prev, { ...targetUser!, isFollowing: true }];
      });
    } else {
      // Remove from following list
      setFollowing(prev => prev.filter(u => u.id !== userId));
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-accent-foreground/10 backdrop-blur-lg px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-accent">Profile</h1>
          {isOwnProfile && (
            <button 
              onClick={onOpenSettings}
              className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
            >
              <Settings className="text-accent" size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-4 py-6">
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar */}
          <div className="relative">
            <img
              src={displayProfile.avatar}
              alt={displayProfile.name}
              className="w-24 h-24 rounded-full border-4 border-accent object-cover"
            />
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-background" />
          </div>

          {/* Stats */}
          <div className="flex-1 grid grid-cols-3 gap-1 text-center">
            <div className="py-1">
              <p className="text-xl font-bold text-foreground">{displayPosts.length}</p>
              <p className="text-xs text-muted-foreground">Posts</p>
            </div>
            
            <button 
              onClick={() => setActiveUserList('followers')}
              className="py-1 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <p className="text-xl font-bold text-foreground group-hover:text-accent transition-colors">{followers.length}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </button>
            
            <button 
              onClick={() => setActiveUserList('following')}
              className="py-1 hover:bg-white/5 rounded-lg transition-colors group"
            >
              <p className="text-xl font-bold text-foreground group-hover:text-accent transition-colors">{following.length}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </button>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-4">
          <p className="font-bold text-sm text-foreground mb-1">{displayProfile.name}</p>
          <p className="text-sm text-foreground whitespace-pre-line">{displayProfile.bio}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {isOwnProfile ? (
            <>
              <button 
                onClick={onOpenSettings}
                className="flex-1 px-4 py-2 bg-secondary text-accent font-medium rounded-full hover:bg-muted transition-colors"
              >
                Edit Profile
              </button>
              <button 
                onClick={() => setShowShareModal(true)}
                className="flex-1 px-4 py-2 bg-secondary text-accent font-medium rounded-full hover:bg-muted transition-colors"
              >
                Share Profile
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsFollowing(!isFollowing)}
                className={`flex-1 px-4 py-2 font-medium rounded-full transition-colors ${
                  isFollowing
                    ? 'bg-secondary text-accent hover:bg-muted'
                    : 'bg-accent text-background hover:bg-accent/90'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="flex-1 px-4 py-2 bg-secondary text-accent font-medium rounded-full hover:bg-muted transition-colors">
                Message
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-[57px] z-30 bg-background border-b border-accent-foreground/10">
        <div className="flex">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 transition-colors ${
              activeTab === 'posts'
                ? 'border-accent text-accent'
                : 'border-transparent text-muted-foreground'
            }`}
          >
            <Grid size={18} />
            <span className="text-sm font-medium">Posts</span>
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 border-b-2 transition-colors ${
              activeTab === 'leaderboard'
                ? 'border-accent text-accent'
                : 'border-transparent text-muted-foreground'
            }`}
          >
            <TrendingUp size={18} />
            <span className="text-sm font-medium">Leaderboard</span>
          </button>

        </div>
      </div>

      {/* Content */}
      <div className="px-1 py-1 pb-20">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-3 gap-1">
            {displayPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => handlePostClick(post)}
                className="aspect-square bg-muted overflow-hidden cursor-pointer group relative"
              >
                <img
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1643473218649-7b3e02239423?w=800&q=80'}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div 
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    post.imageUrl 
                      ? "bg-black/20 opacity-0 group-hover:opacity-100" 
                      : "opacity-100 bg-cover bg-center"
                  }`}
                  style={!post.imageUrl ? { backgroundImage: 'url(https://images.unsplash.com/photo-1643473218649-7b3e02239423?w=800&q=80)' } : undefined}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="p-8 text-center">
            <TrendingUp className="mx-auto mb-4 text-muted-foreground" size={48} />
            <p className="text-muted-foreground">No leaderboard appearances yet</p>
            <p className="text-sm text-muted-foreground mt-2">Keep posting great content!</p>
          </div>
        )}


      </div>

      {/* Full Screen Post View Modal */}
      {selectedPost && (
        <FullScreenPostView
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onLike={() => {}}
          onSave={() => {}}
          onComment={() => setShowComments(true)}
          onNavigateToProfile={() => setSelectedPost(null)}
        />
      )}

      {/* Comments Modal */}
      {showComments && selectedPost && (
        <CommentsModal
          post={selectedPost}
          onClose={() => setShowComments(false)}
          onAddComment={(postId, comment) => {
            console.log("Added comment:", comment);
          }}
          onDeleteComment={(postId, commentId) => {
            console.log("Deleted comment:", commentId);
          }}
        />
      )}

      {/* Followers Modal */}
      {activeUserList === 'followers' && (
        <UserListModal 
          title="Followers" 
          users={followers} 
          onClose={() => setActiveUserList(null)}
          onToggleFollow={(id) => handleToggleFollowUser('followers', id)}
        />
      )}

      {/* Following Modal */}
      {activeUserList === 'following' && (
        <UserListModal 
          title="Following" 
          users={following} 
          onClose={() => setActiveUserList(null)}
          onToggleFollow={(id) => handleToggleFollowUser('following', id)}
        />
      )}

      {/* Share Profile Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        postUrl={`https://vibe.app/p/${userId}?u=${displayProfile.username}`}
      />
    </div>
  );
}