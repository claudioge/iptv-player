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
 * Simple VideoPlayer - reverted to working approach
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

    let streamUrl = item.stream_url;
    let fallbackUrl: string | null = null;
    
    console.log("🎬 VideoPlayer: Starting playback for:", {
      name: item.name,
      id: item.id,
      category_id: item.category_id,
      original_url: item.stream_url,
      fallback_url: (item as any).stream_url_m3u8,
    });
    
    // Early validation for empty URLs
    if (!item.stream_url || item.stream_url.trim() === '') {
      console.error("❌ Empty stream URL detected!");
      
      if ((item as any).stream_url_m3u8) {
        console.log("🔄 Using fallback m3u8 URL:", (item as any).stream_url_m3u8);
        streamUrl = (item as any).stream_url_m3u8;
      } else {
        setError("No valid stream URL available for this episode. Please try refreshing content.");
        setIsLoading(false);
        return;
      }
    }

    // Setup fallback URLs
    if ((item as any).stream_url_m3u8 && (
      streamUrl.includes("/live/") || 
      streamUrl.includes("action=get_live_streams")
    )) {
      console.log("📺 Live stream detected, using m3u8 fallback");
      streamUrl = (item as any).stream_url_m3u8;
    }
    
    if ((item as any).stream_url_m3u8 && streamUrl.includes("/series/")) {
      fallbackUrl = (item as any).stream_url_m3u8;
      console.log("🎭 Series episode detected, fallback URL prepared");
    }

    const isM3U8 = streamUrl.toLowerCase().includes(".m3u8");
    const isTS = streamUrl.toLowerCase().includes(".ts");
    const isLive = streamUrl.includes("action=get_live_streams") || streamUrl.includes("/live/");
    const isVOD = streamUrl.includes("/movie/") || streamUrl.includes("/series/");

    // Clean up previous instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const startNativePlayback = (url?: string) => {
      const playbackUrl = url || streamUrl;
      console.log("🎬 Starting native playback:", {
        url: playbackUrl,
        is_m3u8: playbackUrl.includes(".m3u8"),
        is_ts: playbackUrl.includes(".ts"),
        video_canPlayType_m3u8: video.canPlayType("application/vnd.apple.mpegurl"),
        video_canPlayType_mp4: video.canPlayType("video/mp4"),
      });
      
      if (!video) return;
      
      // Set video to allow redirects and cross-origin
      video.crossOrigin = "anonymous";
      video.playsInline = true;
      
      video.src = playbackUrl;
      video.load();

      const onCanPlay = () => {
        console.log("✅ Video can play:", playbackUrl);
        video.play().catch((err) => {
          console.error("❌ Native play failed:", err);
          setIsPlaying(false);
        });
        setIsLoading(false);
        video.removeEventListener("canplay", onCanPlay);
        video.removeEventListener("error", onError);
      };

      const onError = () => {
        console.error("❌ Native video error:", {
          url: playbackUrl,
          video_error: video.error,
          network_state: video.networkState,
          ready_state: video.readyState,
        });
        
        video.removeEventListener("canplay", onCanPlay);
        video.removeEventListener("error", onError);
        
        if (video.error?.code === 4) {
          console.log("❌ Format not supported");
          setError(`Video format not supported by your browser. URL: ${playbackUrl}`);
          setIsLoading(false);
          return;
        }
        
        // Try fallback for live streams
        if (fallbackUrl && playbackUrl !== fallbackUrl) {
          console.log("🔄 Live stream - trying m3u8 fallback");
          setTimeout(() => startNativePlayback(fallbackUrl), 2000);
          return;
        }
        
        // Special handling for series 551 errors
        if (playbackUrl.includes('/series/') && video.error?.message?.includes('551')) {
          console.log("❌ Series 551 error");
          setError("Series stream unavailable (551 error). This episode may be restricted or temporarily unavailable. Try refreshing content or selecting a different episode.");
          setIsLoading(false);
          return;
        }
        
        console.log("❌ All playback attempts failed");
        setError(`Unable to play video. URL: ${playbackUrl}`);
        setIsLoading(false);
      };

      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("error", onError);
    };

    // HLS.js approach
    if (Hls.isSupported() && (isM3U8 || (isLive && isTS))) {
      console.log("🎬 Using HLS.js for:", isM3U8 ? "M3U8" : isLive ? "Live stream" : "VOD");
      
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: isLive,
        backBufferLength: 90,
        maxBufferLength: 600,
        manifestLoadingMaxRetry: 3,
        levelLoadingMaxRetry: 3,
        fragLoadingTimeOut: 10000,
        manifestLoadingTimeOut: 8000,
        startLevel: -1,
      });

      hls.attachMedia(video);
      hlsRef.current = hls;

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        console.log("🎬 HLS attached, loading source:", streamUrl);
        hls.loadSource(streamUrl);
      });

      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("✅ HLS manifest parsed successfully");
        video.play().catch((err) => {
          console.error("❌ HLS play failed:", err);
          setIsPlaying(false);
        });
        setIsLoading(false);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        console.error("🚨 HLS Error:", {
          type: data.type,
          details: data.details,
          fatal: data.fatal,
          response: data.response,
          url: data.url,
        });
        
        if (data.fatal) {
          console.log("🔄 HLS failed, falling back to native");
          hls.destroy();
          hlsRef.current = null;
          startNativePlayback();
        }
      });
    } else {
      console.log("🎬 Using native progressive download playback");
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
      console.log("✅ Video started playing");
      setIsPlaying(true);
      setIsLoading(false);
    });
    video.addEventListener("waiting", () => {
      console.log("⏳ Video buffering");
      setIsLoading(true);
    });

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
      const time = (parseFloat(e.target.value) / 100) * videoRef.current.duration;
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