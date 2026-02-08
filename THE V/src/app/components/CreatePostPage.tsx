import { useState } from "react";
import { X, Image, Video, Globe, Users, Sparkles } from "lucide-react";
import { Post, Story } from "@/app/types";

interface CreatePostPageProps {
  onClose: () => void;
  onAddPost: (post: Omit<Post, 'id' | 'userId' | 'username' | 'userAvatar' | 'timestamp' | 'likes' | 'comments' | 'shares' | 'isLiked' | 'isSaved'>) => void;
  onAddStory?: (story: Story) => void;
}

export function CreatePostPage({ onClose, onAddPost, onAddStory }: CreatePostPageProps) {
  const [caption, setCaption] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'followers'>('followers');
  const [postType, setPostType] = useState<'post' | 'vibe'>('post');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = () => {
    if (postType === 'vibe' && onAddStory) {
      if (!selectedImage) return;

      onAddStory({
        id: `story-${Date.now()}`,
        userId: 'currentUser', // Will be updated by App
        username: 'You', // Will be updated by App
        userAvatar: '', // Will be updated by App
        imageUrl: selectedImage,
        timestamp: 'Just now',
        viewed: false,
      });
    } else {
      // Create the post and add it to the feed
      onAddPost({
        caption: caption.trim(),
        imageUrl: selectedImage || undefined,
      });
    }
    onClose();
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-accent-foreground/10 px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
          >
            <X className="text-accent" size={20} />
          </button>
          <h1 className="text-lg font-bold text-accent">Create</h1>
          <button
            onClick={handlePost}
            disabled={(postType === 'vibe' && !selectedImage) || (postType === 'post' && !caption.trim() && !selectedImage)}
            className="px-4 py-2 bg-accent text-background font-medium rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors"
          >
            {postType === 'vibe' ? 'Share Vibe' : 'Post'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Post Type Selector */}
        <div className="p-4 border-b border-accent-foreground/10">
          <p className="text-sm font-medium text-muted-foreground mb-3">Post Type</p>
          <div className="flex gap-3">
            <button
              onClick={() => setPostType('post')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-colors ${
                postType === 'post'
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-accent-foreground/10 text-muted-foreground hover:bg-secondary'
              }`}
            >
              <Image size={20} />
              <span className="font-medium">Post</span>
            </button>
            <button
              onClick={() => setPostType('vibe')}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-colors ${
                postType === 'vibe'
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-accent-foreground/10 text-muted-foreground hover:bg-secondary'
              }`}
            >
              <Sparkles size={20} />
              <span className="font-medium">Vibe Today</span>
            </button>
          </div>
          {postType === 'vibe' && (
            <p className="text-xs text-muted-foreground mt-2">
              Vibe posts disappear after 24 hours
            </p>
          )}
        </div>

        {/* Media Upload */}
        <div className="p-4">
          <p className="text-sm font-medium text-muted-foreground mb-3">Media</p>
          {selectedImage ? (
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted mb-4">
              <img
                src={selectedImage}
                alt="Selected"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center hover:bg-black/80 transition-colors"
              >
                <X className="text-white" size={16} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-accent-foreground/20 rounded-2xl hover:border-accent hover:bg-accent/5 transition-colors cursor-pointer">
              <Image className="text-muted-foreground mb-3" size={48} />
              <p className="text-sm font-medium text-accent mb-1">Upload Photo or Video</p>
              <p className="text-xs text-muted-foreground">or drag and drop</p>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Caption */}
        <div className="px-4 pb-4">
          <p className="text-sm font-medium text-muted-foreground mb-3">Caption</p>
          <textarea
            placeholder={postType === 'vibe' ? "Add a caption to your vibe..." : "Write a caption..."}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 bg-secondary rounded-2xl outline-none text-sm text-accent-foreground placeholder:text-muted-foreground resize-none focus:ring-2 focus:ring-accent/30"
          />
        </div>

        {/* Visibility */}
        <div className="px-4 pb-4">
          <p className="text-sm font-medium text-muted-foreground mb-3">Visibility</p>
          <div className="space-y-2">
            <button
              onClick={() => setVisibility('followers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-colors ${
                visibility === 'followers'
                  ? 'border-accent bg-accent/10'
                  : 'border-accent-foreground/10 hover:bg-secondary'
              }`}
            >
              <Users className={visibility === 'followers' ? 'text-accent' : 'text-muted-foreground'} size={20} />
              <div className="flex-1 text-left">
                <p className={`text-sm font-medium ${visibility === 'followers' ? 'text-accent' : 'text-accent-foreground'}`}>
                  Followers Only
                </p>
                <p className="text-xs text-muted-foreground">Only people who follow you can see this</p>
              </div>
            </button>
            <button
              onClick={() => setVisibility('public')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-colors ${
                visibility === 'public'
                  ? 'border-accent bg-accent/10'
                  : 'border-accent-foreground/10 hover:bg-secondary'
              }`}
            >
              <Globe className={visibility === 'public' ? 'text-accent' : 'text-muted-foreground'} size={20} />
              <div className="flex-1 text-left">
                <p className={`text-sm font-medium ${visibility === 'public' ? 'text-accent' : 'text-accent-foreground'}`}>
                  Public
                </p>
                <p className="text-xs text-muted-foreground">Everyone on Vibe can see this</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}