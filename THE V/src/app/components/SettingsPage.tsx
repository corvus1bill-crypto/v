import { useState, useEffect } from "react";
import { ArrowLeft, User, Bell, Lock, Eye, Heart, MessageSquare, Trash2, LogOut, ChevronRight, Sun, Moon, Palette, Check } from "lucide-react";
import { EditProfilePage } from "@/app/components/EditProfilePage";
import { SavedPostsPage } from "@/app/components/SavedPostsPage";

import { Post } from "@/app/types";

interface SettingsPageProps {
  onBack: () => void;
  onLogout: () => void;
  userProfile?: {
    name: string;
    username: string;
    bio: string;
    avatar: string;
  };
  onUpdateProfile?: (profile: { name: string; username: string; bio: string; avatar: string }) => void;
  savedPosts?: Post[];
}

export function SettingsPage({ onBack, onLogout, userProfile, onUpdateProfile, savedPosts = [] }: SettingsPageProps) {
  const [showThemeOptions, setShowThemeOptions] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [theme, setTheme] = useState<'orange' | 'light' | 'dark'>('orange');
  const [pushEnabled, setPushEnabled] = useState(true);
  const [messageEnabled, setMessageEnabled] = useState(true);
  const [showSavedPosts, setShowSavedPosts] = useState(false);

  useEffect(() => {
    // Initialize theme from document class
    if (document.documentElement.classList.contains('dark')) {
      setTheme('dark');
    } else if (document.documentElement.classList.contains('light')) {
      setTheme('light');
    } else {
      setTheme('orange');
    }
  }, []);

  const handleThemeChange = (newTheme: 'orange' | 'light' | 'dark') => {
    setTheme(newTheme);
    document.documentElement.classList.remove('dark', 'light');
    if (newTheme !== 'orange') {
      document.documentElement.classList.add(newTheme);
    }
  };

  if (showEditProfile) {
    return (
      <EditProfilePage 
        onBack={() => setShowEditProfile(false)} 
        currentName={userProfile?.name}
        currentUsername={userProfile?.username}
        currentBio={userProfile?.bio}
        currentAvatar={userProfile?.avatar}
        onSave={(data) => {
           if (onUpdateProfile) {
             onUpdateProfile(data);
           }
           setShowEditProfile(false);
        }}
      />
    );
  }

  if (showSavedPosts) {
    return <SavedPostsPage onBack={() => setShowSavedPosts(false)} savedPosts={savedPosts} />;
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-background via-secondary/30 to-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-accent/20">
        <div className="px-4 py-4 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 flex items-center justify-center hover:from-accent/20 hover:to-accent/10 transition-all"
          >
            <ArrowLeft className="text-accent" size={20} />
          </button>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
            Settings
          </h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 max-w-2xl mx-auto">
        {/* Account Section */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2">Account</h2>
          <div className="bg-background/60 backdrop-blur-xl rounded-3xl border border-accent/10 overflow-hidden shadow-lg shadow-accent/5">
            <button 
              onClick={() => setShowEditProfile(true)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors border-b border-accent/10"
            >
              {userProfile?.avatar ? (
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-accent/20">
                  <img src={userProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                  <User className="text-accent" size={20} />
                </div>
              )}
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-foreground">Edit Profile</p>
                <p className="text-xs text-muted-foreground">Update your info and photo</p>
              </div>
              <ChevronRight className="text-muted-foreground" size={18} />
            </button>
            
            <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                <Lock className="text-accent" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-foreground">Privacy & Security</p>
                <p className="text-xs text-muted-foreground">Control who sees your content</p>
              </div>
              <ChevronRight className="text-muted-foreground" size={18} />
            </button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2">Notifications</h2>
          <div className="bg-background/60 backdrop-blur-xl rounded-3xl border border-accent/10 overflow-hidden shadow-lg shadow-accent/5">
            <button 
              onClick={() => setPushEnabled(!pushEnabled)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors border-b border-accent/10"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                <Bell className="text-accent" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-foreground">Push Notifications</p>
                <p className="text-xs text-muted-foreground">{pushEnabled ? 'On' : 'Off'}</p>
              </div>
              <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${pushEnabled ? 'bg-accent' : 'bg-muted'}`}>
                <div className={`w-4 h-4 rounded-full bg-background shadow-sm transition-all ${pushEnabled ? 'ml-auto' : ''}`} />
              </div>
            </button>
            
            <button 
              onClick={() => setMessageEnabled(!messageEnabled)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                <MessageSquare className="text-accent" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-foreground">Message Notifications</p>
                <p className="text-xs text-muted-foreground">{messageEnabled ? 'On' : 'Off'}</p>
              </div>
              <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${messageEnabled ? 'bg-accent' : 'bg-muted'}`}>
                <div className={`w-4 h-4 rounded-full bg-background shadow-sm transition-all ${messageEnabled ? 'ml-auto' : ''}`} />
              </div>
            </button>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2">Preferences</h2>
          <div className="bg-background/60 backdrop-blur-xl rounded-3xl border border-accent/10 overflow-hidden shadow-lg shadow-accent/5">
            <div className="border-b border-accent/10">
              <button 
                onClick={() => setShowThemeOptions(!showThemeOptions)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                  <Eye className="text-accent" size={20} />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-bold text-sm text-foreground">Appearance</p>
                  <p className="text-xs text-muted-foreground">Light, Dark, or Orange</p>
                </div>
                <ChevronRight className={`text-muted-foreground transition-transform ${showThemeOptions ? 'rotate-90' : ''}`} size={18} />
              </button>
              
              {showThemeOptions && (
                 <div className="px-5 pb-4 space-y-2 animate-in slide-in-from-top-2 fade-in duration-200">
                    <button onClick={() => handleThemeChange('light')} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${theme === 'light' ? 'bg-accent/10 border-accent/50' : 'bg-background/50 border-accent/10 hover:bg-accent/5'}`}>
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                        <Sun size={14} className="text-black" />
                      </div>
                      <span className="flex-1 text-left text-sm font-medium text-foreground">Light</span>
                      {theme === 'light' && <Check size={16} className="text-accent" />}
                    </button>

                    <button onClick={() => handleThemeChange('dark')} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${theme === 'dark' ? 'bg-accent/10 border-accent/50' : 'bg-background/50 border-accent/10 hover:bg-accent/5'}`}>
                      <div className="w-8 h-8 rounded-full bg-black border border-gray-700 flex items-center justify-center">
                        <Moon size={14} className="text-white" />
                      </div>
                      <span className="flex-1 text-left text-sm font-medium text-foreground">Dark</span>
                      {theme === 'dark' && <Check size={16} className="text-accent" />}
                    </button>

                    <button onClick={() => handleThemeChange('orange')} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${theme === 'orange' ? 'bg-accent/10 border-accent/50' : 'bg-background/50 border-accent/10 hover:bg-accent/5'}`}>
                      <div className="w-8 h-8 rounded-full bg-[#ff7a2e] border border-orange-600 flex items-center justify-center">
                        <Palette size={14} className="text-black" />
                      </div>
                      <span className="flex-1 text-left text-sm font-medium text-foreground">Orange (Original)</span>
                      {theme === 'orange' && <Check size={16} className="text-accent" />}
                    </button>
                 </div>
              )}
            </div>
            
            <button 
              onClick={() => setShowSavedPosts(true)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
                <Heart className="text-accent" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-foreground">Saved Posts</p>
                <p className="text-xs text-muted-foreground">View your saved content</p>
              </div>
              <ChevronRight className="text-muted-foreground" size={18} />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-red-500 uppercase tracking-wider px-2">Danger Zone</h2>
          <div className="bg-background/60 backdrop-blur-xl rounded-3xl border border-red-500/20 overflow-hidden shadow-lg shadow-red-500/5">
            <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-red-500/5 transition-colors border-b border-red-500/10">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-500/10 flex items-center justify-center">
                <Trash2 className="text-red-500" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-red-500">Delete Account</p>
                <p className="text-xs text-muted-foreground">Permanently remove your account</p>
              </div>
              <ChevronRight className="text-red-500" size={18} />
            </button>
            
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-red-500/5 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-500/10 flex items-center justify-center">
                <LogOut className="text-red-500" size={20} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-bold text-sm text-red-500">Log Out</p>
                <p className="text-xs text-muted-foreground">Sign out of your account</p>
              </div>
              <ChevronRight className="text-red-500" size={18} />
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="text-center py-6">
          <p className="text-xs text-muted-foreground mb-1">Vibe Social v1.0.0</p>
          <p className="text-xs text-muted-foreground">Made with ❤️ for the community</p>
        </div>
      </div>
    </div>
  );
}