import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import { NeumorphicCard } from './NeumorphicCard';
import { NeumorphicButton } from './NeumorphicButton';

interface ImageUploadProps {
  label: string;
  currentImageUrl?: string;
  onImageUpload: (url: string) => void;
  folder: string;
  disabled?: boolean;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  label,
  currentImageUrl,
  onImageUpload,
  folder,
  disabled = false,
  className = '',
}) => {
  const { isRTL } = useLanguage();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError(isRTL ? 'يجب أن يكون الملف صورة' : 'File must be an image');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError(isRTL ? 'حجم الملف يجب أن يكون أقل من 5 ميجابايت' : 'File size must be less than 5MB');
      return;
    }

    setSelectedFile(file);
    setError(null);

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError(isRTL ? 'يرجى اختيار ملف أولاً' : 'Please select a file first');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Get user session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        setError(isRTL ? 'يجب تسجيل الدخول مرة أخرى' : 'Please log in again');
        setUploading(false);
        return;
      }

      // Create FormData
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('folder', folder);

      // Upload to Edge Function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/image-upload`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      // Success - call the callback with the uploaded image URL
      onImageUpload(result.url);
      
      // Clean up
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Upload error:', error);
      setError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveSelection = () => {
    setSelectedFile(null);
    setError(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImageUrl = previewUrl || currentImageUrl;

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      
      <NeumorphicCard className="p-4">
        {/* Image Preview */}
        {displayImageUrl && (
          <div className="mb-4">
            <NeumorphicCard className="relative overflow-hidden" inset>
              <img
                src={displayImageUrl}
                alt="Preview"
                className="w-full h-48 object-cover"
              />
              {previewUrl && (
                <div className="absolute top-2 right-2">
                  <NeumorphicButton
                    onClick={handleRemoveSelection}
                    variant="danger"
                    size="sm"
                    className="p-1"
                  >
                    <X className="w-4 h-4" />
                  </NeumorphicButton>
                </div>
              )}
            </NeumorphicCard>
          </div>
        )}

        {/* File Input */}
        <div className="space-y-4">
          <NeumorphicCard inset className="p-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={disabled || uploading}
              className="w-full bg-transparent border-none outline-none text-gray-700 p-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </NeumorphicCard>

          {/* Selected File Info */}
          {selectedFile && (
            <NeumorphicCard className="p-3 bg-blue-50" inset>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-blue-700 truncate">
                  {selectedFile.name}
                </span>
                <span className="text-xs text-blue-500">
                  ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
            </NeumorphicCard>
          )}

          {/* Error Message */}
          {error && (
            <NeumorphicCard className="p-3 bg-red-50" inset>
              <p className="text-sm text-red-600">{error}</p>
            </NeumorphicCard>
          )}

          {/* Upload Button */}
          {selectedFile && (
            <NeumorphicButton
              onClick={handleUpload}
              loading={uploading}
              disabled={disabled}
              variant="success"
              className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
            >
              {uploading ? (
                <>
                  <Upload className="w-4 h-4 animate-pulse" />
                  <span>{isRTL ? 'جاري الرفع...' : 'Uploading...'}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isRTL ? 'رفع الصورة' : 'Upload Image'}</span>
                </>
              )}
            </NeumorphicButton>
          )}

          {/* Instructions */}
          <p className="text-xs text-gray-500 text-center">
            {isRTL 
              ? 'الحد الأقصى: 5 ميجابايت. الصيغ المدعومة: JPG, PNG, GIF, WebP'
              : 'Max size: 5MB. Supported formats: JPG, PNG, GIF, WebP'
            }
          </p>
        </div>
      </NeumorphicCard>
    </div>
  );
};