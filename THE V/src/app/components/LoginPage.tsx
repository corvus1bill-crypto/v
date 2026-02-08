import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase, projectId, publicAnonKey } from "../supabaseClient";

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }

        // Call server signup endpoint
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-78efa14d/signup`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            email,
            password,
            name: username
          })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Signup failed");
        }

        // Auto-login after signup
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) throw signInError;
        
      } else {
        // Login
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }

      onLogin();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    // For demo purposes, we might skip auth or use a demo account
    // But since we are connected to Supabase, let's just trigger the callback
    // Ideally we would log in as a guest, but for now:
    onLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-accent to-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-background rounded-2xl mb-4 shadow-xl">
            <span className="text-5xl font-bold text-accent">V</span>
          </div>
          <h1 className="text-4xl font-bold text-background mb-2">Vibe</h1>
          <p className="text-background/80 text-sm">Share your moments, connect with others</p>
        </div>

        {/* Auth Card */}
        <div className="bg-background rounded-3xl shadow-2xl p-8">
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => { setIsSignUp(false); setError(null); }}
              className={`flex-1 py-2 rounded-full font-medium transition-colors ${
                !isSignUp
                  ? 'bg-accent text-background'
                  : 'bg-secondary text-accent-foreground'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(null); }}
              className={`flex-1 py-2 rounded-full font-medium transition-colors ${
                isSignUp
                  ? 'bg-accent text-background'
                  : 'bg-secondary text-accent-foreground'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-100 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="block text-sm font-medium text-accent-foreground mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-secondary rounded-xl outline-none text-accent-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-accent-foreground mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-4 py-3 bg-secondary rounded-xl outline-none text-accent-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-accent-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-4 py-3 bg-secondary rounded-xl outline-none text-accent-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="text-muted-foreground" size={18} />
                  ) : (
                    <Eye className="text-muted-foreground" size={18} />
                  )}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-sm font-medium text-accent-foreground mb-2">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  required={isSignUp}
                  className="w-full px-4 py-3 bg-secondary rounded-xl outline-none text-accent-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-accent/30"
                />
              </div>
            )}

            {!isSignUp && (
              <div className="text-right">
                <button type="button" className="text-sm text-accent hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-accent text-background font-bold rounded-xl hover:bg-accent/90 transition-colors shadow-lg disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Login')}
            </button>
          </form>

          {isSignUp && (
            <p className="text-xs text-muted-foreground text-center mt-4">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
          )}
        </div>

        {/* Demo Login */}
        <div className="mt-6 text-center">
          <button
            onClick={handleDemoLogin}
            className="text-sm text-accent hover:underline font-medium"
          >
            Continue as Demo User
          </button>
        </div>
      </div>
    </div>
  );
}
