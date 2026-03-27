'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, ChevronRight, ChevronLeft, Loader2, Shield, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import type { UserProfile } from '@/app/page';

interface AuthModalProps {
  initialView: 'login' | 'register';
  onAuthenticated: (username: string, role: string, token?: string) => void;
  onRegistrationComplete: (profile: Omit<UserProfile, 'isRegistered'>, authData?: { username: string; email: string }) => void;
  onClose: () => void;
}

export default function AuthModal({
  initialView,
  onAuthenticated,
  onRegistrationComplete,
  onClose,
}: AuthModalProps) {
  const [view, setView] = useState<'login' | 'register'>(initialView);
  
  // Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Register State
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    age: '',
    skinType: 'Normal',
    location: '',
    gender: 'Male',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Common State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isEmailValid = (email: string) => {
    return email.includes('@') && email.toLowerCase().includes('.com');
  };

  const currentEmailValid = isEmailValid(formData.email);

  // Login Logic
  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    
    if (!loginUsername || !loginPassword) {
      setError('Please fill in both fields.');
      return;
    }

    setLoading(true);
    try {
      // Assuming app/page handles role redirection gracefully, passing email and password here.
      // We'll pass `email` to /api/auth since our revised mongoose route expects `email` and `password`.
      // The prompt mentioned 'username' in the login form UI, but our db route expects 'email'. Let's adapt to use 'email' for login.
      const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginUsername, password: loginPassword }),
      });
      const data = await res.json();

      if (data.authenticated) {
          onAuthenticated(data.username, data.role, data.token);
      } else {
          setError(data.error || 'Invalid credentials.');
      }
    } catch {
        setError('Connection error. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  // Register Logic
  const handleRegisterSubmit = async () => {
    setError('');
    
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all account details.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!currentEmailValid) {
      setError("Email must contain '@' and '.com'.");
      return;
    }
    if (!formData.name || !formData.age || !formData.location) {
      setError('Please fill in all health details.');
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('username', formData.username);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('confirmPassword', formData.confirmPassword);
      submitData.append('role', 'user');
      if (formData.name) submitData.append('name', formData.name);
      if (formData.age) submitData.append('age', formData.age);
      if (formData.skinType) submitData.append('skinType', formData.skinType);
      if (formData.location) submitData.append('location', formData.location);
      if (formData.gender) submitData.append('gender', formData.gender);
      if (photoFile) submitData.append('profilePhoto', photoFile);

      const res = await fetch('/api/register', {
        method: 'POST',
        body: submitData,
      });

      const data = await res.json();
      if (res.ok) {
        onRegistrationComplete(
          {
            name: formData.name,
            age: parseInt(formData.age, 10),
            skinType: formData.skinType,
            location: formData.location,
            avatar: data.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.username}`,
          },
          { username: formData.username, email: formData.email }
        );
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md"
        >
          <Card className="bg-white border-gray-200 shadow-2xl overflow-hidden relative rounded-xl">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#5851FF]" />

            {/* Header */}
            <div className="px-6 py-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-[#5851FF]/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#5851FF]" />
                 </div>
                 <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {view === 'login' ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {view === 'login' ? 'Sign in to access your portal' : 'Fill in your details'}
                    </p>
                 </div>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2 border border-red-100">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              {view === 'login' ? (
                 <form onSubmit={handleLoginSubmit} className="space-y-4">
                     <div className="space-y-1.5">
                        <Label className="text-gray-700 font-medium">Email Address</Label>
                        <Input 
                            value={loginUsername} 
                            onChange={(e) => setLoginUsername(e.target.value)} 
                            placeholder="admin@example.com" 
                            className="bg-gray-50 border-gray-200 focus:border-[#5851FF] focus:ring-[#5851FF]"
                        />
                     </div>
                     <div className="space-y-1.5">
                        <Label className="text-gray-700 font-medium">Password</Label>
                        <div className="relative">
                            <Input 
                                type={showLoginPassword ? "text" : "password"} 
                                value={loginPassword} 
                                onChange={(e) => setLoginPassword(e.target.value)} 
                                placeholder="••••••••" 
                                className="bg-gray-50 border-gray-200 focus:border-[#5851FF] focus:ring-[#5851FF] pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowLoginPassword(!showLoginPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5851FF]"
                            >
                                {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                     </div>
                     <Button 
                        type="submit" 
                        disabled={loading || !loginUsername || !loginPassword} 
                        className="w-full bg-[#5851FF] hover:bg-[#4a44d8] text-white py-2.5 rounded-lg font-medium transition-all"
                     >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Secure Sign In'}
                     </Button>
                     <p className="text-center text-sm text-gray-500 mt-4">
                        Don't have an account?{' '}
                        <button type="button" onClick={() => { setView('register'); setError(''); }} className="text-[#5851FF] font-semibold hover:underline">
                            Register Here
                        </button>
                     </p>
                 </form>
              ) : (
                <div className="space-y-4">
                    <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-gray-700 font-medium">Username</Label>
                            <Input value={formData.username} onChange={(e) => handleInputChange('username', e.target.value)} placeholder="johndoe" className="bg-gray-50" />
                        </div>
                        <div className="space-y-1.5 relative">
                            <Label className="text-gray-700 font-medium flex justify-between">
                                Email
                                {formData.email && (
                                    <span className={`text-xs flex items-center gap-1 ${currentEmailValid ? 'text-green-600' : 'text-red-500'}`}>
                                        {currentEmailValid ? <><CheckCircle2 className="w-3 h-3" /> Valid</> : <><AlertCircle className="w-3 h-3"/> Invalid</>}
                                    </span>
                                )}
                            </Label>
                            <Input value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} placeholder="email@example.com" className={`bg-gray-50 ${formData.email && !currentEmailValid ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Password</Label>
                                <div className="relative">
                                    <Input type={showRegPassword ? "text" : "password"} value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} placeholder="••••••••" className="bg-gray-50 pr-10" />
                                    <button type="button" onClick={() => setShowRegPassword(!showRegPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5851FF]">
                                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Confirm</Label>
                                <div className="relative">
                                    <Input type={showConfirmPassword ? "text" : "password"} value={formData.confirmPassword} onChange={(e) => handleInputChange('confirmPassword', e.target.value)} placeholder="••••••••" className={`bg-gray-50 pr-10 ${formData.confirmPassword && formData.password !== formData.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`} />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5851FF]">
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5 mt-6 border-t border-gray-100 pt-4">
                            <Label className="text-gray-700 font-medium">Display Name</Label>
                            <Input value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="John Doe" className="bg-gray-50" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Age</Label>
                                <Input type="number" value={formData.age} onChange={(e) => handleInputChange('age', e.target.value)} placeholder="25" className="bg-gray-50" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Skin Type</Label>
                                <select value={formData.skinType} onChange={(e) => handleInputChange('skinType', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5851FF] focus:border-transparent">
                                    <option value="Normal">Normal</option>
                                    <option value="Oily">Oily</option>
                                    <option value="Dry">Dry</option>
                                    <option value="Combination">Combination</option>
                                    <option value="Sensitive">Sensitive</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Gender</Label>
                                <select value={formData.gender} onChange={(e) => handleInputChange('gender', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#5851FF] focus:border-transparent">
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-gray-700 font-medium">Location</Label>
                                <Input value={formData.location} onChange={(e) => handleInputChange('location', e.target.value)} placeholder="New York, USA" className="bg-gray-50" />
                            </div>
                        </div>

                        <div className="space-y-1.5 mt-6 border-t border-gray-100 pt-4">
                            <Label className="text-gray-700 font-medium block">Upload Profile Photo (Optional)</Label>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full border-2 border-[#5851FF]/20 overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
                                   {photoPreviewUrl ? (
                                       <img src={photoPreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                                   ) : (
                                       <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.username || 'user'}`} alt="Avatar preview" className="w-10 h-10 opacity-80" />
                                   )}
                                </div>
                                <Input 
                                    id="file-upload" 
                                    type="file" 
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            const file = e.target.files[0];
                                            setPhotoFile(file);
                                            setPhotoPreviewUrl(URL.createObjectURL(file));
                                        }
                                    }} 
                                    className="bg-gray-50 cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-[#5851FF] hover:file:bg-indigo-100" 
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 flex flex-col gap-3">
                        <Button 
                            onClick={handleRegisterSubmit} 
                            disabled={loading || !formData.username || !formData.email || !formData.password || !formData.confirmPassword || formData.password !== formData.confirmPassword || !currentEmailValid || !formData.name || !formData.age || !formData.location} 
                            className="w-full bg-[#5851FF] hover:bg-[#4a44d8] text-white"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register Account'}
                        </Button>
                        <p className="text-center text-sm text-gray-500">
                            Already have an account?{' '}
                            <button type="button" onClick={() => { setView('login'); setError(''); }} className="text-[#5851FF] font-semibold hover:underline">
                                Login Here
                            </button>
                        </p>
                    </div>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
