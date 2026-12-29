"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  RefreshCw,
  Upload,
  CheckCircle2,
  X,
  AlertCircle,
  FlipHorizontal2,
} from "lucide-react";

const FLIP_PREF_KEY = "plk_bhumisamartha_camera_flip_v1";

interface CameraCaptureProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  required?: boolean;
}

export function CameraCapture({ value, onChange, required = false }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [flipHorizontal, setFlipHorizontal] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FLIP_PREF_KEY);
      if (saved === "true") setFlipHorizontal(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleFlip = () => {
    setFlipHorizontal((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(FLIP_PREF_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async (mode: "user" | "environment" = facingMode) => {
    setCameraError(null);
    stopCamera();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Browser ini tidak mendukung akses kamera langsung. Gunakan tombol Unggah/Kamera HP di bawah."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setFacingMode(mode);
      setCameraOpen(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        "Izin kamera ditolak atau kamera tidak ditemukan. Kamu tetap bisa pakai tombol Ambil/Unggah Foto."
      );
    }
  };

  const drawWatermarkAndCompress = (
    source: HTMLVideoElement | HTMLImageElement,
    srcW: number,
    srcH: number,
    shouldFlip = false
  ): string => {
    const canvas = canvasRef.current || document.createElement("canvas");
    // Crop tengah ke rasio kotak 1:1 (maks 720x720)
    const side = Math.min(srcW, srcH);
    const sx = Math.round((srcW - side) / 2);
    const sy = Math.round((srcH - side) / 2);
    const targetSize = Math.min(720, side);

    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    ctx.save();
    if (shouldFlip) {
      ctx.translate(targetSize, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, sx, sy, side, side, 0, 0, targetSize, targetSize);
    ctx.restore();

    // Watermark waktu WIB di pojok bawah (selalu normal, tidak ikut terbalik)
    const nowLabel = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    const badgeText = `PLK Bhumisamartha · ${nowLabel} WIB`;
    const barHeight = Math.max(32, Math.round(targetSize * 0.08));
    ctx.fillStyle = "rgba(43, 24, 16, 0.78)";
    ctx.fillRect(0, targetSize - barHeight, targetSize, barHeight);
    ctx.fillStyle = "#FEF3C7";
    ctx.font = `600 ${Math.max(12, Math.round(barHeight * 0.42))}px sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, 12, targetSize - barHeight / 2);

    return canvas.toDataURL("image/jpeg", 0.8);
  };

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const dataUrl = drawWatermarkAndCompress(
      video,
      video.videoWidth,
      video.videoHeight,
      flipHorizontal
    );
    onChange(dataUrl);
    stopCamera();
  };

  const handleFlipExistingPhoto = () => {
    if (!value) return;
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current || document.createElement("canvas");
      const w = img.width;
      const h = img.height;
      const barHeight = Math.max(32, Math.round(h * 0.08));
      const photoH = h - barHeight;

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Balik area foto saja, biarkan bar watermark di bawah tetap terbaca normal
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, photoH, 0, 0, w, photoH);
      ctx.restore();
      ctx.drawImage(img, 0, photoH, w, barHeight, 0, photoH, w, barHeight);

      onChange(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.src = value;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const compressed = drawWatermarkAndCompress(img, img.width, img.height);
        onChange(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-stone-800">
          Foto Selfie / Bukti Kehadiran{" "}
          {required ? (
            <span className="text-rose-600">*</span>
          ) : (
            <span className="text-stone-400 font-normal">(opsional untuk Izin/Sakit)</span>
          )}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            Hapus foto
          </button>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileChange}
        className="hidden"
      />

      {cameraError && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{cameraError}</span>
        </div>
      )}

      {value ? (
        <div className="w-full max-w-[320px] mx-auto">
          <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-emerald-500/70 bg-stone-900 shadow-sm">
            <img
              src={value}
              alt="Preview foto absensi"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600/95 text-white text-xs font-semibold px-3 py-1 shadow">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Foto siap dikirim
            </div>
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              <button
                type="button"
                onClick={handleFlipExistingPhoto}
                className="inline-flex items-center gap-1 rounded-xl bg-white/95 hover:bg-white text-stone-900 text-xs font-semibold px-2.5 py-2 shadow"
                title="Balik foto horizontal jika terlihat terbalik"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                Balik
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  startCamera();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 hover:bg-white text-stone-900 text-xs font-semibold px-3 py-2 shadow"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Ulang
              </button>
            </div>
          </div>
        </div>
      ) : cameraOpen ? (
        <div className="w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden border border-[#DFD1C3] bg-stone-950 shadow-sm">
          <div className="aspect-square w-full overflow-hidden bg-stone-950">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`w-full h-full object-cover ${
                flipHorizontal ? "-scale-x-100" : ""
              }`}
            />
          </div>
          <div className="p-3 bg-[#2B1810] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={stopCamera}
              className="px-2.5 py-2 rounded-xl text-xs font-semibold text-[#E7D5C3] hover:text-white hover:bg-white/10 transition"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSnap}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#C8923B] hover:bg-[#B27E2E] text-white text-xs font-bold shadow transition"
            >
              <Camera className="w-4 h-4" />
              Jepret
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleFlip}
                className={`p-2 rounded-xl transition ${
                  flipHorizontal
                    ? "bg-[#C8923B] text-white"
                    : "text-[#E7D5C3] hover:text-white hover:bg-white/10"
                }`}
                title="Balik orientasi kamera (atasi mirror bawaan webcam)"
              >
                <FlipHorizontal2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => startCamera(facingMode === "user" ? "environment" : "user")}
                className="p-2 rounded-xl text-[#E7D5C3] hover:text-white hover:bg-white/10 transition"
                title="Ganti kamera depan/belakang"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#DFD1C3] bg-[#FAF5EF]/80 p-5 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F4ECE3] text-[#432818] flex items-center justify-center mx-auto">
            <Camera className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#2A1C14]">
              Ambil foto selfie sebagai bukti absen
            </p>
            <p className="text-xs text-[#78665A]">
              Foto otomatis diberi stempel waktu WIB & dikompres ringan agar hemat kuota.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => startCamera("user")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-semibold shadow-sm transition"
            >
              <Camera className="w-4 h-4" />
              Buka Kamera Langsung
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F4ECE3] text-[#3E2518] border border-[#DFD1C3] text-sm font-semibold transition"
            >
              <Upload className="w-4 h-4" />
              Kamera HP / Unggah
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
