import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Send, Flame, Zap, Flag, Link2, X, EyeOff, UserX, AlertCircle, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Post } from "@/app/types";
import { useState, useRef, useEffect } from "react";
import { FullScreenImageViewer } from "@/app/components/FullScreenImageViewer";
import { ShareSheet } from "@/app/components/ShareSheet";

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onSave: (postId: string) => void;
  onComment: (postId: string) => void;
  onNavigateToMessages: () => void;
  onNavigateToProfile: (userId: string) => void;
  onDelete?: (postId: string) => void;
}

export function PostCard({ post, onLike, onSave, onComment, onNavigateToMessages, onNavigateToProfile, onDelete }: PostCardProps) {
  const isHot = post.likes > 5000;
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [showFullScreen, setShowFullScreen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Get images array (support both single image and multiple images)
  const images = post.imageUrls || (post.imageUrl ? [post.imageUrl] : []);
  const hasMultipleImages = images.length > 1;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowOptionsMenu(false);
      }
    };

    if (showOptionsMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showOptionsMenu]);

  const handleCopyLink = () => {
    const postUrl = `https://vibe.app/post/${post.id}`;
    
    // Use fallback directly to avoid NotAllowedError from Permissions Policy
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

  const handleReport = () => {
    // Handle report action
    alert('Post reported. Thank you for helping keep Vibe safe!');
    setShowOptionsMenu(false);
  };

  const handleNotInterested = () => {
    // Handle not interested action
    alert('We\'ll show you fewer posts like this');
    setShowOptionsMenu(false);
  };

  const handleUnfollow = () => {
    // Handle unfollow action
    alert(`Unfollowed ${post.username}`);
    setShowOptionsMenu(false);
  };
  
  return (
    <div className="relative group">
      {/* Glow Effect for Hot Posts */}
      {isHot && (
        <div className="absolute -inset-1 bg-gradient-to-r from-accent via-secondary to-accent rounded-[2rem] opacity-30 blur-xl group-hover:opacity-50 transition-opacity" />
      )}
      
      <div className="relative bg-background/60 backdrop-blur-2xl rounded-[2rem] border border-accent/20 overflow-hidden shadow-2xl shadow-accent/10 hover:shadow-accent/20 transition-all duration-300 hover:-translate-y-1">
        {/* Post Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-accent/10 bg-gradient-to-r from-accent/5 to-transparent">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => onNavigateToProfile(post.userId)}
              className="relative group/avatar cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-accent/50 shadow-lg group-hover/avatar:scale-105 transition-transform">
                <img
                  src={post.userAvatar}
                  alt={post.username}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-accent to-secondary rounded-lg flex items-center justify-center shadow-lg">
                <Zap className="text-background" size={10} />
              </div>
            </button>
            <div className="flex flex-col items-start">
              <button 
                onClick={() => onNavigateToProfile(post.userId)}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <p className="font-bold text-sm text-foreground">{post.username}</p>
                {isHot && (
                  <div className="px-2 py-0.5 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center gap-1">
                    <Flame size={10} className="text-white" />
                    <span className="text-xs font-bold text-white">HOT</span>
                  </div>
                )}
              </button>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <span>{post.timestamp}</span>
                <span>•</span>
                <span className="text-accent">{post.likes > 1000 ? `${(post.likes / 1000).toFixed(1)}K` : post.likes} vibes</span>
              </p>
            </div>
          </div>
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="w-9 h-9 rounded-xl bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-colors group"
            >
              <MoreHorizontal className="text-accent group-hover:scale-110 transition-transform" size={18} />
            </button>

            {/* Options Menu Dropdown */}
            {showOptionsMenu && (
              <div className="absolute right-0 top-12 w-64 bg-background/95 backdrop-blur-2xl rounded-2xl border border-accent/20 shadow-2xl shadow-accent/20 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                {/* Menu Header */}
                <div className="px-4 py-3 bg-gradient-to-r from-accent/10 to-transparent border-b border-accent/10">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-foreground">Post Options</p>
                    <button
                      onClick={() => setShowOptionsMenu(false)}
                      className="w-6 h-6 rounded-lg bg-accent/10 hover:bg-accent/20 flex items-center justify-center transition-colors"
                    >
                      <X className="text-accent" size={14} />
                    </button>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={handleCopyLink}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                      <Link2 className="text-accent" size={16} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">Copy Link</p>
                      <p className="text-xs text-muted-foreground">Share this post</p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      onSave(post.id);
                      setShowOptionsMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                      <Bookmark className={`${post.isSaved ? 'text-accent fill-accent' : 'text-accent'}`} size={16} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">
                        {post.isSaved ? 'Unsave Post' : 'Save Post'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {post.isSaved ? 'Remove from saved' : 'Add to your collection'}
                      </p>
                    </div>
                  </button>

                  <div className="my-2 mx-4 border-t border-accent/10" />

                  <button
                    onClick={handleNotInterested}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                      <EyeOff className="text-muted-foreground" size={16} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">Not Interested</p>
                      <p className="text-xs text-muted-foreground">See fewer posts like this</p>
                    </div>
                  </button>

                  <button
                    onClick={handleUnfollow}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                      <UserX className="text-muted-foreground" size={16} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">Unfollow {post.username}</p>
                      <p className="text-xs text-muted-foreground">Stop seeing their posts</p>
                    </div>
                  </button>

                  <div className="my-2 mx-4 border-t border-accent/10" />

                  <button
                    onClick={handleReport}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center">
                      <Flag className="text-red-500" size={16} />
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
                          onDelete(post.id);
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
            )}
          </div>
        </div>

        {/* Post Image with Overlay Gradient */}
        {images.length > 0 && (
          <div className="relative w-full aspect-[4/5] bg-gradient-to-br from-muted to-secondary/50 group/image">
            <img
              src={images[currentImageIndex]}
              alt="Post"
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => setShowFullScreen(true)}
            />
            {/* Gradient Overlay on Bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />
            
            {/* Navigation Arrows for Multiple Images */}
            {hasMultipleImages && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/40 backdrop-blur-xl border border-white/20 flex items-center justify-center opacity-0 group-hover/image:opacity-100 transition-all hover:bg-black/60 hover:scale-110"
                >
                  <ChevronLeft className="text-white" size={20} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex((prev) => (prev + 1) % images.length);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-black/40 backdrop-blur-xl border border-white/20 flex items-center justify-center opacity-0 group-hover/image:opacity-100 transition-all hover:bg-black/60 hover:scale-110"
                >
                  <ChevronRight className="text-white" size={20} />
                </button>
              </>
            )}

            {/* Image Counter Badge */}
            {hasMultipleImages && (
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/40 backdrop-blur-xl rounded-xl border border-white/20">
                <p className="text-xs font-bold text-white">
                  {currentImageIndex + 1} / {images.length}
                </p>
              </div>
            )}
            
            {/* Floating Like Count */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onLike(post.id);
              }}
              className="absolute top-4 right-4 px-3 py-2 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center gap-2 hover:bg-black/60 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Heart className={`${post.isLiked ? 'text-red-500 fill-red-500' : 'text-accent'} transition-transform`} size={16} />
              <span className="text-sm font-bold text-accent">
                {post.likes > 1000 ? `${(post.likes / 1000).toFixed(1)}K` : post.likes}
              </span>
            </button>

            {/* Dots Indicator */}
            {hasMultipleImages && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex(index);
                    }}
                    className={`transition-all rounded-full ${
                      index === currentImageIndex
                        ? "w-6 h-1.5 bg-accent shadow-lg shadow-accent/50"
                        : "w-1.5 h-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Post Actions - Floating Design */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              {/* Like Button */}
              <button
                onClick={() => onLike(post.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all ${
                  post.isLiked
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 shadow-lg shadow-red-500/30'
                    : 'bg-gradient-to-r from-accent/20 to-accent/10 hover:from-accent/30 hover:to-accent/20'
                }`}
              >
                <Heart
                  className={`${post.isLiked ? 'text-white fill-white' : 'text-accent'} transition-transform active:scale-125`}
                  size={20}
                />
                <span className={`text-sm font-bold ${post.isLiked ? 'text-white' : 'text-accent'}`}>
                  Vibe
                </span>
              </button>

              {/* Comment Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onComment(post.id);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-accent/20 to-accent/10 hover:from-accent/30 hover:to-accent/20 transition-all"
              >
                <MessageCircle className="text-accent" size={20} />
                <span className="text-sm font-bold text-accent">{post.comments}</span>
              </button>

              {/* Share Button */}
              <button
                onClick={() => setShowShareSheet(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-accent/20 to-accent/10 hover:from-accent/30 hover:to-accent/20 transition-all group"
              >
                <Send className="text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" size={20} />
              </button>
            </div>

            {/* Save Button */}
            <button
              onClick={() => onSave(post.id)}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                post.isSaved
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30'
                  : 'bg-gradient-to-r from-accent/20 to-accent/10 hover:from-accent/30 hover:to-accent/20'
              }`}
            >
              <Bookmark
                className={`${post.isSaved ? 'fill-background text-background' : 'text-accent'}`}
                size={20}
              />
            </button>
          </div>

          {/* Caption with Gradient Background */}
          <div 
            onClick={() => onComment(post.id)}
            className="bg-gradient-to-r from-accent/5 to-transparent rounded-2xl px-4 py-3 border border-accent/10 cursor-pointer hover:from-accent/15 hover:to-accent/5 transition-all"
          >
            <div className="mb-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToProfile(post.userId);
                }}
                className="font-bold text-sm mr-2 text-accent hover:underline focus:outline-none"
              >
                {post.username}
              </button>
              <span className="text-sm text-foreground leading-relaxed">{post.caption}</span>
            </div>

            {/* Engagement Stats */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-accent/10">
              <span className="flex items-center gap-1">
                <Heart size={12} />
                {post.likes.toLocaleString()} vibes
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle size={12} />
                {post.comments} replies
              </span>
              <span className="flex items-center gap-1">
                <Share2 size={12} />
                {post.shares} shares
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Image Viewer */}
      {showFullScreen && (
        <FullScreenImageViewer
          images={images}
          initialIndex={currentImageIndex}
          onClose={() => setShowFullScreen(false)}
        />
      )}

      <ShareSheet 
        isOpen={showShareSheet} 
        onClose={() => setShowShareSheet(false)} 
        postUrl={`https://vibe.app/post/${post.id}`}
        post={post}
      />
    </div>
  );
}