import { useState, useRef, useEffect } from "react";
import { X, Heart, Send, Sparkles, Trash2, GripHorizontal, Mic, Image as ImageIcon, Smile, StopCircle, Play, Pause, Maximize2, Copy, Flag } from "lucide-react";
import { Post, Comment } from "@/app/types";
import { motion, AnimatePresence, PanInfo } from "motion/react";

interface CommentsModalProps {
  post: Post;
  onClose: () => void;
  onAddComment: (postId: string, comment: Comment) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
}

// Helper component for playing voice messages
const VoicePlayer = ({ text, autoPlay = false }: { text: string, autoPlay?: boolean }) => {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Parse text format: "🎤 Voice Message (0:05)|blob:..."
  const parts = text.split('|');
  const displayLabel = parts[0]; // e.g., "🎤 Voice Message (0:05)"
  const audioUrl = parts[1]; // e.g., "blob:http://..."

  const durationMatch = displayLabel.match(/\((\d+):(\d+)\)/);
  const totalSeconds = durationMatch ? parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2]) : 15;
  
  useEffect(() => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setProgress(0);
      };

      audio.ontimeupdate = () => {
        if (audio.duration && !isNaN(audio.duration)) {
          setProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      return () => {
        audio.pause();
        audioRef.current = null;
      };
    }
  }, [audioUrl]);

  useEffect(() => {
    // Handle playback toggling
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.play().catch(e => {
          console.error("Audio play failed:", e);
          setIsPlaying(false);
        });
      } else {
        // Fallback simulation for mock comments without real audio
        const utterance = new SpeechSynthesisUtterance("This is a voice message.");
        utterance.volume = 0.5;
        utterance.rate = 1;
        window.speechSynthesis.speak(utterance);
        
        // Simulate progress for fallback
        let simProgress = 0;
        const interval = setInterval(() => {
          simProgress += (100 / totalSeconds / 10);
          if (simProgress >= 100) {
            setIsPlaying(false);
            setProgress(0);
            clearInterval(interval);
          } else {
            setProgress(simProgress);
          }
        }, 100);
        
        // Attach cleanup for this effect's interval
        return () => {
             clearInterval(interval);
             window.speechSynthesis.cancel();
        };
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      } else {
        window.speechSynthesis.cancel();
      }
    }
  }, [isPlaying, totalSeconds]);

  return (
    <div className="flex items-center gap-3 bg-accent/10 rounded-full px-3 py-1.5 w-fit min-w-[200px]">
      <button 
        onClick={() => setIsPlaying(!isPlaying)}
        className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center hover:scale-105 transition-transform flex-shrink-0"
      >
        {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
      </button>
      <div className="flex-1 flex flex-col justify-center gap-1">
        <div className="h-1 bg-accent/20 rounded-full overflow-hidden w-full">
          <div 
            className="h-full bg-accent transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
          <span>{isPlaying && audioRef.current ? `${Math.floor(audioRef.current.currentTime)}s` : (isPlaying ? `${Math.floor((progress/100) * totalSeconds)}s` : '0:00')}</span>
          <span>{Math.floor(totalSeconds / 60)}:{String(totalSeconds % 60).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  );
};

// Mock data moved outside component to be reusable
const MOCK_COMMENTS: Comment[] = [
  {
    id: 'c1',
    userId: 'user2',
    username: 'UrbanPhotog',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    text: 'Absolutely stunning! 🔥',
    timestamp: '2h',
    likes: 12
  },
  {
    id: 'c2',
    userId: 'user3',
    username: 'FoodieDreams',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    text: 'The colors in this are amazing',
    timestamp: '1h',
    likes: 8
  },
  {
    id: 'c3',
    userId: 'user5',
    username: 'TravelAddict',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    text: 'Where is this location?',
    timestamp: '30m',
    likes: 5
  }
];

export function CommentsModal({ post, onClose, onAddComment, onDeleteComment }: CommentsModalProps) {
  // Initialize local state with props or mock data
  const [localComments, setLocalComments] = useState<Comment[]>(() => {
    return post.commentsList || MOCK_COMMENTS;
  });

  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [activeMenuCommentId, setActiveMenuCommentId] = useState<string | null>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  
  // Refs for recording logic
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const isSimulatedRef = useRef<boolean>(false);

  // Update local comments if post prop changes (e.g. from parent update)
  useEffect(() => {
    if (post.commentsList) {
      setLocalComments(post.commentsList);
    }
  }, [post.commentsList]);

  const handleSend = (overrideText?: string) => {
    const textToSend = overrideText || newComment;
    if (!textToSend.trim()) return;
    
    setIsSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
      const comment: Comment = {
        id: `c-${Date.now()}`,
        userId: 'currentUser',
        username: 'You',
        userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', // Mock current user avatar
        text: textToSend,
        timestamp: 'Just now',
        likes: 0
      };
      
      // Update local state immediately for instant feedback
      setLocalComments(prev => [...prev, comment]);
      
      // Notify parent
      onAddComment(post.id, comment);
      
      setNewComment("");
      setIsSubmitting(false);
      
      // Scroll to bottom
      setTimeout(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 500);
  };

  const startRecording = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        isSimulatedRef.current = false;
        
        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const audioUrl = URL.createObjectURL(audioBlob);
            
            // Calculate duration based on elapsed time
            const durationSecs = Math.round((Date.now() - startTimeRef.current) / 1000);
            const minutes = Math.floor(durationSecs / 60);
            const seconds = durationSecs % 60;
            
            // Append the hidden URL after the pipe separator
            setNewComment(`🎤 Voice Message (${minutes}:${seconds.toString().padStart(2, '0')})|${audioUrl}`);
            
            // Stop all tracks
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);
        setRecordingTime(0);
        startTimeRef.current = Date.now();
        
        recordingIntervalRef.current = setInterval(() => {
            setRecordingTime(prev => prev + 1);
        }, 1000);
        
      } catch (err) {
        // Fallback to simulation mode if mic access fails
        isSimulatedRef.current = true;
        setIsRecording(true);
        setRecordingTime(0);
        
        recordingIntervalRef.current = setInterval(() => {
            setRecordingTime(prev => prev + 1);
        }, 1000);
      }
  };

  const stopRecording = () => {
      if (isRecording) {
        if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
        setIsRecording(false);

        if (!isSimulatedRef.current && mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        } else if (isSimulatedRef.current) {
             const minutes = Math.floor(recordingTime / 60);
             const seconds = recordingTime % 60;
             // Don't append URL for simulated messages
             setNewComment(`🎤 Voice Message (${minutes}:${seconds.toString().padStart(2, '0')})`);
        }
      }
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 150 || info.velocity.y > 500) {
      onClose();
    }
  };

  useEffect(() => {
      return () => {
          if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
          window.speechSynthesis.cancel();
      };
  }, []);

  // Fallback copy helper
  const fallbackCopy = (text: string) => {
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
         // Optional: toast success
      } else {
         console.error('Fallback copy returned false');
      }
    } catch (err) {
      console.error('Fallback copy failed', err);
    }
    document.body.removeChild(textArea);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Sheet */}
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={handleDragEnd}
          className="relative w-full max-w-lg bg-background/80 backdrop-blur-3xl rounded-t-[2rem] sm:rounded-[2rem] border-t sm:border border-accent/20 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:h-[800px]"
          style={{ height: '90vh' }}
        >
          {/* Drag Handle / Header */}
          <div className="flex-shrink-0 relative pt-3 pb-4 px-6 border-b border-accent/10 bg-background/50 backdrop-blur-xl">
            {/* Swipe Indicator */}
            <div className="absolute top-3 left-0 right-0 flex justify-center pointer-events-none">
              <div className="w-12 h-1.5 bg-foreground/20 rounded-full" />
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <Sparkles className="text-accent" size={18} />
                <h3 className="font-bold text-lg text-foreground">
                  {localComments.length} Replies
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center transition-colors"
              >
                <X size={16} className="text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
            {localComments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                  <Sparkles className="text-accent" size={32} />
                </div>
                <p className="font-bold text-lg">No comments yet</p>
                <p className="text-sm">Be the first to spark the conversation!</p>
              </div>
            ) : (
              localComments.map((comment) => (
                <div key={comment.id} className="flex gap-3 group">
                  <img 
                    src={comment.userAvatar} 
                    alt={comment.username} 
                    className="w-9 h-9 rounded-full object-cover border border-white/10 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-bold text-sm text-foreground">{comment.username}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">{comment.timestamp}</span>
                    </div>
                    {comment.text.startsWith('🎤 Voice Message') ? (
                      <VoicePlayer text={comment.text} />
                    ) : comment.text.startsWith('📷 [Photo]|') ? (
                       <div 
                         className="mt-2 group/image relative inline-block cursor-pointer overflow-hidden rounded-xl"
                         onClick={() => setFullScreenImage(comment.text.split('|')[1])}
                       >
                         <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center">
                            <Maximize2 size={20} className="text-white drop-shadow-md" />
                         </div>
                         <img 
                           src={comment.text.split('|')[1]} 
                           alt="Uploaded photo" 
                           className="w-32 h-32 object-cover rounded-xl border border-white/10" 
                         />
                       </div>
                    ) : (
                      <p className="text-sm text-foreground/90 leading-relaxed break-words">{comment.text}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2">
                      <button className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">Reply</button>
                      
                      {/* Menu Button */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuCommentId(activeMenuCommentId === comment.id ? null : comment.id);
                        }}
                        className={`p-1.5 -mr-2 transition-colors rounded-full ${activeMenuCommentId === comment.id ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-accent/5 hover:text-foreground'}`}
                        title="More options"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                          <circle cx="12" cy="12" r="2.5"/>
                          <circle cx="19" cy="12" r="2.5"/>
                          <circle cx="5" cy="12" r="2.5"/>
                        </svg>
                      </button>
                      {comment.likes > 0 && (
                        <span className="text-xs text-muted-foreground">{comment.likes} likes</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-muted-foreground hover:text-red-500 transition-colors">
                      <Heart size={14} />
                    </button>
                    {onDeleteComment && (comment.userId === 'currentUser' || comment.userId === 'user123') && (
                      <button 
                        onClick={() => onDeleteComment(post.id, comment.id)}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={commentsEndRef} />
          </div>

          {/* Input Area */}
          <div className="flex-shrink-0 p-4 bg-background/60 backdrop-blur-xl border-t border-accent/10">
            <div className="flex items-center gap-3">
              <img 
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" 
                alt="You" 
                className="w-8 h-8 rounded-full object-cover border border-accent/20"
              />
              <div className="flex-1 relative">
                {isRecording ? (
                    <div className="w-full h-[46px] flex items-center justify-between bg-red-500/10 border border-red-500/30 rounded-full px-4 animate-pulse">
                        <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                            <span className="text-sm font-bold text-red-500">Recording {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}</span>
                        </div>
                        <button 
                            onClick={stopRecording}
                            className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                        >
                            <StopCircle size={16} fill="currentColor" />
                        </button>
                    </div>
                ) : (
                    <div className="relative w-full flex items-center bg-secondary/50 border border-transparent focus-within:border-accent/30 rounded-full transition-all min-h-[46px]">
                    {newComment.startsWith('🎤 Voice Message') ? (
                       <div className="flex-1 flex items-center gap-2 pl-4 py-1">
                          <VoicePlayer text={newComment} />
                          <button 
                            onClick={() => setNewComment('')}
                            className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors ml-auto"
                          >
                            <Trash2 size={16} />
                          </button>
                       </div>
                    ) : newComment.startsWith('📷 [Photo]|') ? (
                       <div className="flex-1 flex items-center gap-2 pl-4 py-1">
                          <div 
                            className="relative h-8 w-8 rounded-md overflow-hidden border border-accent/20 group cursor-pointer"
                            onClick={() => setFullScreenImage(newComment.split('|')[1])}
                          >
                              <img src={newComment.split('|')[1]} alt="Preview" className="h-full w-full object-cover" />
                          </div>
                          <span className="text-xs text-muted-foreground font-medium">Photo attached</span>
                          <button 
                            onClick={() => setNewComment('')}
                            className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors ml-auto"
                          >
                            <Trash2 size={16} />
                          </button>
                       </div>
                    ) : (
                      <input
                          type="text"
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                          placeholder={`Add a reply to ${post.username}...`}
                          className="flex-1 bg-transparent py-2.5 pl-4 pr-2 text-sm outline-none placeholder:text-muted-foreground"
                      />
                    )}
                    
                    {/* Media Actions or Send Button */}
                    <div className="flex items-center gap-1 pr-2">
                        {newComment.trim() ? (
                            <button 
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSend();
                              }}
                              disabled={isSubmitting}
                              className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center disabled:opacity-50 transition-all active:scale-90 shadow-lg shadow-accent/20 cursor-pointer"
                            >
                              <Send size={14} className="ml-0.5" />
                            </button>
                        ) : (
                        <>
                            <button 
                            onClick={startRecording}
                            className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                            title="Record Voice"
                            >
                            <Mic size={18} />
                            </button>
                            <button 
                            onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = 'image/*';
                                input.onchange = (e) => {
                                    const file = (e.target as HTMLInputElement).files?.[0];
                                    if (file) {
                                        const imageUrl = URL.createObjectURL(file);
                                        setNewComment(`📷 [Photo]|${imageUrl}`);
                                    }
                                };
                                input.click();
                            }}
                            className="p-1.5 text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-full transition-colors"
                            title="Upload Photo"
                            >
                            <ImageIcon size={18} />
                            </button>
                            <button 
                            onClick={() => setNewComment("✨ [GIF]")}
                            className="p-1.5 text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-full transition-colors"
                            title="Choose GIF"
                            >
                            <div className="px-1.5 py-0.5 border border-current rounded text-[10px] font-bold">GIF</div>
                            </button>
                        </>
                        )}
                    </div>
                    </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Comment Options Modal */}
        {activeMenuCommentId && (() => {
          const activeComment = localComments.find(c => c.id === activeMenuCommentId);
          if (!activeComment) return null;
          
          return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={() => setActiveMenuCommentId(null)}
            >
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="w-full max-w-xs bg-[#1a1a1a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-4 border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-3">
                            <img src={activeComment.userAvatar} alt="" className="w-8 h-8 rounded-full" />
                            <div className="flex flex-col">
                                <span className="text-sm font-bold">{activeComment.username}</span>
                                <span className="text-xs text-muted-foreground line-clamp-1">{activeComment.text}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-2 space-y-1">
                        {/* Copy Option */}
                        <button 
                            onClick={() => {
                                fallbackCopy(activeComment.text);
                                setActiveMenuCommentId(null);
                            }}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-white/5 flex items-center gap-3 transition-colors text-white/90 rounded-lg"
                        >
                            <Copy size={18} className="opacity-70" />
                            <span>Copy text</span>
                        </button>

                        {/* Delete Option (Owner only) */}
                        {(activeComment.userId === 'currentUser' || activeComment.userId === 'user123') && (
                            <button 
                            onClick={() => {
                                setLocalComments(prev => prev.filter(c => c.id !== activeComment.id));
                                onDeleteComment(post.id, activeComment.id);
                                setActiveMenuCommentId(null);
                            }}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-red-500/10 text-red-400 flex items-center gap-3 transition-colors rounded-lg"
                            >
                            <Trash2 size={18} className="opacity-70" />
                            <span>Delete comment</span>
                            </button>
                        )}

                        {/* Report Option (Others only) */}
                        {activeComment.userId !== 'currentUser' && activeComment.userId !== 'user123' && (
                            <button 
                            onClick={() => {
                                setActiveMenuCommentId(null);
                            }}
                            className="w-full text-left px-4 py-3 text-sm hover:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-3 transition-colors rounded-lg"
                            >
                            <Flag size={18} className="opacity-70" />
                            <span>Report comment</span>
                            </button>
                        )}
                    </div>
                    
                    <div className="p-2 border-t border-white/5">
                         <button 
                            onClick={() => setActiveMenuCommentId(null)}
                            className="w-full text-center py-2.5 text-sm font-medium hover:bg-white/5 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </motion.div>
            </motion.div>
          );
        })()}

        {/* Full Screen Image Modal */}
        {fullScreenImage && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFullScreenImage(null)}
                className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
            >
                <button 
                    onClick={() => setFullScreenImage(null)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                    <X size={24} />
                </button>
                <motion.img
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    src={fullScreenImage}
                    alt="Full screen view"
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                    onClick={(e) => e.stopPropagation()} // Prevent clicking image from closing
                />
            </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
}