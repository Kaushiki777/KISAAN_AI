/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { Camera as CameraIcon, UploadCloud, RefreshCw, X, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LeafScannerProps {
  onCapture: (base64Image: string) => void;
  language: string;
}

export const LeafScanner: React.FC<LeafScannerProps> = ({ onCapture, language }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [dragActive, setDragActive] = useState<boolean>(false);

  const labels: Record<string, any> = {
    en: {
      scanTitle: "Live AI Lens Scan",
      scanDesc: "Align a single leaf or plant part within the camera frame under clear, bright lighting.",
      galleryTitle: "Drag & drop image here",
      galleryDesc: "or tap to browse files (JPEG, PNG)",
      btnCapture: "Scan Leaf Now",
      btnUpload: "Upload Photo",
      cameraError: "Unable to access camera. Please upload a photo from your device, or check browser permissions.",
      switchCam: "Switch Camera",
      stopCam: "Stop Live Feed"
    },
    hi: {
      scanTitle: "लाइव एआई लेंस स्कैन",
      scanDesc: "पत्ती या पौधे के हिस्से को अच्छे प्रकाश में लेंस के दायरे में रखें।",
      galleryTitle: "यहाँ फ़ोटो खींचकर डालें",
      galleryDesc: "या गैलरी से चुनने के लिए टैप करें (JPEG, PNG)",
      btnCapture: "पत्ती स्कैन करें",
      btnUpload: "फ़ोटो अपलोड करें",
      cameraError: "कैमरा चालू करने में असमर्थ। कृपया गैलरी से फोटो अपलोड करें या अनुमति जांचें।",
      switchCam: "कैमरा बदलें",
      stopCam: "कैमरा बंद करें"
    },
    mr: {
      scanTitle: "लाइव्ह एआय लेन्स स्कॅन",
      scanDesc: "पिकाचे पान किंवा बाधित भाग कॅमेरा फ्रेममध्ये उजेडात व्यवस्थित ठेवा.",
      galleryTitle: "येथे फोटो ओढा आणि टाका",
      galleryDesc: "किंवा गॅलरीमधून निवडा (JPEG, PNG)",
      btnCapture: "पान स्कॅन करा",
      btnUpload: "फोटो अपलोड करा",
      cameraError: "कॅमेरा सुरू करता आला नाही. कृपया परवानगी तपासा किंवा फोटो अपलोड करा.",
      switchCam: "कॅमेरा बदला",
      stopCam: "कॅमेरा थांबवा"
    }
  };

  const t = labels[language] || labels.en;

  // Cleanup camera stream
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  // Start camera stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (stream) {
        stopCamera();
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setCameraActive(true);
      console.log("[Scanner] Camera opened");
    } catch (err) {
      console.warn("Camera init failed, trying without constraints:", err);
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(fallbackStream);
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
        }
        setCameraActive(true);
        console.log("[Scanner] Camera opened");
      } catch (fbErr) {
        console.error("Camera access failed completely:", fbErr);
        setCameraError(t.cameraError);
        setCameraActive(false);
      }
    }
  };

  // Toggle Front / Back camera
  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
  }, [facingMode]);

  // Capture Photo from feed
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      if (context) {
        const size = Math.min(video.videoWidth, video.videoHeight);
        canvas.width = size;
        canvas.height = size;

        // Draw crop square image
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;

        context.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        stopCamera();
        console.log("[Scanner] Image captured");
        onCapture(dataUrl);
      }
    }
  };

  // Handle uploaded files
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        console.log("[Scanner] Image captured (Uploaded File)");
        onCapture(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full space-y-4">
      {/* Selection Header */}
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center justify-center gap-2">
          <CameraIcon className="w-5 h-5 text-brand-primary" />
          {t.scanTitle}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {t.scanDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
        {/* Camera Live Feed Panel */}
        <div className="relative overflow-hidden aspect-square rounded-[2rem] bg-gray-950 shadow-2xl flex flex-col items-center justify-center border border-white/10">
          <AnimatePresence mode="wait">
            {!cameraActive ? (
              <motion.div
                key="start-cam"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4 text-center p-6"
              >
                <div className="w-20 h-20 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary text-3xl animate-pulse">
                  <CameraIcon className="w-10 h-10" />
                </div>
                <button
                  id="start_camera_btn"
                  onClick={startCamera}
                  className="px-6 py-3 bg-brand-primary text-white font-bold text-sm rounded-2xl hover:bg-brand-primary/95 shadow-lg shadow-brand-primary/25 active:scale-95 transition"
                >
                  {t.btnCapture}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="cam-active"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative w-full h-full"
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Google Lens Target Box */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-2/3 h-2/3 border-2 border-dashed border-brand-primary/60 rounded-[1.5rem] relative">
                    {/* Glowing Focus Corners */}
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-brand-primary rounded-tl-lg -translate-x-1 -translate-y-1" />
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-brand-primary rounded-tr-lg translate-x-1 -translate-y-1" />
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-brand-primary rounded-bl-lg -translate-x-1 translate-y-1" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-brand-primary rounded-br-lg translate-x-1 translate-y-1" />
                  </div>
                </div>

                {/* Laser Sweep Scan Line */}
                <div className="absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-brand-primary to-transparent animate-[scanSweep_2.5s_ease-in-out_infinite] pointer-events-none shadow-[0_0_12px_rgba(34,197,94,0.8)]" />

                {/* Controller Action Bar */}
                <div className="absolute bottom-4 inset-x-4 flex items-center justify-between pointer-events-auto">
                  <button
                    onClick={stopCamera}
                    className="p-3 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-md transition"
                    title={t.stopCam}
                  >
                    <X className="w-5 h-5" />
                  </button>

                  {/* Shutter Button */}
                  <button
                    id="capture_shutter_btn"
                    onClick={capturePhoto}
                    className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center bg-brand-primary text-white shadow-xl hover:scale-105 active:scale-95 transition"
                    title={t.btnCapture}
                  >
                    <div className="w-12 h-12 rounded-full border border-white bg-transparent hover:bg-white/10 transition" />
                  </button>

                  <button
                    onClick={toggleCameraFacing}
                    className="p-3 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-md transition"
                    title={t.switchCam}
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Local Gallery / Upload Panel */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`aspect-square rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center p-6 text-center cursor-pointer transition relative group ${
            dragActive
              ? "border-brand-primary bg-brand-primary/5"
              : "border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/40 hover:border-brand-primary/60 hover:bg-brand-primary/5"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
            }}
            accept="image/*"
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 dark:text-gray-500 group-hover:scale-110 group-hover:text-brand-primary group-hover:bg-brand-primary/10 transition mb-4">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="font-bold text-gray-700 dark:text-gray-200 text-sm group-hover:text-brand-primary transition">
            {t.galleryTitle}
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 max-w-[200px]">
            {t.galleryDesc}
          </p>

          <button
            id="gallery_browse_btn"
            className="mt-6 px-4 py-2 border border-gray-200 dark:border-gray-700 hover:border-brand-primary hover:text-brand-primary rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400 bg-transparent transition"
          >
            {t.btnUpload}
          </button>
        </div>
      </div>

      {cameraError && (
        <div className="max-w-md mx-auto p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 rounded-2xl flex items-start gap-3 text-xs leading-relaxed shadow-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Capture Canvas (Hidden) */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
