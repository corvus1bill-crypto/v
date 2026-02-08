import { useState } from "react";
import { Search, TrendingUp, Zap, Loader2 } from "lucide-react";
import { Post } from "@/app/types";
import { FullScreenPostView } from "@/app/components/FullScreenPostView";
import { CommentsModal } from "@/app/components/CommentsModal";

const categories = ['Trending', 'Photos', 'Videos', 'Debates', 'New'];

// IDs and UserIDs are prefixed with 'v-' to avoid collisions with other pages
export const explorePosts: Post[] = [
  {
    id: 'v-1',
    userId: 'v-user1',
    username: 'AdventureSeeker',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800&h=800&fit=crop',
    caption: 'Epic sunset views #nature #travel',
    likes: 3421,
    comments: 156,
    shares: 42,
    timestamp: '3h ago',
    isLiked: false,
    isSaved: false,
    type: 'image',
    tags: ['nature', 'travel', 'sunset', 'sky', 'outdoors']
  },
  {
    id: 'v-2',
    userId: 'v-user2',
    username: 'TechReviewer',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&h=800&fit=crop',
    caption: 'Latest tech setup #tech #workspace',
    likes: 5234,
    comments: 289,
    shares: 94,
    timestamp: '5h ago',
    isLiked: false,
    isSaved: false,
    type: 'image',
    tags: ['tech', 'technology', 'setup', 'workspace', 'gadgets', 'gaming']
  },
  {
    id: 'v-3',
    userId: 'v-user3',
    username: 'CoffeeAddict',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=800&fit=crop',
    caption: 'Perfect brew ☕ #coffee #morning',
    likes: 2847,
    comments: 134,
    shares: 56,
    timestamp: '7h ago',
    isLiked: false,
    isSaved: false,
    type: 'image',
    tags: ['coffee', 'drink', 'morning', 'lifestyle', 'cafe']
  },
  {
    id: 'v-4',
    userId: 'v-user4',
    username: 'FashionIcon',
    userAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=800&fit=crop',
    caption: 'OOTD vibes #fashion #style',
    likes: 6782,
    comments: 334,
    shares: 103,
    timestamp: '9h ago',
    isLiked: false,
    isSaved: false,
    type: 'video',
    tags: ['fashion', 'style', 'ootd', 'clothing', 'model']
  },
  {
    id: 'v-5',
    userId: 'v-user5',
    username: 'PetDaily',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&h=800&fit=crop',
    caption: 'Best boy 🐕 #dog #cute',
    likes: 8923,
    comments: 421,
    shares: 187,
    timestamp: '11h ago',
    isLiked: false,
    isSaved: false,
    type: 'video',
    tags: ['animals', 'dog', 'puppy', 'cute', 'pets']
  },
  {
    id: 'v-6',
    userId: 'v-user6',
    username: 'StreetArt',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&h=800&fit=crop',
    caption: 'Urban art scene #graffiti #art',
    likes: 4321,
    comments: 198,
    shares: 72,
    timestamp: '13h ago',
    isLiked: false,
    isSaved: false,
    type: 'image',
    tags: ['art', 'urban', 'graffiti', 'creative', 'street']
  },
];

interface VenturePageProps {
  onViewProfile?: (userId: string, postId?: string) => void;
}

export function VenturePage({ onViewProfile }: VenturePageProps = {}) {
  const [selectedCategory, setSelectedCategory] = useState('Trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [posts, setPosts] = useState<Post[]>(explorePosts);
  const [isLoading, setIsLoading] = useState(false);

  const handleLoadMore = () => {
    setIsLoading(true);
    // Simulate loading more posts
    setTimeout(() => {
      const newPosts = explorePosts.map(p => ({
        ...p,
        id: `v-${Date.now()}-${p.id}`,
        timestamp: 'Just now'
      }));
      setPosts(prev => [...prev, ...newPosts]);
      setIsLoading(false);
    }, 1000);
  };

  // Advanced Search Algorithm
  const filteredPosts = posts.filter(post => {
    // Category Filtering
    if (selectedCategory === 'Photos' && post.type !== 'image') return false;
    if (selectedCategory === 'Videos' && post.type !== 'video') return false;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    
    // 1. Content Type Detection
    if (query === 'video' || query === 'videos') {
      return post.type === 'video';
    }
    if (query === 'photo' || query === 'photos' || query === 'image' || query === 'images') {
      return post.type === 'image';
    }

    // 2. Metadata Matching (Username, Caption, Tags, Hashtags)
    const normalizedQuery = query.replace(/^#/, '');

    const matchesText = 
      post.username.toLowerCase().includes(query) || 
      post.caption.toLowerCase().includes(query);
      
    // Check tags (ignoring # if user typed it)
    const matchesTags = post.tags?.some(tag => tag.toLowerCase().includes(normalizedQuery));

    return matchesText || matchesTags;
  });

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-accent-foreground/10 backdrop-blur-lg">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-accent mb-4">Venture</h1>
          
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input
              type="text"
              placeholder="Search content, tags, or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-secondary rounded-full outline-none text-sm text-accent-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-accent text-background'
                    : 'bg-secondary text-accent-foreground hover:bg-muted'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="px-4 py-4">
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="relative aspect-square rounded-xl overflow-hidden bg-muted group cursor-pointer"
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={post.userAvatar}
                        alt={post.username}
                        className="w-6 h-6 rounded-full border border-white"
                      />
                      <p className="text-xs font-bold text-white truncate">{post.username}</p>
                    </div>
                    <p className="text-xs text-white/90 line-clamp-2 mb-2">{post.caption}</p>
                    <div className="flex items-center gap-3 text-xs text-white/80">
                      <span className="flex items-center gap-1">
                        <TrendingUp size={12} />
                        {post.likes > 1000 ? `${(post.likes / 1000).toFixed(1)}K` : post.likes}
                      </span>
                      <span>{post.comments} comments</span>
                    </div>
                  </div>
                </div>

                {/* Top Badge */}
                <div className="absolute top-2 right-2 px-2 py-1 bg-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Zap size={12} className="text-background" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
            <h3 className="text-lg font-bold text-foreground">No results found</h3>
            <p className="text-sm text-muted-foreground">Try searching for a different tag or keyword</p>
          </div>
        )}

        {/* Load More - Only show if not searching or if search yields results */}
        {!searchQuery && (
          <div className="flex justify-center mt-6 mb-4">
            <button 
              onClick={handleLoadMore}
              disabled={isLoading}
              className="px-6 py-3 bg-secondary text-accent font-medium rounded-full hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Loading...
                </>
              ) : (
                'Load More'
              )}
            </button>
          </div>
        )}
      </div>

      {/* Post Modal */}
      {selectedPost && (
        <FullScreenPostView
          posts={filteredPosts}
          initialPostId={selectedPost.id}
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
          onAddComment={() => {}}
          onDeleteComment={() => {}}
        />
      )}
    </div>
  );
}