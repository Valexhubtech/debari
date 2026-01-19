"use client";

import { useState, useRef } from "react";
import { sanityWriteClient, urlFor } from "@/lib/sanity";

interface ImageUploadProps {
  label: string;
  value?: any; // Sanity image object
  onChange: (image: any) => void;
  className?: string;
}

export function ImageUpload({ label, value, onChange, className }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      alert('File size must be less than 10MB');
      return;
    }

    setUploading(true);
    try {
      // Validate Sanity client configuration
      if (!sanityWriteClient) {
        throw new Error('Sanity write client is not configured properly');
      }

      // Create a cleaner filename
      const cleanFilename = file.name
        .replace(/[^a-zA-Z0-9.-]/g, '_')
        .replace(/_+/g, '_') // Replace multiple underscores with single
        .replace(/^_|_$/g, ''); // Remove leading/trailing underscores
      
      console.log('Uploading file:', {
        name: file.name,
        type: file.type,
        size: file.size,
        cleanFilename
      });

      // Convert File to Node.js Buffer for proper compatibility
      const fileBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(fileBuffer);
      
      console.log('File converted to Node.js Buffer:', {
        originalSize: file.size,
        bufferSize: buffer.length,
        isBuffer: Buffer.isBuffer(buffer),
        type: file.type
      });

      // Upload with retry logic for network issues
      let asset;
      let uploadAttempts = 0;
      const maxUploadAttempts = 3;
      
      while (uploadAttempts < maxUploadAttempts) {
        try {
          uploadAttempts++;
          console.log(`Upload attempt ${uploadAttempts}/${maxUploadAttempts}`);
          
          // Try direct API upload as fallback if get-it library fails
          try {
            asset = await sanityWriteClient.assets.upload('image', buffer, {
              filename: cleanFilename || 'uploaded_image',
              contentType: file.type,
              timeout: 60000, // 60 second timeout
            });
          } catch (getItError: any) {
            console.warn('Sanity client upload failed, trying direct API approach:', getItError.message);
            
            // For now, just re-throw the error - the direct API approach won't work 
            // in the browser environment due to CORS and token access limitations
            console.error('Sanity client upload failed. This is likely due to the get-it library bug with "Request error while attempting to reach is..."');
            throw getItError;
          }
          break; // Success, exit retry loop
        } catch (uploadError: any) {
          console.error(`Upload attempt ${uploadAttempts} failed:`, uploadError);
          
          if (uploadAttempts >= maxUploadAttempts) {
            throw uploadError; // Final attempt failed, propagate error
          }
          
          // Check if it's a network error or File API issue worth retrying
          if (uploadError && 
              (uploadError.message?.includes('network') || 
               uploadError.message?.includes('timeout') ||
               uploadError.message?.includes('Request error') ||
               uploadError.message?.includes('Request body must be'))) {
            const delay = Math.min(2000 * uploadAttempts, 10000); // Progressive delay, max 10s
            console.log(`Network/compatibility error detected, waiting ${delay}ms before retry...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            throw uploadError; // Non-network error, don't retry
          }
        }
      }

      console.log('Upload successful:', asset);

      if (!asset || !asset._id) {
        throw new Error('Upload completed but no asset ID was returned');
      }

      const imageObject = {
        _type: 'image',
        asset: {
          _type: 'reference',
          _ref: asset._id,
        },
        alt: '',
      };

      onChange(imageObject);
    } catch (error) {
      console.error('Error uploading image:', error);
      
      // More detailed error messages
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Handle specific Sanity errors
        if (errorMessage.includes('timeout')) {
          errorMessage = 'Upload timed out. Please check your internet connection and try again.';
        } else if (errorMessage.includes('unauthorized') || errorMessage.includes('401')) {
          errorMessage = 'Upload failed due to authentication issues. Please check your API token.';
        } else if (errorMessage.includes('project') || errorMessage.includes('dataset')) {
          errorMessage = 'Upload failed due to project configuration issues.';
        } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
          errorMessage = 'Network error occurred. Please check your connection and try again.';
        }
      }
      
      alert(`Error uploading image: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    onChange(undefined);
  };

  const imageUrl = value ? urlFor(value).width(400).height(300).url() : null;

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      
      {value && imageUrl ? (
        <div className="relative">
          <img 
            src={imageUrl} 
            alt={value.alt || label}
            className="w-full h-48 object-cover rounded-lg border"
          />
          <div className="absolute top-2 right-2 space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-white text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-100"
            >
              Change
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
            >
              Remove
            </button>
          </div>
          <div className="mt-2">
            <input
              type="text"
              placeholder="Alt text"
              value={value.alt || ''}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              className="w-full px-3 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            dragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <div>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Uploading...</p>
            </div>
          ) : (
            <div>
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-blue-600 hover:text-blue-500">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500">PNG, JPG, WebP up to 10MB</p>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}