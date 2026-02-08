import { Trophy, TrendingUp, Medal, Award, Users, Globe } from "lucide-react";
import { Post } from "@/app/types";
import { useState } from "react";
import { FullScreenPostView } from "@/app/components/FullScreenPostView";
import { CommentsModal } from "@/app/components/CommentsModal";

// IDs and UserIDs are prefixed with 'l-' to avoid collisions with other pages
export const topPosts: (Post & { rank: number })[] = [
  {
    rank: 1,
    id: 'l-1',
    userId: 'l-user1',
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
    rank: 2,
    id: 'l-2',
    userId: 'l-user2',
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
    rank: 3,
    id: 'l-3',
    userId: 'l-user3',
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
    rank: 4,
    id: 'l-4',
    userId: 'l-user4',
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
    rank: 5,
    id: 'l-5',
    userId: 'l-user5',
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
    rank: 6,
    id: 'l-6',
    userId: 'l-user6',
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
    rank: 7,
    id: 'l-7',
    userId: 'l-user7',
    username: 'CoffeeLover',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=800&h=1000&fit=crop',
    caption: 'Morning brew perfection ☕',
    likes: 6543,
    comments: 234,
    shares: 76,
    timestamp: '2 days ago',
    isLiked: false,
    isSaved: false,
  },
  {
    rank: 8,
    id: 'l-8',
    userId: 'l-user8',
    username: 'TechGeek',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=1000&fit=crop',
    caption: 'Workspace goals 💻',
    likes: 5876,
    comments: 198,
    shares: 65,
    timestamp: '1 day ago',
    isLiked: false,
    isSaved: false,
  },
  {
    rank: 9,
    id: 'l-9',
    userId: 'l-user9',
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
    rank: 10,
    id: 'l-10',
    userId: 'l-user10',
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

// Mock friends list for demo purposes
const mockFriends = ['l-user1', 'l-user3', 'l-user6', 'l-user9'];

interface LeaderboardPageProps {
  onNavigateToPost?: (postId: string) => void;
  onViewProfile?: (userId: string, postId?: string) => void;
}

export function LeaderboardPage({ onNavigateToPost, onViewProfile }: LeaderboardPageProps = {}) {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [viewMode, setViewMode] = useState<'global' | 'friends'>('global');

  // Filter posts based on view mode
  const displayedPosts = viewMode === 'global' 
    ? topPosts 
    : topPosts.filter(post => mockFriends.includes(post.userId)).map((post, index) => ({
        ...post,
        rank: index + 1 // Re-rank for friends view
      }));

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="text-yellow-500" size={32} />;
      case 2:
        return <Medal className="text-gray-400" size={28} />;
      case 3:
        return <Award className="text-amber-700" size={28} />;
      default:
        return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 2:
        return 'from-gray-400/20 to-gray-500/20 border-gray-400/30';
      case 3:
        return 'from-amber-700/20 to-amber-800/20 border-amber-700/30';
      default:
        return 'from-secondary/50 to-muted/50 border-accent-foreground/10';
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-br from-accent via-accent to-secondary border-b border-accent-foreground/10">
        <div className="px-4 pt-6 pb-2">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-background" size={32} />
            <h1 className="text-3xl font-bold text-background">Top 10 This Week</h1>
          </div>
          <p className="text-background/80 text-sm mb-4">Most liked posts of the week</p>
          
          {/* Toggle Switch */}
          <div className="flex bg-black/20 backdrop-blur-sm p-1 rounded-xl mb-2">
            <button
              onClick={() => setViewMode('global')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                viewMode === 'global' 
                  ? 'bg-background text-accent shadow-lg' 
                  : 'text-background/70 hover:text-background hover:bg-white/10'
              }`}
            >
              <Globe size={16} />
              Global
            </button>
            <button
              onClick={() => setViewMode('friends')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                viewMode === 'friends' 
                  ? 'bg-background text-accent shadow-lg' 
                  : 'text-background/70 hover:text-background hover:bg-white/10'
              }`}
            >
              <Users size={16} />
              Friends
            </button>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {displayedPosts.length > 0 ? (
          displayedPosts.map((post) => (
            <div
              key={post.id}
              onClick={() => {
                if (onViewProfile) {
                  onViewProfile(post.userId);
                } else if (onNavigateToPost) {
                  onNavigateToPost(post.id);
                } else {
                  setSelectedPost(post);
                }
              }}
              className={`cursor-pointer bg-gradient-to-br ${getRankColor(post.rank)} border rounded-2xl overflow-hidden transition-transform hover:scale-[1.02] ${
                post.rank <= 3 ? 'shadow-lg' : ''
              }`}
            >
              <div 
                className="p-4"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPost(post);
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Rank */}
                  <div className="flex flex-col items-center gap-1 min-w-[60px]">
                    {post.rank <= 3 ? (
                      getRankIcon(post.rank)
                    ) : (
                      <div className="w-12 h-12 flex items-center justify-center bg-transparent">
                        <span className="text-xl font-bold text-foreground dark:text-white">#{post.rank}</span>
                      </div>
                    )}
                    {post.rank <= 3 && (
                      <span className="text-xl font-bold text-foreground dark:text-white">#{post.rank}</span>
                    )}
                  </div>

                  {/* Post Preview */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={post.userAvatar}
                        alt={post.username}
                        className="w-10 h-10 rounded-full border-2 border-accent"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-foreground dark:text-white truncate">{post.username}</p>
                        <p className="text-xs text-muted-foreground dark:text-gray-400">{post.timestamp}</p>
                      </div>
                    </div>
                    <p className="text-sm text-foreground dark:text-white mb-2 line-clamp-2">{post.caption}</p>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="font-bold text-accent flex items-center gap-1">
                        <TrendingUp size={14} />
                        {post.likes.toLocaleString()} likes
                      </span>
                      <span className="text-muted-foreground dark:text-gray-400">{post.comments} comments</span>
                      <span className="text-muted-foreground dark:text-gray-400">{post.shares} shares</span>
                    </div>
                  </div>

                  {/* Post Image */}
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <Users size={32} />
            </div>
            <p className="font-medium text-lg">No friends ranked yet</p>
            <p className="text-sm">Follow more people to see their top posts here!</p>
          </div>
        )}
      </div>

      {/* Post Modal */}
      {selectedPost && (
        <FullScreenPostView
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onLike={() => {}}
          onSave={() => {}}
          onComment={() => setShowComments(true)}
          onNavigateToProfile={(userId, postId) => onViewProfile?.(userId, postId)}
        />
      )}

      {/* Comments Modal */}
      {showComments && selectedPost && (
        <CommentsModal
          post={selectedPost}
          onClose={() => setShowComments(false)}
          onAddComment={(postId, comment) => {
            // Handle add comment
          }}
          onDeleteComment={(postId, commentId) => {
            // Handle delete comment
          }}
        />
      )}
    </div>
  );
}