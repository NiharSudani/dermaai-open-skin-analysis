'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Edit2, Save, X, User, MapPin, Cake } from 'lucide-react';
import type { UserProfile } from '@/app/page';

interface ProfileViewProps {
  userProfile: UserProfile | null;
  onProfileUpdate: (profile: UserProfile) => void;
}

export default function ProfileView({
  userProfile,
  onProfileUpdate,
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(
    userProfile || {
      name: '',
      age: 0,
      skinType: 'Normal',
      location: '',
      avatar: '',
      isRegistered: false,
    }
  );

  const handleInputChange = (field: string, value: string | number) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    onProfileUpdate(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(userProfile || editData);
    setIsEditing(false);
  };

  if (!userProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">
            No profile information yet. Create an account to save your details.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Profile
          </h1>
          <p className="text-gray-600 mt-2">Manage your health profile</p>
        </motion.div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsEditing(!isEditing)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            isEditing
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isEditing ? (
            <>
              <X className="w-4 h-4" />
              Cancel
            </>
          ) : (
            <>
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </>
          )}
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.div
            key="view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Profile Card */}
            <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Avatar */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                    <AvatarImage
                      src={userProfile.avatar || "/placeholder.svg"}
                      alt={userProfile.name}
                    />
                    <AvatarFallback className="bg-indigo-600 text-white text-2xl">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </motion.div>

                {/* Info */}
                <motion.div
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex-1 text-center md:text-left"
                >
                  <h2 className="text-3xl font-bold text-gray-900 mb-1">
                    {userProfile.name}
                  </h2>
                  <p className="text-indigo-700 font-medium mb-4">
                    Registered Member
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <Badge
                      variant="secondary"
                      className="bg-white text-indigo-600 border-indigo-200"
                    >
                      {userProfile.skinType} Skin
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-white text-indigo-600 border-indigo-200"
                    >
                      {userProfile.age} years old
                    </Badge>
                  </div>
                </motion.div>
              </div>
            </Card>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="p-6 bg-white border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                      <Cake className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Age</h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {userProfile.age}
                  </p>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="p-6 bg-white border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                      <User className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Skin Type</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {userProfile.skinType}
                  </p>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="p-6 bg-white border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900">Location</h3>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {userProfile.location}
                  </p>
                </Card>
              </motion.div>
            </div>

            {/* Additional Info */}
            <Card className="bg-gray-50 border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Account Information
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Status</span>
                  <Badge className="bg-green-100 text-green-800">
                    Active
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Scans Unlimited</span>
                  <Badge className="bg-blue-100 text-blue-800">
                    Enabled
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Data Privacy</span>
                  <Badge className="bg-purple-100 text-purple-800">
                    Protected
                  </Badge>
                </div>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="edit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 bg-white border-gray-200">
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <Label htmlFor="name" className="font-medium text-gray-900">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={editData.name}
                    onChange={(e) =>
                      handleInputChange('name', e.target.value)
                    }
                    className="mt-2 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    autoFocus
                  />
                </div>

                {/* Age */}
                <div>
                  <Label htmlFor="age" className="font-medium text-gray-900">
                    Age
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    value={editData.age}
                    onChange={(e) =>
                      handleInputChange(
                        'age',
                        parseInt(e.target.value, 10) || 0
                      )
                    }
                    className="mt-2 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    min="13"
                    max="120"
                  />
                </div>

                {/* Skin Type */}
                <div>
                  <Label
                    htmlFor="skinType"
                    className="font-medium text-gray-900"
                  >
                    Skin Type
                  </Label>
                  <select
                    id="skinType"
                    value={editData.skinType}
                    onChange={(e) =>
                      handleInputChange('skinType', e.target.value)
                    }
                    className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Oily">Oily</option>
                    <option value="Dry">Dry</option>
                    <option value="Combination">Combination</option>
                    <option value="Sensitive">Sensitive</option>
                  </select>
                </div>

                {/* Location */}
                <div>
                  <Label
                    htmlFor="location"
                    className="font-medium text-gray-900"
                  >
                    Location
                  </Label>
                  <Input
                    id="location"
                    type="text"
                    value={editData.location}
                    onChange={(e) =>
                      handleInputChange('location', e.target.value)
                    }
                    className="mt-2 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    placeholder="City, Country"
                  />
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 border-gray-300 bg-transparent"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
