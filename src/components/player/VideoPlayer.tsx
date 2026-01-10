import React, { useEffect, useRef, useState, useCallback } from "react";
import Hls from "hls.js";
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Loader2,
  AlertCircle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import { IptvItem } from "../../context/IptvContext";

interface VideoPlayerProps {
  item: IptvItem;
  onClose: () => void;
}

/**
 * Enhanced VideoPlayer Component
 * Supports Adaptive HLS streaming (hls.js) and direct Progressive Download (MP4/MKV).
 * Optimized for IPTV streams which often use .ts or .m3u8 containers.
 */
export function VideoPlayer({ item, onClose }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetControlsTimeout = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setError(null);
    setProgress(0);
    setDuration(0);

    const streamUrl = item.stream_url;
    const isM3U8 = streamUrl.toLowerCase().includes(".m3u8");
    const isTS = streamUrl.toLowerCase().includes(".ts");
    const isLive =
      streamUrl.includes("action=get_live_streams") ||
      streamUrl.includes("/live/");
    const isVOD =
      streamUrl.includes("/movie/") || streamUrl.includes("/series/");

    // Clean up previous instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const startNativePlayback = () => {
      if (!video) return;
      video.src = streamUrl;
      video.load();

      const onCanPlay = () => {
        video.play().catch(() => setIsPlaying(false));
        setIsLoading(false);
        video.removeEventListener("canplay", onCanPlay);
      };

      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("error", () => {
        if (!error) {
          setError(
            "The video format is not supported by your browser. This often happens with H.265/HEVC content on systems without hardware decoding support.",
          );
        }
        setIsLoading(false);
      });
    };

    // Use HLS.js for manifests or live streams (even if they end in .ts, hls.js can handle them if they are HLS)
    // For VOD .ts files, we also try HLS.js because most browsers don't support MPEG-TS natively.
    if ((isM3U8 || isTS || isLive) && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: isLive,
        backBufferLength: isVOD ? 300 : 90,
        maxBufferLength: isVOD ? 120 : 30,
        maxMaxBufferLength: isVOD ? 600 : 600,
        manifestLoadingMaxRetry: 15,
        levelLoadingMaxRetry: 15,
        fragLoadingMaxRetry: 15,
        startLevel: -1,
      });

      hls.attachMedia(video);
      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        hls.loadSource(streamUrl);
      });

      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => setIsPlaying(false));
        setIsLoading(false);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              console.error("Fatal HLS error, trying native fallback:", data);
              hls.destroy();
              hlsRef.current = null;
              startNativePlayback();
              break;
          }
        }
      });
    } else if (
      video.canPlayType("application/vnd.apple.mpegurl") &&
      (isM3U8 || isLive)
    ) {
      // Native HLS (Safari/iOS)
      video.src = streamUrl;
      video.addEventListener("loadedmetadata", () => {
        video.play().catch(() => setIsPlaying(false));
        setIsLoading(false);
      });
    } else {
      startNativePlayback();
    }

    const updateProgress = () => {
      if (video.duration) {
        setProgress((video.currentTime / video.duration) * 100);
        setDuration(video.duration);
      }
    };

    video.addEventListener("timeupdate", updateProgress);
    video.addEventListener("playing", () => {
      setIsPlaying(true);
      setIsLoading(false);
    });
    video.addEventListener("waiting", () => setIsLoading(true));

    return () => {
      if (hlsRef.current) hlsRef.current.destroy();
      video.removeEventListener("timeupdate", updateProgress);
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [item.stream_url]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current && videoRef.current.duration) {
      const time =
        (parseFloat(e.target.value) / 100) * videoRef.current.duration;
      videoRef.current.currentTime = time;
    }
  };

  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const toggleFullScreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current
        .requestFullscreen()
        .then(() => setIsFullScreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullScreen(false));
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return [h, m, s]
      .map((v) => (v < 10 ? "0" + v : v))
      .filter((v, i) => v !== "00" || i > 0)
      .join(":");
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden select-none"
      onMouseMove={resetControlsTimeout}
      onClick={resetControlsTimeout}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        playsInline
        crossOrigin="anonymous"
      />

      {isLoading && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
          <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
          <p className="text-white font-bold text-lg tracking-wider animate-pulse">
            BUFFERING...
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 p-8 text-center animate-in fade-in zoom-in-95 duration-300">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Playback Error</h2>
          <p className="text-muted-foreground mb-8 max-w-md leading-relaxed">
            {error}
          </p>
          <Button
            onClick={onClose}
            variant="secondary"
            size="lg"
            className="rounded-full px-8"
          >
            Return to Library
          </Button>
        </div>
      )}

      <div
        className={cn(
          "absolute inset-0 flex flex-col justify-between p-6 md:p-10 transition-opacity duration-700",
          showControls || !isPlaying
            ? "opacity-100 bg-gradient-to-t from-black/90 via-transparent to-black/70"
            : "opacity-0 pointer-events-none",
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 p-2 flex items-center justify-center overflow-hidden">
              <img
                src={item.logo}
                alt=""
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h3 className="text-white font-black text-xl md:text-2xl drop-shadow-lg">
                {item.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">
                  {duration > 0 ? "VOD" : "LIVE"}
                </span>
                <span className="text-white/40 text-[10px] font-bold uppercase tracking-tighter">
                  {item.category_id}
                </span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-full h-14 w-14 transition-all"
          >
            <X className="w-8 h-8" />
          </Button>
        </div>

        <div className="flex flex-col gap-6">
          {duration > 0 && (
            <div className="space-y-2 group/progress">
              <div className="flex justify-between text-xs font-bold text-white/60 mb-1 px-1">
                <span>{formatTime(videoRef.current?.currentTime || 0)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                className="w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-primary hover:h-2.5 transition-all"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-6 bg-black/40 backdrop-blur-2xl p-5 rounded-[2rem] border border-white/5 shadow-2xl">
            <div className="flex items-center gap-2 md:gap-6">
              <Button
                variant="ghost"
                size="icon"
                onClick={togglePlay}
                className="text-white hover:bg-white/10 h-12 w-12 rounded-full"
              >
                {isPlaying ? (
                  <Pause className="w-8 h-8 fill-current" />
                ) : (
                  <Play className="w-8 h-8 fill-current ml-1" />
                )}
              </Button>

              {duration > 0 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => skip(-10)}
                    className="text-white/60 hover:text-white h-10 w-10"
                  >
                    <SkipBack className="w-6 h-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => skip(10)}
                    className="text-white/60 hover:text-white h-10 w-10"
                  >
                    <SkipForward className="w-6 h-6" />
                  </Button>
                </>
              )}

              <div className="hidden md:flex items-center gap-4 ml-2 pl-6 border-l border-white/10">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const newMuted = !isMuted;
                    setIsMuted(newMuted);
                    if (videoRef.current) videoRef.current.muted = newMuted;
                  }}
                  className="text-white/70 hover:text-white"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-6 h-6" />
                  ) : (
                    <Volume2 className="w-6 h-6" />
                  )}
                </Button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    if (videoRef.current) {
                      videoRef.current.volume = v;
                      videoRef.current.muted = v === 0;
                    }
                  }}
                  className="w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:block px-3 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-black text-white/40 uppercase tracking-widest">
                Direct Stream v2.0
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleFullScreen}
                className="text-white/70 hover:text-white h-12 w-12"
              >
                {isFullScreen ? (
                  <Minimize className="w-6 h-6" />
                ) : (
                  <Maximize className="w-6 h-6" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
