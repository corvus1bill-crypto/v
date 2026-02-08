import { useState, useCallback, useEffect, useRef } from "react";
import { Plus, X, Camera, Check, Image as ImageIcon } from "lucide-react";
import { Story } from "@/app/types";
import { StoryViewer } from "@/app/components/StoryViewer";

// Mock stories data - Strictly synced with App.tsx to avoid conflicts
// Using clear, distinct users from the main feed
// user1: TravelDreamer
// user4: NaturePhotos
// user6: FitnessLife
// l-user1: TravelDreamer (Leaderboard version)
export const initialStories: Story[] = [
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

const isStoryExpired = (timestamp: string) => {
    if (timestamp.includes('ago')) {
         if (timestamp.match(/[dwmy]/)) {
             return true; 
         }
         return false;
    }
    return false; 
};

interface StoriesProps {
    stories?: Story[];
    onViewProfile?: (userId: string, currentStoryUserId?: string) => void;
    initialUserId?: string | null;
    onAddStory?: (story: Story) => void;
    onStoryView?: (storyId: string) => void;
}

export function Stories({ onViewProfile, initialUserId, stories: propStories, onAddStory, onStoryView }: StoriesProps) {
    const [localStories, setLocalStories] = useState<Story[]>(initialStories);
    const stories = propStories || localStories;
    
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [showCreateStory, setShowCreateStory] = useState(false);
    
    // Camera state
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [isDemoMode, setIsDemoMode] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (initialUserId) {
            setSelectedUserId(initialUserId);
        }
    }, [initialUserId]);

    // Cleanup stream when modal closes or component unmounts
    useEffect(() => {
        if (!showCreateStory && stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        if (!showCreateStory) {
            setIsDemoMode(false);
            setCameraError(null);
            setCapturedImage(null);
        }
    }, [showCreateStory, stream]);

    const handleCameraAccess = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user' }, 
                audio: false 
            });
            setStream(mediaStream);
            setCameraError(null);
            setIsDemoMode(false);
        } catch (err) {
            // Fallback to demo mode automatically if permission denied
            setCameraError("Starting demo camera...");
            setTimeout(() => {
                setIsDemoMode(true);
                setCameraError(null);
            }, 1000);
        }
    };

    // Attach stream to video element when stream is available
    useEffect(() => {
        if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    const handleCapture = () => {
        if (stream && videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Mirror effect if facing user, but for now just draw
                ctx.translate(canvas.width, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(videoRef.current, 0, 0);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                setCapturedImage(dataUrl);
                // Stop stream after capture
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        } else if (isDemoMode) {
            // Mock capture in demo mode
            setCapturedImage("https://images.unsplash.com/photo-1520209759809-a9bcb6cb3241?w=1080&h=1920&fit=crop");
            setIsDemoMode(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setCapturedImage(event.target.result as string);
                    // Stop stream if active
                    if (stream) {
                        stream.getTracks().forEach(track => track.stop());
                        setStream(null);
                    }
                    setIsDemoMode(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePostStory = () => {
        if (!capturedImage) return;
        
        const newStory: Story = {
            id: `story-${Date.now()}`,
            userId: 'currentUser',
            username: 'You',
            userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', // Consistent avatar
            imageUrl: capturedImage,
            timestamp: 'Just now',
            viewed: false,
        };
        
        if (onAddStory) {
            onAddStory(newStory);
        } else {
            // Fallback to local state if no prop provided
            setLocalStories(prev => [newStory, ...prev]);
        }
        
        // Close modal
        setShowCreateStory(false);
    };

    const uniqueUsers = Array.from(
        new Map(
            stories.map(story => [
                story.userId,
                {
                    userId: story.userId,
                    username: story.username,
                    userAvatar: story.userAvatar,
                    viewed: stories
                        .filter(s => s.userId === story.userId)
                        .every(s => s.viewed)
                }
            ])
        ).values()
    );

    const handleStoryView = (storyId: string) => {
        if (onStoryView) {
            onStoryView(storyId);
        } else {
             setLocalStories(localStories.map(s => 
                s.id === storyId ? { ...s, viewed: true } : s
            ));
        }
    };

    const handleNextUser = useCallback(() => {
        if (!selectedUserId) return;
        const activeUsers = uniqueUsers.filter(u => 
            stories.some(s => s.userId === u.userId && !isStoryExpired(s.timestamp))
        );
        const currentUserIndex = activeUsers.findIndex(u => u.userId === selectedUserId);
        if (currentUserIndex < activeUsers.length - 1) {
            setSelectedUserId(activeUsers[currentUserIndex + 1].userId);
        } else {
            setSelectedUserId(null);
        }
    }, [selectedUserId, uniqueUsers, stories]);

    const handlePreviousUser = useCallback(() => {
        if (!selectedUserId) return;
        const activeUsers = uniqueUsers.filter(u => 
            stories.some(s => s.userId === u.userId && !isStoryExpired(s.timestamp))
        );
        const currentUserIndex = activeUsers.findIndex(u => u.userId === selectedUserId);
        if (currentUserIndex > 0) {
            setSelectedUserId(activeUsers[currentUserIndex - 1].userId);
        }
    }, [selectedUserId, uniqueUsers, stories]);

    const selectedUserStories = selectedUserId 
        ? stories.filter(s => s.userId === selectedUserId && !isStoryExpired(s.timestamp))
        : [];

    const initialStoryIndex = selectedUserStories.findIndex(s => !s.viewed);
    const startIndex = initialStoryIndex >= 0 ? initialStoryIndex : 0;

    return (
        <div className="relative">
            <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-6 px-4 pt-2">
              {/* Add Your Story / Your Posted Story */}
              {(() => {
                const myStory = stories.find(s => s.userId === 'currentUser' && !isStoryExpired(s.timestamp));
                
                if (myStory) {
                  return (
                    <button
                      onClick={() => setSelectedUserId('currentUser')}
                      className="flex flex-col items-center gap-3 flex-shrink-0 group relative"
                    >
                      <div className="relative transform transition-all duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
                        <div className="absolute -inset-1 bg-gradient-to-tr from-[#ff7a2e] to-[#ff9a5a] rounded-[2rem] blur-md opacity-40 group-hover:opacity-80 group-hover:blur-lg transition-all duration-500" />
                        <div className="relative w-20 h-20 rounded-[1.8rem] p-[3px] bg-gradient-to-tr from-[#ff7a2e] via-[#ff9a5a] to-[#ff7a2e] shadow-xl">
                          <div className="w-full h-full rounded-[1.5rem] border-[3px] border-background overflow-hidden relative bg-background">
                            <img
                              src={myStory.userAvatar}
                              alt="Your Vibe"
                              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                            />
                          </div>
                           <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-background rounded-full flex items-center justify-center p-0.5 z-10 shadow-md">
                              <div className="w-full h-full bg-gradient-to-br from-[#ff7a2e] to-[#ff9a5a] rounded-full flex items-center justify-center">
                                <Check className="text-white w-3.5 h-3.5" strokeWidth={3} />
                              </div>
                           </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-foreground/90 group-hover:text-[#ff7a2e] transition-colors">
                        Your Vibe
                      </span>
                    </button>
                  );
                } else {
                  return (
                    <button 
                      onClick={() => setShowCreateStory(true)}
                      className="flex flex-col items-center gap-3 flex-shrink-0 group relative"
                    >
                      <div className="relative transform transition-all duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
                        <div className="absolute -inset-1 bg-gradient-to-tr from-[#ff7a2e] to-purple-500 rounded-[2rem] blur-md opacity-0 group-hover:opacity-40 transition-all duration-500" />
                        <div className="relative w-20 h-20 rounded-[1.8rem] p-[3px] bg-gradient-to-tr from-accent/20 to-accent/10 shadow-lg group-hover:shadow-xl transition-all border border-accent/20">
                          <div className="w-full h-full rounded-[1.5rem] bg-accent/5 backdrop-blur-md flex items-center justify-center relative overflow-hidden group-hover:bg-accent/10 transition-colors border border-accent/10">
                            <div className="absolute inset-0 bg-gradient-to-tr from-[#ff7a2e]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <Plus className="text-[#ff7a2e] relative z-10 transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110" size={28} strokeWidth={2.5} />
                          </div>
                           <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-background rounded-full flex items-center justify-center p-0.5 z-10 shadow-lg">
                              <div className="w-full h-full bg-gradient-to-br from-[#ff7a2e] to-[#ff9a5a] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="text-white w-3.5 h-3.5" strokeWidth={3} />
                              </div>
                           </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-foreground/90 group-hover:text-[#ff7a2e] transition-colors">
                        Add Vibe
                      </span>
                    </button>
                  );
                }
              })()}

              {/* User Stories */}
              {uniqueUsers
                .filter(s => s.userId !== 'currentUser')
                .filter(u => stories.some(s => s.userId === u.userId && !isStoryExpired(s.timestamp)))
                .map((story) => {
                return (
                  <button
                    key={story.userId}
                    onClick={() => {
                        console.log("Opening story for user:", story.userId);
                        setSelectedUserId(story.userId);
                    }}
                    className="flex flex-col items-center gap-3 flex-shrink-0 group relative"
                  >
                    <div className="relative transform transition-all duration-500 ease-out group-hover:scale-105 group-hover:-translate-y-1">
                      {!story.viewed && (
                         <div className="absolute -inset-1.5 bg-gradient-to-tr from-[#ff7a2e] via-orange-400 to-[#ff9a5a] rounded-[2.2rem] blur-md opacity-40 animate-pulse group-hover:opacity-70 transition-all" />
                      )}
                      
                      <div className={`relative w-20 h-20 rounded-[1.8rem] p-[3px] shadow-xl transition-all duration-300 ${
                        story.viewed 
                          ? 'bg-neutral-800 border border-neutral-700'
                          : 'bg-gradient-to-tr from-[#ff7a2e] via-[#ff9a5a] to-[#ff7a2e]'
                      }`}>
                        <div className={`w-full h-full rounded-[1.5rem] border-[3px] border-background overflow-hidden relative bg-background transition-all duration-300 ${
                           story.viewed ? 'opacity-70 grayscale' : ''
                        }`}>
                          <img
                            src={story.userAvatar}
                            alt={story.username}
                            className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <span className={`text-xs font-bold max-w-[80px] truncate transition-colors duration-300 ${
                      story.viewed 
                        ? 'text-muted-foreground font-medium' 
                        : 'text-foreground group-hover:text-[#ff7a2e]'
                    }`}>
                      {story.username}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedUserId && selectedUserStories.length > 0 && (
                <StoryViewer
                    stories={selectedUserStories}
                    initialIndex={startIndex}
                    onClose={() => setSelectedUserId(null)}
                    onViewProfile={(userId) => {
                        setSelectedUserId(null);
                        if (onViewProfile) onViewProfile(userId, selectedUserId);
                    }}
                    onNextUser={handleNextUser}
                    onPreviousUser={handlePreviousUser}
                    onStoryView={handleStoryView}
                />
            )}

            {showCreateStory && (
                <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in zoom-in duration-300">
                    <button 
                        onClick={() => setShowCreateStory(false)}
                        className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                    >
                        <X size={24} />
                    </button>
                    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-black">
                        {capturedImage ? (
                            <div className="relative w-full h-full">
                                <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent pb-safe">
                                    <div className="flex justify-between items-center max-w-sm mx-auto w-full">
                                        <button 
                                            onClick={() => {
                                                setCapturedImage(null);
                                                handleCameraAccess(); // Restart camera
                                            }}
                                            className="px-6 py-3 rounded-full bg-white/10 backdrop-blur-md text-white font-semibold hover:bg-white/20 transition-colors"
                                        >
                                            Retake
                                        </button>
                                        <button 
                                            onClick={handlePostStory}
                                            className="px-8 py-3 rounded-full bg-[#ff7a2e] text-white font-bold hover:bg-[#ff9a5a] transition-colors shadow-lg shadow-orange-500/20"
                                        >
                                            Your Story
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (stream || isDemoMode) ? (
                             <div className="relative w-full h-full">
                                {stream ? (
                                    <video 
                                        ref={videoRef} 
                                        autoPlay 
                                        playsInline 
                                        muted 
                                        className="w-full h-full object-cover transform scale-x-[-1]"
                                    />
                                ) : (
                                    <div className="w-full h-full relative">
                                        <img 
                                            src="https://images.unsplash.com/photo-1520209759809-a9bcb6cb3241?w=1080&h=1920&fit=crop" 
                                            alt="Camera Demo" 
                                            className="w-full h-full object-cover opacity-80"
                                        />
                                        <div className="absolute top-4 left-0 right-0 text-center">
                                            <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md">
                                                Demo Mode
                                            </span>
                                        </div>
                                    </div>
                                )}
                                <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-12 pb-safe">
                                    {/* Gallery Button */}
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/20 transition-all"
                                    >
                                        <ImageIcon className="text-white" size={24} />
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                    />

                                    {/* Shutter Button */}
                                    <button 
                                        className="w-20 h-20 rounded-full border-[6px] border-white bg-transparent hover:bg-white/20 active:scale-95 transition-all shadow-lg"
                                        onClick={handleCapture}
                                    />

                                    {/* Spacer to balance layout (or Flip Camera in future) */}
                                    <div className="w-12 h-12" />
                                </div>
                             </div>
                        ) : (
                            <>
                                <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-background to-secondary/20 blur-3xl" />
                                
                                <div className="relative z-10 flex flex-col items-center gap-6 p-8">
                                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent via-secondary to-accent flex items-center justify-center shadow-lg shadow-accent/20 animate-bounce">
                                        <Camera className="text-background" size={48} />
                                    </div>
                                    <div className="text-center space-y-2">
                                        <h2 className="text-2xl font-black text-white">Share Your Vibe</h2>
                                        <p className="text-white/60">Capture moments, share stories, inspire others.</p>
                                        {cameraError && (
                                            <p className="text-red-500 text-sm mt-2 font-medium bg-red-500/10 px-4 py-2 rounded-lg">{cameraError}</p>
                                        )}
                                    </div>
                                    <button 
                                        onClick={handleCameraAccess}
                                        className="px-8 py-3 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform"
                                    >
                                        Allow Camera Access
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}