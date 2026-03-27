'use client';

import React from "react"

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, ImageIcon } from 'lucide-react';

interface UploadZoneProps {
  onImageUpload: (file: File) => void;
  isDisabled: boolean;
}

export default function UploadZone({ onImageUpload, isDisabled }: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDisabled) {
      setIsDragActive(e.type === 'dragenter' || e.type === 'dragover');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (isDisabled) return;

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`relative cursor-pointer transition-all duration-300 ${
        isDisabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      <Card
        className={`border-2 border-dashed transition-all duration-300 p-12 text-center ${
          isDragActive && !isDisabled
            ? 'border-indigo-500 bg-indigo-50'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        } ${isDisabled ? 'pointer-events-none' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
          disabled={isDisabled}
        />

        <motion.div
          initial={{ scale: 1 }}
          animate={isDragActive && !isDisabled ? { scale: 1.1 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <motion.div
            animate={{ y: isDragActive && !isDisabled ? -5 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex justify-center"
          >
            <div className="pulse-glow w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center">
              <Upload className="w-10 h-10 text-indigo-600" />
            </div>
          </motion.div>

          <div>
            <p className="text-lg font-semibold text-gray-900 mb-1">
              {isDragActive && !isDisabled
                ? 'Drop your image here'
                : 'Upload your skin image'}
            </p>
            <p className="text-sm text-gray-500">
              Drag and drop or click to select
            </p>
          </div>

          <Button
            onClick={() => !isDisabled && inputRef.current?.click()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            disabled={isDisabled}
          >
            <ImageIcon className="w-4 h-4 mr-2" />
            Choose Image
          </Button>

          <p className="text-xs text-gray-400">
            Supported formats: JPG, PNG, WebP • Max 10MB
          </p>
        </motion.div>
      </Card>
    </motion.div>
  );
}
