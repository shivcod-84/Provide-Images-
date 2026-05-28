/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { SAMPLE_IMAGES, SampleImage } from '../data';

interface ImageDropzoneProps {
  onImageSelected: (file: File | string) => void;
  onLoadSample: (sample: SampleImage) => void;
}

export default function ImageDropzone({ onImageSelected, onLoadSample }: ImageDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Unsupported file type. Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }
    // Limit to 20MB
    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 20MB limit. Please upload a smaller file.');
      return;
    }
    setErrorMessage(null);
    onImageSelected(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value && e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileBrowser = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="image-dropzone-container" className="flex flex-col items-center justify-center max-w-2xl w-full mx-auto p-4">
      <motion.div
        id="dropzone-box"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileBrowser}
        className={`w-full aspect-[16/10] flex flex-col items-center justify-center border-2 border-dashed rounded-2xl cursor-pointer p-8 text-center transition-all duration-300 relative group overflow-hidden ${
          isDragActive
            ? 'border-emerald-500 bg-emerald-950/20 shadow-emerald-500/10 shadow-lg scale-[1.01]'
            : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60'
        }`}
      >
        <input
          id="file-input-element"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />

        <div className="absolute inset-0 bg-radial-gradient from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <div className="flex flex-col items-center relative z-10 pointer-events-none">
          <div className={`p-4 rounded-full mb-4 transition-all duration-300 ${
            isDragActive ? 'bg-emerald-900/40 text-emerald-400' : 'bg-zinc-800/80 text-zinc-400 group-hover:text-zinc-200 group-hover:scale-110'
          }`}>
            <Upload size={32} />
          </div>

          <p className="text-zinc-200 font-medium text-lg mb-1">
            Drag & drop your photo
          </p>
          <p className="text-zinc-500 text-sm mb-6">
            Supports JPEG, PNG, HEIC, or WebP up to 20MB
          </p>

          <button
            id="browse-files-button"
            type="button"
            className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition-all shadow-md hover:shadow-lg focus:outline-none pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              triggerFileBrowser();
            }}
          >
            Browse files
          </button>
        </div>
      </motion.div>

      {errorMessage && (
        <motion.div
          id="upload-error-banner"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-2 text-rose-400 bg-rose-950/20 border border-rose-900/50 px-4 py-3 rounded-xl text-sm w-full"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMessage}</span>
        </motion.div>
      )}

      <div id="samples-container" className="mt-12 w-full">
        <div className="flex items-center gap-2 mb-4 justify-between">
          <span className="h-px bg-zinc-800 grow" />
          <div className="flex items-center gap-1.5 px-3 text-zinc-500 text-xs uppercase tracking-widest font-semibold font-mono">
            <Sparkles size={12} className="text-amber-500/80" />
            <span>Or test with a sample photo</span>
          </div>
          <span className="h-px bg-zinc-800 grow" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              id={`sample-btn-${sample.id}`}
              key={sample.id}
              onClick={() => onLoadSample(sample)}
              className="group flex flex-col bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 rounded-xl p-3 text-left transition-all hover:shadow-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <div className="w-full aspect-[4/3] rounded-lg overflow-hidden mb-2 bg-zinc-800 relative">
                <img
                  src={sample.url}
                  alt={sample.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2 left-2 bg-black/70 px-2 py-0.5 rounded text-[10px] font-mono text-zinc-300">
                  {sample.category}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-zinc-200 font-medium text-xs truncate group-hover:text-emerald-400 transition-colors">
                  {sample.name}
                </span>
                <span className="text-zinc-500 text-[10px] font-mono truncate">
                  by {sample.photographer}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
