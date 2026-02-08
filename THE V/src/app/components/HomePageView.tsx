import { useState, useRef, useEffect } from "react";
import { Search, Bell, MessageCircle, Sparkles, Zap, X, TrendingUp, Hash, Heart, UserPlus, AtSign, Settings } from "lucide-react";
import { Stories } from "@/app/components/Stories";
import { PostCard } from "@/app/components/PostCard";
import { CommentsModal } from "@/app/components/CommentsModal";
import { SettingsPage } from "@/app/components/SettingsPage";
import { UserProfile } from "@/app/components/UserProfile";
import { explorePosts } from "@/app/components/VenturePage";
import { FullScreenPostView } from "@/app/components/FullScreenPostView";
import { Post, Comment, Story } from "@/app/types";

// Mock data for posts
const mockPosts: Post[] = [
  {
    id: '1',
    userId: 'user1',
    username: 'TravelDreamer',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1080&h=1350&fit=crop',
    caption: 'Mountain vibes hitting different today 🏔️✨',
    likes: 2847,
    comments: 156,
    shares: 42,
    timestamp: '2h ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '2',
    userId: 'user2',
    username: 'FoodieHeaven',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1080&h=1350&fit=crop',
    caption: 'City lights never looked so good 🌃',
    likes: 5234,
    comments: 289,
    shares: 94,
    timestamp: '4h ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '3',
    userId: 'user3',
    username: 'UrbanExplorer',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1080&h=1350&fit=crop',
    caption: 'Homemade pasta from scratch! Recipe in bio 🍝👨‍🍳',
    likes: 8923,
    comments: 421,
    shares: 187,
    timestamp: '6h ago',
    isLiked: true,
    isSaved: false,
  },
  {
    id: '4',
    userId: 'user4',
    username: 'NaturePhotos',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1080&h=1350&fit=crop',
    caption: 'Morning workout done! Who else crushed their goals today? 💪',
    likes: 3421,
    comments: 198,
    shares: 56,
    timestamp: '8h ago',
    isLiked: false,
    isSaved: true,
  },
  {
    id: '5',
    userId: 'user5',
    username: 'PortraitPro',
    userAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1080&h=1350&fit=crop',
    caption: 'Paradise found 🏝️ Can you guess where this is?',
    likes: 6782,
    comments: 334,
    shares: 203,
    timestamp: '12h ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '6',
    userId: 'user6',
    username: 'FitnessLife',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1080&h=1350&fit=crop',
    caption: 'No excuses! 💪',
    likes: 7432,
    comments: 278,
    shares: 87,
    timestamp: '3 days ago',
    isLiked: false,
    isSaved: false,
  },
];

const trendingSearches = [
  { id: '1', text: 'Mountain', count: '2.5K' },
  { id: '2', text: 'City Lights', count: '1.8K' },
  { id: '3', text: 'Foodie', count: '3.2K' },
  { id: '4', text: 'Fitness', count: '1.5K' },
  { id: '5', text: 'Travel', count: '4.1K' },
];

const mockNotifications = [
  {
    id: '1',
    type: 'like',
    userId: 'user5',
    username: 'PortraitPro',
    userAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    message: 'liked your post',
    postImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop',
    postId: '1',
    timestamp: '2m ago',
    isNew: true,
  },
  {
    id: '2',
    type: 'comment',
    userId: 'user2',
    username: 'FoodieHeaven',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    message: 'commented: "Absolutely stunning! 🔥"',
    postImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=100&h=100&fit=crop',
    postId: '1',
    timestamp: '15m ago',
    isNew: true,
  },
  {
    id: '3',
    type: 'follow',
    userId: 'user4',
    username: 'NaturePhotos',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    message: 'started following you',
    timestamp: '1h ago',
    isNew: true,
  },
  {
    id: '4',
    type: 'mention',
    userId: 'user3',
    username: 'UrbanExplorer',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    message: 'mentioned you in a comment',
    postImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=100&h=100&fit=crop',
    postId: '3',
    timestamp: '3h ago',
    isNew: false,
  },
  {
    id: '5',
    type: 'like',
    userId: 'user1',
    username: 'TravelDreamer',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    message: 'liked your post',
    postImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=100&h=100&fit=crop',
    postId: '5',
    timestamp: '5h ago',
    isNew: false,
  },
];

interface HomePageProps {
  onNavigateToMessages: (user?: { userId: string; username: string; userAvatar: string }) => void;
  posts: Post[];
  setPosts: (posts: Post[]) => void;
  stories?: Story[];
  setStories?: React.Dispatch<React.SetStateAction<Story[]>>;
  onAddStory?: (story: Story) => void;
  viewingProfileId: string | null;
  onViewProfile: (id: string | null) => void;
  userProfile?: {
    name: string;
    username: string;
    bio: string;
    avatar: string;
  };
  currentUserId?: string;
  initialPostId?: string | null;
  onClearInitialPost?: () => void;
}

export function HomePage({ 
  onNavigateToMessages, 
  posts, 
  setPosts,
  stories,
  setStories,
  onAddStory,
  viewingProfileId, 
  onViewProfile, 
  userProfile, 
  currentUserId,
  initialPostId,
  onClearInitialPost
}: HomePageProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [lastStoryUserId, setLastStoryUserId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fullScreenPostId, setFullScreenPostId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Handle deep linking to specific post
  useEffect(() => {
    if (initialPostId) {
      // Small timeout to ensure DOM is ready and layout is stable
      const timer = setTimeout(() => {
        const element = document.getElementById(`post-${initialPostId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Clear the target so we don't scroll again on re-renders
          if (onClearInitialPost) onClearInitialPost();
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [initialPostId, onClearInitialPost]);

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
      ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
      : post
    ));
  };

  const handleSave = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
      ? { ...post, isSaved: !post.isSaved }
      : post
    ));
  };

  const handleAddComment = (postId: string, comment: Comment) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const updatedCommentsList = [...(post.commentsList || []), comment];
        return {
          ...post,
          commentsList: updatedCommentsList,
          comments: updatedCommentsList.length
        };
      }
      return post;
    }));
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const updatedCommentsList = (post.commentsList || []).filter(c => c.id !== commentId);
        return {
          ...post,
          commentsList: updatedCommentsList,
          comments: updatedCommentsList.length
        };
      }
      return post;
    }));
  };

  const selectedPost = posts.find(p => p.id === selectedPostId);

  // Get unique users from posts
  const postsUsers = Array.from(
    new Map(
      posts.map(post => [
        post.userId,
        {
          userId: post.userId,
          username: post.username,
          userAvatar: post.userAvatar,
        }
      ])
    ).values()
  );

  // Combine with current user profile if available
  const uniqueUsers = [...postsUsers];
  
  if (userProfile && currentUserId) {
    const existingIndex = uniqueUsers.findIndex(u => u.userId === currentUserId);
    const currentUserData = {
      userId: currentUserId,
      username: userProfile.username,
      userAvatar: userProfile.avatar,
    };

    if (existingIndex >= 0) {
      // Update existing user entry with latest profile data
      uniqueUsers[existingIndex] = currentUserData;
    } else {
      // Add current user if not in the list
      uniqueUsers.push(currentUserData);
    }
  }

  // Filter users based on search query
  const filteredUsers = searchQuery.trim()
    ? uniqueUsers.filter(user =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Combine local feed posts and explore posts for global search
  const allSearchablePosts = [...posts, ...explorePosts];
  
  // Filter posts based on search query (using Venture Page advanced logic)
  const filteredPosts = searchQuery.trim()
    ? allSearchablePosts.filter(post => {
        const query = searchQuery.toLowerCase().trim();
        const normalizedQuery = query.replace(/^#/, '');

        const matchesText = 
          post.caption.toLowerCase().includes(query) ||
          post.username.toLowerCase().includes(query);

        // Check tags (if available)
        const matchesTags = post.tags?.some(tag => tag.toLowerCase().includes(normalizedQuery));

        return matchesText || matchesTags;
      })
    : posts;

  if (showSettings) {
    return (
      <SettingsPage 
        onBack={() => setShowSettings(false)} 
        onLogout={() => {}} 
        savedPosts={posts.filter(p => p.isSaved)}
        userProfile={userProfile}
      />
    );
  }

  // If viewing a user profile, render it as a full page
  if (viewingProfileId) {
    const userFromPosts = posts.find(p => p.userId === viewingProfileId);
    const userPosts = posts.filter(p => p.userId === viewingProfileId);
    
    // Determine user data to display
    let displayUser;
    if (userFromPosts) {
        displayUser = {
            userId: userFromPosts.userId,
            username: userFromPosts.username,
            avatar: userFromPosts.userAvatar,
            bio: `${userFromPosts.username} shares amazing content on Vibe!`
        };
    } else if (viewingProfileId === currentUserId && userProfile) {
        displayUser = {
            userId: currentUserId,
            username: userProfile.username,
            avatar: userProfile.avatar,
            bio: userProfile.bio
        };
    }
    
    if (!displayUser) {
      return (
        <div className="h-full flex flex-col items-center justify-center bg-background p-4 text-center">
            <h2 className="text-xl font-bold mb-2">User not found</h2>
            <button 
                onClick={() => onViewProfile(null)}
                className="px-4 py-2 bg-accent text-white rounded-xl"
            >
                Go Back
            </button>
        </div>
      );
    }
    
    return (
      <div className="h-full bg-gradient-to-br from-background via-secondary/20 to-background overflow-hidden">
        <UserProfile
          userId={displayUser.userId}
          username={displayUser.username}
          displayName={displayUser.username}
          avatar={displayUser.avatar}
          bio={displayUser.bio}
          followers={Math.floor(Math.random() * 10000) + 1000}
          following={Math.floor(Math.random() * 1000) + 100}
          postsCount={userPosts.length}
          isFollowing={false}
          posts={userPosts}
          onBack={() => onViewProfile(null)}
          isOwnProfile={viewingProfileId === currentUserId}
          initialPostId={initialPostId}
          onNavigateToMessages={(user) => {
            // Keep viewingProfileId set so we can return to it
            onNavigateToMessages(user);
          }}
          onNavigateToSettings={() => setShowSettings(true)}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-background via-secondary/20 to-background">
      {/* Floating Header with Glassmorphism */}
      <div className="sticky top-0 z-40">
        <div className="mx-4 mt-4 mb-2 bg-background/40 backdrop-blur-2xl rounded-3xl border border-accent/20 shadow-xl shadow-accent/5">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-accent via-accent to-secondary rounded-2xl flex items-center justify-center shadow-lg shadow-accent/30 rotate-3 hover:rotate-6 transition-transform p-[2px] overflow-hidden">
                  <img 
                    src={userProfile?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"} 
                    alt="Profile" 
                    className="w-full h-full object-cover rounded-[14px] bg-background" 
                  />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background animate-pulse" />
              </div>
              <div>
                <span className="text-xl font-black bg-gradient-to-r from-accent via-secondary to-accent bg-clip-text text-transparent">
                  Vibe
                </span>
                <div className="flex items-center gap-1">
                  <Sparkles className="text-accent" size={10} />
                  <span className="text-xs text-muted-foreground">Your Feed</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowSearch(true)}
                className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 hover:from-accent/20 hover:to-accent/10 flex items-center justify-center transition-all group"
              >
                <Search className="text-accent group-hover:scale-110 transition-transform" size={20} />
              </button>
              <button 
                onClick={() => setShowNotifications(true)}
                className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 hover:from-accent/20 hover:to-accent/10 flex items-center justify-center transition-all group"
              >
                <Bell className="text-accent group-hover:rotate-12 transition-transform" size={20} />
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
              </button>
              <button
                onClick={() => {
                  onViewProfile(null);
                  onNavigateToMessages();
                }}
                className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 hover:from-accent/20 hover:to-accent/10 flex items-center justify-center transition-all group"
              >
                <MessageCircle className="text-accent group-hover:scale-110 transition-transform" size={20} />
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-accent to-secondary rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-background text-xs font-bold">5</span>
                </div>
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 hover:from-accent/20 hover:to-accent/10 flex items-center justify-center transition-all group"
              >
                <Settings className="text-accent group-hover:rotate-90 transition-transform" size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stories Section with New Design */}
      <Stories 
        stories={stories}
        onAddStory={onAddStory}
        onStoryView={(storyId) => {
           if (setStories && stories) {
             setStories(stories.map(s => s.id === storyId ? { ...s, viewed: true } : s));
           }
        }}
        onViewProfile={(userId, storyUserId) => {
          // Do not set lastStoryUserId here as it forces the stories component 
          // to re-open the story viewer via the initialUserId prop effect
          onViewProfile(userId);
        }}
        initialUserId={null}
      />

      {/* Feed with Unique Card Design */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-4 overscroll-none touch-pan-y select-none [&::-webkit-scrollbar]:hidden">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex justify-center pt-2">
            <button
              onClick={() => {
                if (scrollRef.current) scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                setPosts([]);
                setTimeout(() => setPosts(mockPosts), 800);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-accent/5 hover:bg-accent/10 border border-accent/10 rounded-full transition-all group cursor-pointer"
            >
              <Sparkles className="text-accent group-hover:rotate-180 transition-transform duration-700" size={14} />
              <span className="text-xs font-bold text-accent">Refresh Feed</span>
            </button>
          </div>

          {posts.map((post, index) => (
            <div
              key={post.id}
              id={`post-${post.id}`}
              className="animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <PostCard
                post={post}
                onLike={handleLike}
                onSave={handleSave}
                onComment={() => setSelectedPostId(post.id)}
                onNavigateToMessages={() => onNavigateToMessages()}
                onNavigateToProfile={(userId) => {
                  setLastStoryUserId(null);
                  onViewProfile(userId);
                }}
                onDelete={currentUserId && post.userId === currentUserId ? (postId) => {
                  setPosts(posts.filter(p => p.id !== postId));
                } : undefined}
              />
            </div>
          ))}
          
          {/* Load More Indicator */}
          <div className="flex justify-center py-8">
            <div className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-accent/10 via-secondary/10 to-accent/10 rounded-full border border-accent/20">
              <Zap className="text-accent animate-pulse" size={16} />
              <span className="text-sm font-medium text-accent">Loading more vibes...</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center">
          <div className="bg-gradient-to-br from-background via-background to-secondary/20 w-full h-full md:max-w-2xl md:h-[90vh] md:rounded-[2rem] overflow-hidden flex flex-col border-0 md:border md:border-accent/20 shadow-2xl">
            {/* Search Header */}
            <div className="relative overflow-hidden flex-shrink-0">
              <div className="absolute inset-0 bg-gradient-to-r from-accent/20 via-secondary/20 to-accent/20" />
              <div className="relative px-6 py-4 border-b border-accent/20 backdrop-blur-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1">
                    <div className="bg-gradient-to-r from-accent/15 to-accent/5 rounded-3xl border-2 border-accent/30 overflow-hidden">
                      <div className="flex items-center gap-3 px-5 py-3">
                        <Search className="text-accent" size={20} />
                        <input
                          type="text"
                          placeholder="Search @users, posts, #tags..."
                          value={searchQuery}
                          onChange={(e) => {
                            // Strip '@' to help users searching for usernames
                            const val = e.target.value;
                            setSearchQuery(val.startsWith('@') ? val.substring(1) : val);
                          }}
                          autoFocus
                          className="flex-1 bg-transparent outline-none text-base text-foreground placeholder:text-muted-foreground font-medium"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowSearch(false);
                      setSearchQuery('');
                    }}
                    className="w-10 h-10 rounded-2xl bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-all group"
                  >
                    <X className="text-accent group-hover:rotate-90 transition-transform" size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Search Results / Trending */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {!searchQuery.trim() ? (
                // Trending Section
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="text-accent" size={20} />
                    <h3 className="font-bold text-lg text-foreground">Trending Now</h3>
                  </div>
                  {trendingSearches.map((trending, index) => (
                    <button
                      key={trending.id}
                      onClick={() => setSearchQuery(trending.text)}
                      className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-accent/10 to-transparent rounded-2xl border border-accent/10 hover:from-accent/20 hover:to-accent/5 transition-all group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Hash className="text-accent" size={18} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-sm text-foreground">{trending.text}</p>
                          <p className="text-xs text-muted-foreground">{trending.count} posts</p>
                        </div>
                      </div>
                      <Search className="text-muted-foreground group-hover:text-accent transition-colors" size={16} />
                    </button>
                  ))}
                </div>
              ) : (
                // Search Results
                <div className="space-y-6">
                  {filteredUsers.length === 0 && filteredPosts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-4">
                        <Search className="text-accent" size={32} />
                      </div>
                      <p className="font-bold text-lg text-foreground mb-2">No results found</p>
                      <p className="text-sm text-muted-foreground">Try searching for something else</p>
                    </div>
                  ) : (
                    <>
                      {/* Users Section */}
                      {filteredUsers.length > 0 && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 mb-3">
                            <UserPlus className="text-accent" size={20} />
                            <h3 className="font-bold text-lg text-foreground">
                              Users ({filteredUsers.length})
                            </h3>
                          </div>
                          {filteredUsers.map((user, index) => (
                            <button
                              key={user.userId}
                              onClick={() => {
                                setLastStoryUserId(null);
                                onViewProfile(user.userId);
                                setShowSearch(false);
                                setSearchQuery('');
                              }}
                              className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-accent/10 to-transparent rounded-2xl border border-accent/10 hover:from-accent/20 hover:to-accent/5 transition-all group"
                              style={{ animationDelay: `${index * 50}ms` }}
                            >
                              <img
                                src={user.userAvatar}
                                alt={user.username}
                                className="w-14 h-14 rounded-2xl border-2 border-accent/30"
                              />
                              <div className="flex-1 text-left">
                                <p className="font-bold text-base text-foreground">{user.username}</p>
                                <p className="text-xs text-muted-foreground">@{user.username.toLowerCase()}</p>
                              </div>
                              <div className="px-4 py-2 bg-accent/20 rounded-xl group-hover:bg-accent/30 transition-colors">
                                <span className="text-xs font-bold text-accent">View Profile</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Posts Section */}
                      {filteredPosts.length > 0 && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="text-accent" size={20} />
                            <h3 className="font-bold text-lg text-foreground">
                              Posts ({filteredPosts.length})
                            </h3>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {filteredPosts.map((post, index) => (
                              <button
                                key={post.id}
                                onClick={() => {
                                  setShowSearch(false);
                                  setSearchQuery('');
                                  setFullScreenPostId(post.id);
                                }}
                                className="relative aspect-[4/5] rounded-xl overflow-hidden bg-secondary group"
                                style={{ animationDelay: `${index * 50}ms` }}
                              >
                                <img
                                  src={post.imageUrl}
                                  alt={post.caption}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                  <p className="text-white text-xs font-bold truncate">@{post.username}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Heart size={12} className="text-white fill-white" />
                                    <span className="text-[10px] text-white/90">{post.likes}</span>
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {showNotifications && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center">
          <div className="bg-gradient-to-br from-background via-background to-secondary/20 w-full h-full md:max-w-2xl md:h-[90vh] md:rounded-[2rem] overflow-hidden flex flex-col border-0 md:border md:border-accent/20 shadow-2xl">
            <div className="relative px-6 py-4 border-b border-accent/20 backdrop-blur-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="text-accent" size={20} />
                <h3 className="font-bold text-lg text-foreground">Notifications</h3>
                <div className="w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
              </div>
              <button
                onClick={() => setShowNotifications(false)}
                className="w-10 h-10 rounded-2xl bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-all group"
              >
                <X className="text-accent group-hover:rotate-90 transition-transform" size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                {mockNotifications.map((notification, index) => (
                  <div
                    key={notification.id}
                    className={`flex items-start gap-4 p-4 rounded-2xl transition-all ${
                      notification.isNew 
                        ? 'bg-gradient-to-r from-accent/10 to-transparent border border-accent/20' 
                        : 'hover:bg-accent/5 border border-transparent'
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="relative">
                      <img 
                        src={notification.userAvatar} 
                        alt={notification.username} 
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-accent/20"
                      />
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-background ${
                        notification.type === 'like' ? 'bg-pink-500' :
                        notification.type === 'comment' ? 'bg-blue-500' :
                        notification.type === 'follow' ? 'bg-green-500' :
                        'bg-purple-500'
                      }`}>
                        {notification.type === 'like' && <Heart size={10} className="text-white fill-white" />}
                        {notification.type === 'comment' && <MessageCircle size={10} className="text-white fill-white" />}
                        {notification.type === 'follow' && <UserPlus size={10} className="text-white" />}
                        {notification.type === 'mention' && <AtSign size={10} className="text-white" />}
                      </div>
                    </div>
                    
                    <div className="flex-1 pt-1">
                      <p className="text-sm text-foreground">
                        <span className="font-bold hover:underline cursor-pointer" onClick={() => {
                          onViewProfile(notification.userId);
                          setShowNotifications(false);
                        }}>{notification.username}</span>
                        {' '}
                        <span className="text-muted-foreground">{notification.message}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.timestamp}</p>
                    </div>

                    {notification.postImage && (
                      <img 
                        src={notification.postImage} 
                        alt="Post" 
                        className="w-12 h-12 rounded-lg object-cover bg-secondary"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Screen Post View */}
      {fullScreenPostId && (
        <FullScreenPostView
            postId={fullScreenPostId}
            onClose={() => setFullScreenPostId(null)}
            onNavigateToProfile={(userId) => {
                setFullScreenPostId(null);
                onViewProfile(userId);
            }}
        />
      )}

      {selectedPostId && (
        <CommentsModal
          isOpen={true}
          onClose={() => setSelectedPostId(null)}
          post={selectedPost!}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
        />
      )}
    </div>
  );
}
