'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, ChevronRight, ChevronLeft, Loader2 } from 'lucide-react';
import type { UserProfile } from '@/app/page';

interface RegistrationModalProps {
  onRegistrationComplete: (profile: Omit<UserProfile, 'isRegistered'>, authData?: { username: string; contact: string }) => void;
  onClose: () => void;
}

export default function RegistrationModal({
  onRegistrationComplete,
  onClose,
}: RegistrationModalProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    contact: '',
    name: '',
    age: '',
    skinType: 'Normal',
    location: '',
    avatar: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = async () => {
    setError('');
    if (step === 1) {
      if (!formData.username || !formData.password || !formData.contact) {
        setError('Please fill in all account details.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.name || !formData.age || !formData.location) {
        setError('Please fill in all health details.');
        return;
      }
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          contact: formData.contact,
        }),
      });

      const data = await res.json();
      if (data.success) {
        onRegistrationComplete(
          {
            name: formData.name,
            age: parseInt(formData.age, 10),
            skinType: formData.skinType,
            location: formData.location,
            avatar: formData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.username}`,
          },
          { username: formData.username, contact: formData.contact }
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

  const canProceed = step === 1
    ? formData.username && formData.password && formData.contact
    : formData.name && formData.age && formData.location;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md"
        >
          <Card className="bg-white border-gray-200 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600" />

            {/* Header */}
            <div className="px-6 py-6 flex items-center justify-between border-b border-gray-50">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {step === 1 ? 'Create Account' : 'Health Profile'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {step === 1 ? 'Secure your diagnostic history' : 'Personalize your results'}
                </p>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                  {error}
                </motion.div>
              )}

              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.div key="step-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <Input value={formData.username} onChange={(e) => handleInputChange('username', e.target.value)} placeholder="johndoe" />
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input type="password" value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} placeholder="••••••••" />
                    </div>
                    <div className="space-y-2">
                      <Label>Email or Phone</Label>
                      <Input value={formData.contact} onChange={(e) => handleInputChange('contact', e.target.value)} placeholder="email@example.com or +1234567890" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="step-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Display Name</Label>
                      <Input value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="John Doe" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Age</Label>
                        <Input type="number" value={formData.age} onChange={(e) => handleInputChange('age', e.target.value)} placeholder="25" />
                      </div>
                      <div className="space-y-2">
                        <Label>Skin Type</Label>
                        <select
                          value={formData.skinType}
                          onChange={(e) => handleInputChange('skinType', e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-sm"
                        >
                          <option value="Normal">Normal</option>
                          <option value="Oily">Oily</option>
                          <option value="Dry">Dry</option>
                          <option value="Combination">Combination</option>
                          <option value="Sensitive">Sensitive</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input value={formData.location} onChange={(e) => handleInputChange('location', e.target.value)} placeholder="New York, USA" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t">
              <div className="flex gap-3 mb-4">
                <Button onClick={() => setStep(1)} variant="outline" disabled={step === 1 || loading} className="flex-1">
                  <ChevronLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button onClick={handleNext} disabled={!canProceed || loading} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (step === 2 ? 'Complete' : 'Next')}
                  {!loading && <ChevronRight className="w-4 h-4 ml-2" />}
                </Button>
              </div>

              <p className="text-center text-sm text-gray-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    // Similar hack or pass prop. I'll just close and let them click login.
                  }}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Login
                </button>
              </p>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
