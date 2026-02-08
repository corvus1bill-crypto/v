import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Send, Heart } from "lucide-react";
import { Story } from "@/app/types";

interface StoryViewerProps {
  stories: Story[];
  initialIndex: number;
  onClose: () => void;
  onViewProfile?: (userId: string) => void;
  onNextUser?: () => void;
  onPreviousUser?: () => void;
  onStoryView?: (storyId: string) => void;
}

export function StoryViewer({ stories, initialIndex, onClose, onViewProfile, onNextUser, onPreviousUser, onStoryView }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [showReplySuccess, setShowReplySuccess] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isUserSwitch, setIsUserSwitch] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const currentStory = stories[currentIndex];
  // Track the current user ID to determine if we've switched users
  const currentUserId = stories[0]?.userId;
  const prevUserIdRef = useRef<string | undefined>(currentUserId);

  // Mark story as viewed when it appears
  useEffect(() => {
    if (currentStory && onStoryView && !currentStory.viewed) {
      onStoryView(currentStory.id);
    }
  }, [currentStory, onStoryView]);

  // Handle user switch detection for animation
  useEffect(() => {
    if (prevUserIdRef.current !== currentUserId) {
      setIsUserSwitch(true);
      const timer = setTimeout(() => setIsUserSwitch(false), 1000);
      prevUserIdRef.current = currentUserId;
      return () => clearTimeout(timer);
    } else {
      setIsUserSwitch(false);
    }
  }, [currentUserId]);

  // Safety check
  if (!currentStory) {
    if (currentIndex > 0 && stories.length > 0) {
      setCurrentIndex(0);
    } else {
      onClose();
    }
    return null;
  }

  const handleNext = useCallback(() => {
    if (currentIndex < stories.length - 1) {
      setDirection('next');
      setCurrentIndex(currentIndex + 1);
    } else if (onNextUser) {
      setDirection('next');
      onNextUser();
    } else {
      onClose();
    }
  }, [currentIndex, stories.length, onClose, onNextUser]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      setDirection('prev');
      setCurrentIndex(currentIndex - 1);
    } else if (onPreviousUser) {
        setDirection('prev');
        onPreviousUser();
    }
  }, [currentIndex, onPreviousUser]);

  // Reset state when story changes
  useEffect(() => {
    setProgress(0);
    setIsLiked(false);
    setReplyText("");
  }, [currentIndex, currentUserId]);

  // Timer logic
  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPaused, currentIndex]); // removed dependencies that cause resets, but currentIndex is needed to restart timer on new story

  useEffect(() => {
    if (progress >= 100 && !isPaused) {
      const timeout = setTimeout(() => {
        handleNext();
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [progress, handleNext, isPaused]);

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    setShowReplySuccess(true);
    setTimeout(() => {
      setShowReplySuccess(false);
      setReplyText("");
    }, 2000);
  };

  const handleLike = () => {
    if (!isLiked) {
      setIsLiked(true);
      setShowLikeAnimation(true);
      setTimeout(() => {
        setShowLikeAnimation(false);
      }, 1000);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setIsPaused(false);
    
    if (touchStart !== null) {
      const touchEndX = e.changedTouches[0].clientX;
      setTouchEnd(touchEndX);
      
      const swipeDistance = touchStart - touchEndX;
      
      if (Math.abs(swipeDistance) > 50) {
         if (swipeDistance > 50) {
            handleNext();
         } else {
            handlePrevious();
         }
      }
      
      setTouchStart(null);
      setTouchEnd(null);
    }
  };
  
  const handleMouseDown = () => setIsPaused(true);
  const handleMouseUp = () => setIsPaused(false);
  const handleMouseLeave = () => setIsPaused(false);

  return (
    <div 
      className="fixed inset-0 z-[150] bg-black select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      {/* Story Image */}
      <div className="absolute inset-0 overflow-hidden">
        <img
            key={currentStory.id}
            src={currentStory.imageUrl}
            alt="Story"
            className={`w-full h-full object-contain animate-in fade-in ${
                isUserSwitch 
                    ? `duration-1000 ${direction === 'next' ? 'slide-in-from-right-full' : 'slide-in-from-left-full'}` 
                    : 'duration-200'
            }`}
            draggable={false}
        />
        {stories[currentIndex + 1] && (
            <img
            src={stories[currentIndex + 1].imageUrl}
            alt="preload"
            className="hidden"
            style={{ display: "none" }}
            />
        )}
      </div>

      {/* Progress Bars */}
      <div className={`absolute top-0 left-0 right-0 flex gap-1 p-2 z-10 transition-opacity duration-300 ${isPaused ? 'opacity-0' : 'opacity-100'}`}>
        {stories.map((_, index) => (
          <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{
                width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
              }}
            />
          </div>
        ))}
      </div>

      {/* Story Header */}
      <div className={`absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-20 pointer-events-none transition-opacity duration-300 ${isPaused ? 'opacity-0' : 'opacity-100'}`}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onViewProfile && currentStory?.userId) {
              // Trim to ensure clean ID lookup
              onViewProfile(currentStory.userId.trim());
            }
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity relative z-30 pointer-events-auto cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-accent">
            <img
              src={currentStory.userAvatar}
              alt={currentStory.username}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm text-white">{currentStory.username}</p>
            <p className="text-xs text-white/80">{currentStory.timestamp}</p>
          </div>
        </button>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-colors relative z-30 pointer-events-auto cursor-pointer"
        >
          <X className="text-white" size={20} />
        </button>
      </div>

      {/* Navigation Areas - Always rendered, opacity controlled */}
      <div className={`absolute inset-0 z-10 flex pointer-events-none ${isPaused ? 'opacity-0' : 'opacity-100'}`}>
          <button
            onClick={handlePrevious}
            className="w-1/3 h-full flex items-center justify-start p-4 cursor-default pointer-events-auto outline-none"
            disabled={currentIndex === 0 && !onPreviousUser}
          >
            {(currentIndex > 0 || onPreviousUser) && (
              <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <ChevronLeft className="text-white" size={24} />
              </div>
            )}
          </button>
          
          {/* Spacer for middle click (pause/hold area) */}
          <div className="flex-1"></div>

          <button
            onClick={handleNext}
            className="w-1/3 h-full flex items-center justify-end p-4 cursor-default pointer-events-auto outline-none"
          >
            {(currentIndex < stories.length - 1 || onNextUser) && (
              <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <ChevronRight className="text-white" size={24} />
              </div>
            )}
          </button>
      </div>

      {/* Reply Section */}
      <div className={`absolute bottom-4 left-4 right-4 z-10 transition-opacity duration-300 ${isPaused ? 'opacity-0' : 'opacity-100'}`}>
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-lg rounded-full px-4 py-2 border border-white/10">
          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-white/30">
            <img
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"
              alt="Your avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
            placeholder={`Reply to ${currentStory.username}...`}
            className="flex-1 bg-transparent text-white placeholder:text-white/60 text-sm focus:outline-none"
          />
          {replyText.trim() && (
            <button
              onClick={handleSendReply}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-accent via-secondary to-accent flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Send className="text-background" size={16} />
            </button>
          )}
          {!replyText.trim() && (
            <button
              onClick={handleLike}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                isLiked
                  ? 'bg-gradient-to-br from-red-500 to-pink-500 scale-110'
                  : 'bg-white/10 hover:bg-white/20 hover:scale-105'
              }`}
            >
              <Heart
                className={`transition-all ${isLiked ? 'text-white scale-110' : 'text-white'}`}
                size={18}
                fill={isLiked ? 'currentColor' : 'none'}
              />
            </button>
          )}
        </div>
      </div>

      {/* Reply Success Animation */}
      {showReplySuccess && (
        <div className="absolute bottom-20 left-0 right-0 flex items-center justify-center px-4 z-20 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-black/80 backdrop-blur-lg rounded-full px-6 py-3 border border-accent/30">
            <p className="text-sm font-bold text-accent flex items-center gap-2">
              <Send size={16} />
              Reply sent to {currentStory.username}!
            </p>
          </div>
        </div>
      )}

      {/* Like Animation */}
      {showLikeAnimation && (
        <div className="absolute bottom-20 left-0 right-0 flex items-center justify-center px-4 z-20 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-black/80 backdrop-blur-lg rounded-full px-6 py-3 border border-accent/30">
            <p className="text-sm font-bold text-accent flex items-center gap-2">
              <Heart size={16} />
              Liked {currentStory.username}'s story!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}