import { useState, useEffect } from "react";
import { HomePage } from "@/app/components/HomePageView";
import { LeaderboardPage, topPosts } from "@/app/components/LeaderboardPage";
import { VenturePage, explorePosts } from "@/app/components/VenturePage";
import { MessagesPage } from "@/app/components/MessagesPage";
import { ProfilePage } from "@/app/components/ProfilePage";
import { CreatePostPage } from "@/app/components/CreatePostPage";
import { SettingsPage } from "@/app/components/SettingsPage";
import { LoginPage } from "@/app/components/LoginPage";
import { BottomNav } from "@/app/components/BottomNav";
import { UserProfile } from "@/app/components/UserProfile";
import { Post, Story } from "@/app/types";
import { supabase } from "@/app/supabaseClient";

// Initial stories data
const initialStories: Story[] = [
  {
    id: 'story-1',
    userId: 'user1',
    username: 'TravelDreamer',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1080&h=1350&fit=crop',
    timestamp: '2h ago',
    viewed: false,
  },
  {
    id: 'story-2',
    userId: 'user4',
    username: 'NaturePhotos',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1080&h=1350&fit=crop',
    timestamp: '4h ago',
    viewed: false,
  },
  {
    id: 'story-3',
    userId: 'user6',
    username: 'FitnessLife',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1080&h=1350&fit=crop',
    timestamp: '5h ago',
    viewed: false,
  },
  {
    id: 'story-4',
    userId: 'user1',
    username: 'TravelDreamer',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1080&h=1350&fit=crop',
    timestamp: '1h ago',
    viewed: false,
  }
];

export type Screen = 'home' | 'leaderboard' | 'venture' | 'messages' | 'profile' | 'create' | 'settings';

// Initial mock posts
const initialPosts: Post[] = [
  {
    id: '1',
    userId: 'user1',
    username: 'TravelDreamer',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=1000&fit=crop',
    caption: 'Paradise found! 🏝️',
    likes: 15420,
    comments: 892,
    shares: 234,
    timestamp: '2 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '2',
    userId: 'user2',
    username: 'FoodieHeaven',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=1000&fit=crop',
    caption: 'Homemade perfection 👨‍🍳✨',
    likes: 12834,
    comments: 567,
    shares: 198,
    timestamp: '3 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '3',
    userId: 'user3',
    username: 'UrbanExplorer',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&h=1000&fit=crop',
    caption: 'City lights never disappoint 🌃',
    likes: 11293,
    comments: 445,
    shares: 156,
    timestamp: '1 day ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '4',
    userId: 'user4',
    username: 'NaturePhotos',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop',
    caption: 'Mountain magic ⛰️',
    likes: 9876,
    comments: 389,
    shares: 134,
    timestamp: '4 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '5',
    userId: 'user5',
    username: 'PortraitPro',
    userAvatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&h=1000&fit=crop',
    caption: 'Golden hour perfection ✨',
    likes: 8654,
    comments: 312,
    shares: 98,
    timestamp: '5 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '6',
    userId: 'user6',
    username: 'FitnessLife',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=1000&fit=crop',
    caption: 'No excuses! 💪',
    likes: 7432,
    comments: 278,
    shares: 87,
    timestamp: '3 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '7',
    userId: 'user7',
    username: 'PetLover',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&h=1000&fit=crop',
    caption: 'Best friend ever 🐕',
    likes: 6789,
    comments: 234,
    shares: 76,
    timestamp: '2 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '8',
    userId: 'user8',
    username: 'ArchitectureDaily',
    userAvatar: 'https://images.unsplash.com/photo-1520813792240-56fc4a3765a7?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800&h=1000&fit=crop',
    caption: 'Modern design goals 🏢',
    likes: 5921,
    comments: 198,
    shares: 65,
    timestamp: '6 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '9',
    userId: 'user9',
    username: 'ArtisticSoul',
    userAvatar: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&h=1000&fit=crop',
    caption: 'Art speaks louder 🎨',
    likes: 5234,
    comments: 167,
    shares: 54,
    timestamp: '4 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    id: '10',
    userId: 'user10',
    username: 'FashionDaily',
    userAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=1000&fit=crop',
    caption: 'Style never fades 👗',
    likes: 4876,
    comments: 145,
    shares: 43,
    timestamp: '6 days ago',
    isLiked: false,
    isSaved: false,
  },
];

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [currentUserId] = useState('user123'); // Still mock, but should come from session
  const [userProfile, setUserProfile] = useState({
    name: 'Your Name',
    username: 'username',
    bio: 'Creator & Designer\nSan Francisco, CA\nLiving my best life',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop'
  });
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [initialChatUser, setInitialChatUser] = useState<{ userId: string; username: string; userAvatar: string } | null>(null);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [targetPostId, setTargetPostId] = useState<string | null>(null);
  const [followedUserIds, setFollowedUserIds] = useState<Set<string>>(new Set());
  const [userFollowerCounts, setUserFollowerCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoggedIn(!!session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const getUserFollowerCount = (userId: string) => {
    if (userFollowerCounts[userId] !== undefined) {
      return userFollowerCounts[userId];
    }
    // Generate stable hash for initial count
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % 10000 + 1000;
  };

  const handleFollowToggle = (targetUserId: string) => {
    const isFollowing = followedUserIds.has(targetUserId);
    
    setFollowedUserIds(prev => {
      const next = new Set(prev);
      if (isFollowing) next.delete(targetUserId);
      else next.add(targetUserId);
      return next;
    });
    
    setUserFollowerCounts(prev => {
      const currentCount = prev[targetUserId] !== undefined ? prev[targetUserId] : getUserFollowerCount(targetUserId);
      return {
        ...prev,
        [targetUserId]: isFollowing ? Math.max(0, currentCount - 1) : currentCount + 1
      };
    });
  };

  const handleAddPost = (newPost: Omit<Post, 'id' | 'userId' | 'username' | 'userAvatar' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'isLiked' | 'isSaved'>) => {
    const post: Post = {
      ...newPost,
      id: `post-${Date.now()}`,
      userId: currentUserId,
      username: userProfile.username || 'You',
      userAvatar: userProfile.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
      timestamp: 'now',
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false,
      isSaved: false,
    };
    
    setPosts([post, ...posts]);
  };

  const handleAddStory = (newStory: Story) => {
    const story: Story = {
      ...newStory,
      userId: currentUserId,
      username: userProfile.username || 'You',
      userAvatar: userProfile.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    };
    setStories(prev => [story, ...prev]);
  };

  const handleViewProfileChange = (id: string | null) => {
    setViewingProfileId(id);
  };

  const handleNavigateToMessages = (user?: { userId: string; username: string; userAvatar: string }) => {
    setViewingProfileId(null); // Close profile overlay if open
    
    if (user) {
      setInitialChatUser(user);
    } else {
      // If navigating generally, we can clear the deep link user to avoid auto-opening
      setInitialChatUser(null);
    }
    setCurrentScreen('messages');
  };

  const handleMessageBack = () => {
    // Return to home by default from messages
    setCurrentScreen('home');
    setInitialChatUser(null);
  };

  const handleNavigateToPost = (postId: string) => {
    setTargetPostId(postId);
    setCurrentScreen('home');
  };

  const handleNavigation = (screen: Screen) => {
    if (screen === 'home') {
      setViewingProfileId(null);
      setTargetPostId(null);
    }
    setCurrentScreen(screen);
  };

  // Logic to resolve user data for the profile overlay
  // Merge all posts to find user data
  const allPosts = [...posts, ...explorePosts, ...topPosts];
  // Deduplicate posts
  const uniquePostsMap = new Map();
  allPosts.forEach(post => {
    if (!uniquePostsMap.has(post.id)) {
      uniquePostsMap.set(post.id, post);
    }
  });
  const uniquePosts = Array.from(uniquePostsMap.values());

  const getProfileData = (id: string) => {
    const userFromPosts = uniquePosts.find(p => p.userId === id);
    if (userFromPosts) {
      return {
        userId: userFromPosts.userId,
        username: userFromPosts.username,
        avatar: userFromPosts.userAvatar,
        bio: `${userFromPosts.username} shares amazing content on Vibe!`
      };
    }
    if (id === currentUserId && userProfile) {
      return {
        userId: currentUserId,
        username: userProfile.username,
        avatar: userProfile.avatar,
        bio: userProfile.bio
      };
    }
    return null;
  };

  const viewingUser = viewingProfileId ? getProfileData(viewingProfileId) : null;
  const viewingUserPosts = viewingProfileId ? uniquePosts.filter(p => p.userId === viewingProfileId) : [];

  if (!isLoggedIn) {
    return <LoginPage onLogin={() => {}} />; // Callback not needed as onAuthStateChange handles it
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Screen Content */}
      <div className="relative h-screen pb-20 overflow-hidden">
        
        {/* Profile Overlay */}
        {viewingProfileId && (
          <div className="absolute inset-0 z-[60] bg-background animate-in slide-in-from-right duration-300">
            {viewingUser ? (
              <UserProfile
                userId={viewingUser.userId}
                username={viewingUser.username}
                displayName={viewingUser.username}
                avatar={viewingUser.avatar}
                bio={viewingUser.bio}
                followers={getUserFollowerCount(viewingUser.userId)}
                following={Math.floor(Math.random() * 1000) + 100}
                postsCount={viewingUserPosts.length}
                isFollowing={followedUserIds.has(viewingUser.userId)}
                posts={viewingUserPosts}
                onBack={() => setViewingProfileId(null)}
                isOwnProfile={viewingProfileId === currentUserId}
                initialPostId={targetPostId}
                onFollowToggle={() => handleFollowToggle(viewingUser.userId)}
                onNavigateToSettings={() => {
                  setViewingProfileId(null);
                  setCurrentScreen('settings');
                }}
                onNavigateToMessages={handleNavigateToMessages}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-background p-4 text-center">
                <h2 className="text-xl font-bold mb-2">User not found</h2>
                <button 
                    onClick={() => setViewingProfileId(null)}
                    className="px-4 py-2 bg-accent text-white rounded-xl"
                >
                    Go Back
                </button>
              </div>
            )}
          </div>
        )}

        {currentScreen === 'home' && (
          <HomePage 
            posts={posts} 
            setPosts={setPosts} 
            stories={stories}
            setStories={setStories}
            onAddStory={handleAddStory}
            onNavigateToMessages={handleNavigateToMessages} 
            viewingProfileId={null} // Pass null to prevent HomePage from rendering its internal profile view
            onViewProfile={handleViewProfileChange}
            userProfile={userProfile}
            currentUserId={currentUserId}
            initialPostId={targetPostId}
            onClearInitialPost={() => setTargetPostId(null)}
          />
        )}
        {currentScreen === 'leaderboard' && (
          <LeaderboardPage 
            onNavigateToPost={handleNavigateToPost}
            onViewProfile={(userId, postId) => {
              setViewingProfileId(userId);
              if (postId) setTargetPostId(postId);
              // Don't switch screen, just overlay profile
            }} 
          />
        )}
        {currentScreen === 'venture' && (
          <VenturePage 
            onViewProfile={(userId, postId) => {
              setViewingProfileId(userId);
              if (postId) setTargetPostId(postId);
              // Don't switch screen, just overlay profile
            }}
          />
        )}
        {currentScreen === 'messages' && (
          <MessagesPage 
            initialChatUser={initialChatUser} 
            onBack={handleMessageBack}
            onViewPost={(postId) => {
              setTargetPostId(postId);
              setCurrentScreen('home');
            }}
            onViewProfile={(user) => {
              const userId = typeof user === 'string' ? user : user.userId;
              setViewingProfileId(userId);
              // Don't switch screen
              
              if (typeof user !== 'string' && user) {
                setInitialChatUser(user);
              }
            }}
            currentUserProfile={{
              userId: currentUserId,
              username: userProfile.username,
              userAvatar: userProfile.avatar
            }}
          />
        )}
        {currentScreen === 'profile' && (
          <ProfilePage 
            userId={currentUserId} 
            userProfile={userProfile}
            posts={posts.filter(p => p.userId === currentUserId)}
            onOpenSettings={() => setCurrentScreen('settings')}
          />
        )}
        {currentScreen === 'settings' && (
          <SettingsPage 
            onBack={() => setCurrentScreen('profile')} 
            onLogout={() => supabase.auth.signOut()}
            userProfile={userProfile}
            onUpdateProfile={setUserProfile}
            savedPosts={posts.filter(p => p.isSaved)}
          />
        )}
        {currentScreen === 'create' && <CreatePostPage onAddPost={handleAddPost} onAddStory={handleAddStory} onClose={() => setCurrentScreen('home')} />}
      </div>

      {/* Bottom Navigation */}
      <BottomNav currentScreen={currentScreen} onNavigate={handleNavigation} />
    </div>
  );
}
