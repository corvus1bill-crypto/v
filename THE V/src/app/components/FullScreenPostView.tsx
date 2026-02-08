import { useState, useRef, useEffect } from "react";
import { Heart, MessageCircle, Send, MoreVertical, X, EyeOff, Link as LinkIcon, Flag, Bookmark, UserX, Trash2 } from "lucide-react";
import { Post, Comment } from "@/app/types";
import { ShareModal } from "@/app/components/ShareModal";
import { CommentsModal } from "@/app/components/CommentsModal";

interface FullScreenPostViewProps {
  post?: Post; // Legacy support
  posts?: Post[]; // List of posts to scroll through
  initialPostId?: string; // ID to start at
  onClose: () => void;
  onLike: (postId: string) => void;
  onSave: (postId: string) => void;
  onComment: (postId: string) => void;
  onNavigateToProfile?: (userId: string, postId?: string) => void;
  // Optional props for comments management if parent provides them
  onAddComment?: (postId: string, comment: Comment) => void;
  onDeleteComment?: (postId: string, commentId: string) => void;
  onDelete?: (postId: string) => void; // Added to match PostCard capability if passed
}

export function FullScreenPostView({ 
  post: singlePost,
  posts: providedPosts,
  initialPostId,
  onClose,
  onLike,
  onSave,
  onComment,
  onNavigateToProfile,
  onAddComment,
  onDeleteComment,
  onDelete
}: FullScreenPostViewProps) {
  // Normalize posts and initialize local state for optimistic updates
  const initialPosts = providedPosts || (singlePost ? [singlePost] : []);
  const [posts, setPosts] = useState(initialPosts);
  
  const initialIndex = initialPostId 
    ? initialPosts.findIndex(p => p.id === initialPostId) 
    : 0;
  
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasScrolledToInitial, setHasScrolledToInitial] = useState(false);

  // Load saved state from localStorage on mount
  useEffect(() => {
    try {
      // Migrate or read from new key
      const savedDataRaw = localStorage.getItem('vibe_saved_posts_data');
      let savedPostIds: string[] = [];
      
      if (savedDataRaw) {
        const savedPosts = JSON.parse(savedDataRaw);
        if (Array.isArray(savedPosts)) {
          savedPostIds = savedPosts.map((p: Post) => p.id);
        }
      } else {
        // Fallback/Migration from old ID list if exists
        const oldSavedIdsRaw = localStorage.getItem('vibe_saved_posts');
        if (oldSavedIdsRaw) {
          savedPostIds = JSON.parse(oldSavedIdsRaw);
        }
      }

      if (savedPostIds.length > 0) {
        setPosts(currentPosts => currentPosts.map(p => ({
          ...p,
          isSaved: savedPostIds.includes(p.id) || p.isSaved
        })));
      }
    } catch (error) {
      console.error('Error loading saved posts:', error);
    }
  }, []);

  // Scroll to initial post on mount
  useEffect(() => {
    if (containerRef.current && !hasScrolledToInitial) {
      const element = containerRef.current.children[currentIndex] as HTMLElement;
      if (element) {
        element.scrollIntoView({ behavior: 'auto' });
        setHasScrolledToInitial(true);
      }
    }
  }, [currentIndex, hasScrolledToInitial]);

  // Track scroll to update current index (for URL updates or logic if needed)
  const handleScroll = () => {
    if (containerRef.current) {
      const index = Math.round(containerRef.current.scrollTop / containerRef.current.clientHeight);
      if (index !== currentIndex && index >= 0 && index < posts.length) {
        setCurrentIndex(index);
      }
    }
  };

  const currentPost = posts[currentIndex];

  const handleLike = (post: Post) => {
    // Optimistic update
    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likes: isLiked ? p.likes + 1 : p.likes - 1
        };
      }
      return p;
    });
    setPosts(updatedPosts);
    onLike(post.id);
  };

  const handleSave = (post: Post) => {
    const newIsSaved = !post.isSaved;
    
    // Optimistic update in UI
    const updatedPosts = posts.map(p => {
      if (p.id === post.id) {
        return {
          ...p,
          isSaved: newIsSaved
        };
      }
      return p;
    });
    setPosts(updatedPosts);
    
    // Persist full post object to localStorage
    try {
      const savedDataRaw = localStorage.getItem('vibe_saved_posts_data');
      let savedPosts: Post[] = savedDataRaw ? JSON.parse(savedDataRaw) : [];
      
      if (newIsSaved) {
        // Add if not exists
        if (!savedPosts.some(p => p.id === post.id)) {
          // Store with isSaved = true
          savedPosts.push({ ...post, isSaved: true });
        }
      } else {
        // Remove
        savedPosts = savedPosts.filter(p => p.id !== post.id);
      }
      
      localStorage.setItem('vibe_saved_posts_data', JSON.stringify(savedPosts));
      
      // Also update the old key for backward compatibility or other components using it (optional, but good for safety)
      localStorage.setItem('vibe_saved_posts', JSON.stringify(savedPosts.map(p => p.id)));
      
    } catch (error) {
      console.error('Error saving post state:', error);
    }

    onSave(post.id);
  };

  const handleShare = () => {
    setShowShareModal(true);
  };
  
  const handleCopyLink = () => {
    if (!currentPost) return;
    const postUrl = `https://vibe.app/p/${currentPost.id}`;
    
    // Use fallback directly to avoid NotAllowedError from Permissions Policy in some environments
    fallbackCopyToClipboard(postUrl);
    
    setShowOptionsMenu(false);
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
      if (successful) {
        alert('Link copied to clipboard!');
      } else {
        throw new Error('Copy command failed');
      }
    } catch (err) {
      console.error('Copy failed', err);
      prompt('Copy this link:', text);
    }
    
    document.body.removeChild(textArea);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black animate-in slide-in-from-bottom duration-300">
      {/* Scroll Container */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory bg-background scroll-smooth no-scrollbar"
        style={{ scrollBehavior: 'smooth' }}
      >
        {posts.map((post, index) => (
          <div 
            key={post.id} 
            className="w-full h-full flex flex-col items-center relative snap-start shrink-0"
          >
            {/* Full Screen Post Container */}
            <div className="w-full h-full flex flex-col relative">
              
              {/* Header */}
              <div className="absolute top-0 left-0 right-0 px-6 py-4 flex items-center justify-between z-30">
                <div className="flex items-center gap-3 bg-background/80 backdrop-blur-md px-2 pl-2 pr-5 py-2 rounded-full border border-white/10 mt-12">
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => onNavigateToProfile?.(post.userId, post.id)}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-black/10 group-hover:scale-105 transition-transform">
                      <img
                        src={post.userAvatar}
                        alt={post.username}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span 
                      className="font-bold text-sm text-foreground group-hover:text-black/70 transition-colors leading-tight cursor-pointer"
                      onClick={() => onNavigateToProfile?.(post.userId, post.id)}
                    >
                      {post.username}
                    </span>
                    <span className="text-[10px] text-foreground/70 font-medium leading-tight tracking-wide">Original Audio</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-12">
                   <button 
                    onClick={() => setShowOptionsMenu(!showOptionsMenu)}
                    className="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center transition-all backdrop-blur-md"
                  >
                    <MoreVertical className="text-foreground" size={20} />
                  </button>
                  <button 
                    onClick={onClose} 
                    className="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center transition-all backdrop-blur-md"
                  >
                    <X className="text-foreground" size={20} />
                  </button>
                </div>
              </div>

              {/* Main Content - Full Height Flex */}
              <div className="flex-1 flex flex-col relative h-full">
                
                {/* Image Area - Takes available space */}
                <div className="flex-1 w-full h-full flex items-center justify-center relative p-0 overflow-hidden bg-black/5">
                  {/* Main Image */}
                  <img 
                    src={post.imageUrls?.[0] || post.imageUrl || "https://images.unsplash.com/photo-1643473218649-7b3e02239423?w=800&q=80"} 
                    alt={post.caption} 
                    className="w-full h-full object-contain relative z-10"
                  />
                </div>

                {/* Footer Controls */}
                <div className="absolute bottom-0 left-0 right-0 z-20 pt-12 pb-12 px-6 md:pt-6 md:pb-6 md:px-4 bg-transparent">
                  
                  {/* Action Buttons - Symmetrical Layout */}
                  <div className="flex items-center justify-start gap-3 mb-6 md:mb-3">
                    <button
                      onClick={() => {
                        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
                        handleLike(post);
                      }}
                      className="w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-black/5 backdrop-blur-xl border border-black/5 shadow-sm hover:bg-black/10 transition-all active:scale-90 group"
                    >
                      <Heart
                        className={`${post.isLiked ? 'text-red-600 fill-red-600' : 'text-foreground'} transition-transform group-active:scale-75`}
                        size={24}
                      />
                    </button>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
                        setShowComments(true);
                      }}
                      className="w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-black/5 backdrop-blur-xl border border-black/5 shadow-sm hover:bg-black/10 transition-all active:scale-90 group"
                    >
                      <MessageCircle className="text-foreground transition-transform group-hover:-rotate-12" size={24} />
                    </button>

                    <button 
                      onClick={async () => {
                        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
                        if (typeof navigator !== 'undefined' && navigator.share) {
                          try {
                            await navigator.share({
                              title: `Post by ${post.username}`,
                              text: post.caption,
                              url: `https://vibe.app/p/${post.id}`
                            });
                          } catch (err) {
                            // If user cancels or share fails, fallback to internal modal
                            handleShare();
                          }
                        } else {
                          handleShare();
                        }
                      }}
                      className="w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-black/5 backdrop-blur-xl border border-black/5 shadow-sm hover:bg-black/10 transition-all active:scale-90 group"
                    >
                      <Send className="text-foreground transition-transform group-hover:scale-110 -ml-0.5 mt-0.5" size={22} />
                    </button>

                    <button
                      onClick={() => {
                        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
                        handleSave(post);
                      }}
                      className="w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-black/5 backdrop-blur-xl border border-black/5 shadow-sm hover:bg-black/10 transition-all active:scale-90 group"
                    >
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        width="24" 
                        height="24" 
                        viewBox="0 0 24 24" 
                        fill={post.isSaved ? "currentColor" : "none"} 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        className={`text-foreground transition-transform group-hover:scale-110`}
                      >
                        <path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/>
                      </svg>
                    </button>
                  </div>

                  {/* Likes Count */}
                  <div className="mb-3 md:mb-1 px-1">
                     <p className="font-black text-foreground text-sm tracking-wide">
                        {post.likes.toLocaleString()} likes
                     </p>
                  </div>

                  {/* Caption */}
                  <div className="space-y-2 md:space-y-1 px-1">
                    <div className="text-sm text-foreground/90 leading-relaxed line-clamp-3">
                      <span className="font-black text-foreground mr-2">{post.username}</span>
                      {post.caption}
                    </div>
                    <button 
                      onClick={() => setShowComments(true)}
                      className="text-foreground/60 text-xs font-bold hover:text-foreground transition-colors"
                    >
                      View all {post.comments} comments
                    </button>
                    <div className="text-[10px] text-foreground/40 font-bold uppercase tracking-widest pt-1">
                      {post.timestamp}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <ShareModal 
        isOpen={showShareModal} 
        onClose={() => setShowShareModal(false)} 
        postUrl={`https://vibe.app/p/${currentPost?.id}`} 
        post={currentPost}
      />
      
      {showComments && currentPost && (
        <CommentsModal 
          post={currentPost}
          onClose={() => setShowComments(false)}
          onAddComment={onAddComment || ((postId, comment) => {})}
          onDeleteComment={onDeleteComment || ((postId, commentId) => {})}
        />
      )}

      {/* Options Menu - Matching PostCard Style */}
      {showOptionsMenu && currentPost && (
        <div 
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowOptionsMenu(false)}
        >
          <div 
            className="w-full max-w-sm bg-background/95 backdrop-blur-2xl rounded-3xl border border-accent/20 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
             {/* Menu Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-accent/10 to-transparent border-b border-accent/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={currentPost.userAvatar} 
                  alt={currentPost.username} 
                  className="w-8 h-8 rounded-full object-cover border border-accent/30"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground leading-none">{currentPost.username}</span>
                  <span className="text-[10px] text-muted-foreground font-medium leading-none mt-1">Post Options</span>
                </div>
              </div>
              <button
                onClick={() => setShowOptionsMenu(false)}
                className="w-6 h-6 rounded-lg bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-colors"
              >
                <X className="text-accent" size={14} />
              </button>
            </div>

            <div className="flex flex-col py-2">
              <button 
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                onClick={handleCopyLink}
              >
                <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                   <LinkIcon size={16} className="text-accent" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">Copy Link</p>
                  <p className="text-xs text-muted-foreground">Share this post</p>
                </div>
              </button>

              <button 
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                onClick={() => {
                  handleSave(currentPost);
                  setShowOptionsMenu(false);
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                   <Bookmark size={16} className={currentPost.isSaved ? 'text-accent fill-accent' : 'text-accent'} />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">{currentPost.isSaved ? 'Unsave Post' : 'Save Post'}</p>
                  <p className="text-xs text-muted-foreground">{currentPost.isSaved ? 'Remove from saved' : 'Add to your collection'}</p>
                </div>
              </button>
              
              <div className="my-2 mx-4 border-t border-accent/10" />

              <button 
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                onClick={() => {
                  setShowOptionsMenu(false);
                  // alert('We\'ll show you fewer posts like this');
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                   <EyeOff size={16} className="text-muted-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">Not Interested</p>
                  <p className="text-xs text-muted-foreground">See fewer posts like this</p>
                </div>
              </button>
              
              <button 
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                onClick={() => {
                  setShowOptionsMenu(false);
                  // alert(`Unfollowed ${currentPost.username}`);
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                   <UserX size={16} className="text-muted-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">Unfollow {currentPost.username}</p>
                  <p className="text-xs text-muted-foreground">Stop seeing their posts</p>
                </div>
              </button>

              <div className="my-2 mx-4 border-t border-accent/10" />

              <button 
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors"
                onClick={() => {
                  setShowOptionsMenu(false);
                  // alert('Post reported. Thank you for helping keep Vibe safe!');
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center">
                   <Flag size={16} className="text-red-500" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-red-500">Report Post</p>
                  <p className="text-xs text-muted-foreground">Report inappropriate content</p>
                </div>
              </button>

              {onDelete && (
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
                      onDelete(currentPost.id);
                      setShowOptionsMenu(false);
                    }
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Trash2 className="text-red-500" size={16} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-red-500">Delete Post</p>
                    <p className="text-xs text-muted-foreground">Permanently remove this post</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
