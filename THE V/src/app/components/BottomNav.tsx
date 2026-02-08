import { Home, TrendingUp, PlusSquare, MessageCircle, User, Compass, Zap } from "lucide-react";
import { Screen } from "@/app/App";

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  // Hide navigation on specific screens
  if (['create', 'story', 'messages', 'camera'].includes(currentScreen as string)) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4">
      <div className="max-w-2xl mx-auto">
        {/* Floating Navigation Bar */}
        <div className="relative bg-background/60 backdrop-blur-2xl rounded-[2rem] border border-accent/20 shadow-2xl shadow-accent/10 overflow-hidden">
          {/* Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-secondary/5 to-accent/5" />
          
          <div className="relative flex items-center justify-around px-3 py-3">
            {/* Home Tab */}
            <button
              onClick={() => onNavigate('home')}
              className="relative flex flex-col items-center gap-1 transition-all group"
            >
              {currentScreen === 'home' && (
                <div className="absolute -inset-2 bg-gradient-to-r from-accent/20 to-secondary/20 rounded-2xl blur-xl" />
              )}
              <div 
                onClick={() => onNavigate('home')}
                className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                currentScreen === 'home'
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30'
                  : 'bg-transparent group-hover:bg-accent/10'
              }`}>
                <Home size={20} className={currentScreen === 'home' ? 'text-background' : 'text-accent'} />
              </div>
              {currentScreen === 'home' && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-gradient-to-r from-accent to-secondary rounded-full" />
              )}
            </button>

            {/* Leaderboard Tab */}
            <button
              onClick={() => onNavigate('leaderboard')}
              className="relative flex flex-col items-center gap-1 transition-all group"
            >
              {currentScreen === 'leaderboard' && (
                <div className="absolute -inset-2 bg-gradient-to-r from-accent/20 to-secondary/20 rounded-2xl blur-xl" />
              )}
              <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                currentScreen === 'leaderboard'
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30'
                  : 'bg-transparent group-hover:bg-accent/10'
              }`}>
                <TrendingUp size={20} className={currentScreen === 'leaderboard' ? 'text-background' : 'text-accent'} />
              </div>
              {currentScreen === 'leaderboard' && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-gradient-to-r from-accent to-secondary rounded-full" />
              )}
            </button>

            {/* Create Post Tab - Special Design */}
            <button
              onClick={() => onNavigate('create')}
              className="relative flex flex-col items-center -mt-6 group"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-accent/30 via-secondary/30 to-accent/30 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className={`mt-6 relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                currentScreen === 'create'
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30'
                  : 'bg-transparent group-hover:bg-accent/10'
              }`}>
                <PlusSquare size={20} className={currentScreen === 'create' ? 'text-background' : 'text-accent'} />
                {currentScreen === 'create' && (
                  <div className="absolute -bottom-2 w-1.5 h-1.5 bg-gradient-to-r from-accent to-secondary rounded-full" />
                )}
              </div>
            </button>

            {/* Venture Tab */}
            <button
              onClick={() => onNavigate('venture')}
              className="relative flex flex-col items-center gap-1 transition-all group"
            >
              {currentScreen === 'venture' && (
                <div className="absolute -inset-2 bg-gradient-to-r from-accent/20 to-secondary/20 rounded-2xl blur-xl" />
              )}
              <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                currentScreen === 'venture'
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30'
                  : 'bg-transparent group-hover:bg-accent/10'
              }`}>
                <Compass size={20} className={currentScreen === 'venture' ? 'text-background' : 'text-accent'} />
              </div>
              {currentScreen === 'venture' && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-gradient-to-r from-accent to-secondary rounded-full" />
              )}
            </button>

            {/* Profile Tab */}
            <button
              onClick={() => onNavigate('profile')}
              className="relative flex flex-col items-center gap-1 transition-all group"
            >
              {currentScreen === 'profile' && (
                <div className="absolute -inset-2 bg-gradient-to-r from-accent/20 to-secondary/20 rounded-2xl blur-xl" />
              )}
              <div className={`relative w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden transition-all ${
                currentScreen === 'profile'
                  ? 'bg-gradient-to-br from-accent to-secondary shadow-lg shadow-accent/30 p-0.5'
                  : 'bg-transparent group-hover:bg-accent/10'
              }`}>
                {currentScreen === 'profile' ? (
                  <div className="w-full h-full rounded-[14px] overflow-hidden border-2 border-background">
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <User size={20} className="text-accent" />
                )}
              </div>
              {currentScreen === 'profile' && (
                <div className="absolute -bottom-1 w-1.5 h-1.5 bg-gradient-to-r from-accent to-secondary rounded-full" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
