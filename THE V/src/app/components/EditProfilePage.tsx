import { useState, useRef } from "react";
import { ArrowLeft, Camera, Check, X } from "lucide-react";
import Cropper from "react-easy-crop";
import getCroppedImg from "@/utils/cropImage";

interface EditProfilePageProps {
  onBack: () => void;
  currentName?: string;
  currentUsername?: string;
  currentBio?: string;
  currentAvatar?: string;
  onSave?: (data: { name: string; username: string; bio: string; avatar: string }) => void;
}

export function EditProfilePage({ 
  onBack, 
  currentName = "Your Name", 
  currentUsername = "username", 
  currentBio = "Creator & Designer\nSan Francisco, CA\nLiving my best life",
  currentAvatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
  onSave
}: EditProfilePageProps) {
  const [name, setName] = useState(currentName);
  const [username, setUsername] = useState(currentUsername);
  const [bio, setBio] = useState(currentBio);
  const [avatar, setAvatar] = useState(currentAvatar);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cropper state
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ x: number, y: number, width: number, height: number } | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageSrc(reader.result);
          setIsCropping(true);
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so same file can be selected again if needed
    e.target.value = '';
  };

  const onCropComplete = (_croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleCropSave = async () => {
    if (imageSrc && croppedAreaPixels) {
      try {
        const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
        if (croppedImage) {
          setAvatar(croppedImage);
          setIsCropping(false);
          setImageSrc(null);
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSave = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      if (onSave) {
        onSave({ name, username, bio, avatar });
      } else {
        onBack();
      }
    }, 1000);
  };

  return (
    <div className="h-full overflow-y-auto bg-background animate-in slide-in-from-right duration-300 relative">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-accent/20">
        <div className="px-4 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 flex items-center justify-center hover:from-accent/20 hover:to-accent/10 transition-all"
          >
            <ArrowLeft className="text-accent" size={20} />
          </button>
          <h1 className="text-lg font-bold bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
            Edit Profile
          </h1>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="w-10 h-10 rounded-2xl bg-accent flex items-center justify-center hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            <Check className="text-background" size={20} />
          </button>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 max-w-2xl mx-auto">
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
          <div 
            className="relative group cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-28 h-28 rounded-full border-4 border-accent overflow-hidden">
              <img
                src={avatar}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="text-white" size={32} />
            </div>
            <div className="absolute bottom-0 right-0 w-8 h-8 bg-accent rounded-full border-2 border-background flex items-center justify-center">
              <Camera className="text-background" size={16} />
            </div>
          </div>
          <p 
            className="mt-3 text-sm font-medium text-accent cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            Change Profile Photo
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-secondary/50 rounded-2xl outline-none text-foreground focus:ring-2 focus:ring-accent/30 transition-all border border-transparent focus:border-accent/30"
              placeholder="Your name"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-secondary/50 rounded-2xl outline-none text-foreground focus:ring-2 focus:ring-accent/30 transition-all border border-transparent focus:border-accent/30"
              placeholder="username"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-secondary/50 rounded-2xl outline-none text-foreground focus:ring-2 focus:ring-accent/30 transition-all border border-transparent focus:border-accent/30 resize-none"
              placeholder="Write something about yourself..."
            />
            <p className="text-right text-xs text-muted-foreground">{bio.length}/150</p>
          </div>
        </div>
      </div>

      {/* Cropping Modal */}
      {isCropping && imageSrc && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in duration-300">
          <div className="flex items-center justify-between p-4 bg-black/50 backdrop-blur-sm z-10">
            <button 
              onClick={() => {
                setIsCropping(false);
                setImageSrc(null);
              }}
              className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
            >
              <X size={24} />
            </button>
            <h2 className="text-white font-bold">Crop Photo</h2>
            <button 
              onClick={handleCropSave}
              className="p-2 rounded-full bg-accent text-background hover:bg-accent/90 transition-colors"
            >
              <Check size={20} />
            </button>
          </div>
          
          <div className="relative flex-1 bg-black w-full h-full overflow-hidden">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              objectFit="contain"
              showGrid={true}
              cropShape="round"
            />
          </div>

          <div className="p-6 bg-black/50 backdrop-blur-sm space-y-4 pb-10">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-medium text-white/70">Zoom</span>
              <span className="text-xs font-medium text-white">{Math.round(zoom * 100)}%</span>
            </div>
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-labelledby="Zoom"
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
            />
          </div>
        </div>
      )}
    </div>
  );
}
