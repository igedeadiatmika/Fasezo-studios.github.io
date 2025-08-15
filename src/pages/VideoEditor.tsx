import React, { useState, useRef, useEffect } from 'react';
import { Upload, Play, Pause, Download, Scissors, Volume2, SkipBack, SkipForward, RotateCcw, Copy, Layers, Zap, Palette, Type, Music, Image, Video, Mic, Settings, Grid, Move, RotateCw, FlipHorizontal, FlipVertical, Crop, Eye, EyeOff, Lock, Unlock, Plus, Trash2 } from 'lucide-react';

interface VideoEditorProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

interface TimelineTrack {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'text' | 'image' | 'effect';
  clips: TimelineClip[];
  visible: boolean;
  locked: boolean;
  height: number;
}

interface TimelineClip {
  id: string;
  name: string;
  startTime: number;
  duration: number;
  trimStart: number;
  trimEnd: number;
  effects: Effect[];
  keyframes: Keyframe[];
}

interface Effect {
  id: string;
  name: string;
  type: string;
  parameters: Record<string, any>;
  enabled: boolean;
}

interface Keyframe {
  time: number;
  property: string;
  value: any;
  easing: string;
}

const VideoEditor: React.FC<VideoEditorProps> = ({ isAuthenticated, onAuthRequest }) => {
  const [video, setVideo] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedTool, setSelectedTool] = useState('select');
  const [activePanel, setActivePanel] = useState('media');
  const [zoom, setZoom] = useState(100);
  const [tracks, setTracks] = useState<TimelineTrack[]>([
    { id: '1', name: 'Video Track 1', type: 'video', clips: [], visible: true, locked: false, height: 80 },
    { id: '2', name: 'Audio Track 1', type: 'audio', clips: [], visible: true, locked: false, height: 60 },
    { id: '3', name: 'Text Track 1', type: 'text', clips: [], visible: true, locked: false, height: 60 }
  ]);
  const [selectedClip, setSelectedClip] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const tools = [
    { id: 'select', name: 'Select', icon: Move },
    { id: 'cut', name: 'Cut', icon: Scissors },
    { id: 'trim', name: 'Trim', icon: Crop },
    { id: 'text', name: 'Text', icon: Type },
    { id: 'transition', name: 'Transition', icon: Zap },
    { id: 'effect', name: 'Effect', icon: Palette },
    { id: 'keyframe', name: 'Keyframe', icon: Settings }
  ];

  const transitions = [
    'Fade', 'Dissolve', 'Wipe', 'Slide', 'Push', 'Iris', 'Radial', 'Zoom', 'Spin', 'Cube', 'Flip', 'Page Turn'
  ];

  const videoEffects = [
    'Blur', 'Sharpen', 'Glow', 'Drop Shadow', 'Bevel', 'Emboss', 'Noise', 'Pixelate', 'Mosaic', 'Mirror',
    'Kaleidoscope', 'Fisheye', 'Bulge', 'Twirl', 'Wave', 'Ripple', 'Lens Flare', 'Light Rays', 'Particles'
  ];

  const colorEffects = [
    'Color Correction', 'Color Grading', 'LUT', 'Curves', 'Levels', 'Hue/Saturation', 'Brightness/Contrast',
    'Exposure', 'Highlights/Shadows', 'Color Balance', 'Vibrance', 'Sepia', 'Black & White', 'Invert',
    'Posterize', 'Threshold', 'Channel Mixer', 'Color Replace', 'Chroma Key', 'Luma Key'
  ];

  const audioEffects = [
    'Normalize', 'Compressor', 'Limiter', 'EQ', 'Reverb', 'Echo', 'Delay', 'Chorus', 'Flanger', 'Phaser',
    'Distortion', 'Bitcrusher', 'Pitch Shift', 'Time Stretch', 'Noise Gate', 'De-esser', 'Auto-tune'
  ];

  const textAnimations = [
    'Fade In', 'Slide In', 'Scale In', 'Rotate In', 'Bounce In', 'Elastic In', 'Typewriter', 'Glitch',
    'Neon', 'Fire', 'Water', 'Smoke', 'Particle', 'Kinetic Typography', '3D Extrude', 'Perspective'
  ];

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideo(url);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    const frames = Math.floor((time % 1) * 30);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${frames.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${frames.toString().padStart(2, '0')}`;
  };

  const addTrack = (type: TimelineTrack['type']) => {
    const newTrack: TimelineTrack = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Track ${tracks.length + 1}`,
      type,
      clips: [],
      visible: true,
      locked: false,
      height: type === 'video' ? 80 : 60
    };
    setTracks([...tracks, newTrack]);
  };

  const deleteTrack = (id: string) => {
    if (tracks.length > 1) {
      setTracks(tracks.filter(t => t.id !== id));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-900/20 to-purple-900/20">
        <div className="text-center p-8 bg-gray-800 rounded-lg shadow-xl max-w-md">
          <Video className="w-16 h-16 mx-auto mb-4 text-blue-400" />
          <h2 className="text-2xl font-bold mb-4">Video Editor Pro</h2>
          <p className="text-gray-400 mb-6">
            Create stunning videos with professional editing tools, effects, and multi-track timeline.
          </p>
          <button
            onClick={onAuthRequest}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
          >
            Unlock Video Editor
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Top Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">Import</span>
            </button>
            <button className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition-colors">
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Export</span>
            </button>
            <div className="h-6 w-px bg-gray-600 mx-2"></div>
            <button className="p-2 hover:bg-gray-700 rounded">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-gray-700 rounded">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm">Speed:</span>
              <select 
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="bg-gray-700 rounded px-2 py-1 text-sm"
              >
                <option value={0.25}>0.25x</option>
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>
            </div>
            <div className="text-sm font-mono">
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleVideoUpload}
          className="hidden"
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Tools */}
        <div className="w-16 bg-gray-800 border-r border-gray-700 flex flex-col">
          {tools.map((tool) => {
            const IconComponent = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`p-3 hover:bg-gray-700 transition-colors border-b border-gray-700 ${
                  selectedTool === tool.id ? 'bg-blue-600' : ''
                }`}
                title={tool.name}
              >
                <IconComponent className="w-5 h-5" />
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Preview Area */}
          <div className="flex-1 bg-black flex items-center justify-center relative">
            {video ? (
              <div className="relative">
                <video
                  ref={videoRef}
                  src={video}
                  className="max-w-full max-h-full object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                
                {/* Overlay Controls */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
                  <button
                    onClick={togglePlay}
                    className="p-4 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                  >
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400">
                <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Import a video to start editing</p>
              </div>
            )}
          </div>

          {/* Playback Controls */}
          <div className="bg-gray-800 border-t border-gray-700 p-4">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <button className="p-2 hover:bg-gray-700 rounded">
                <SkipBack className="w-5 h-5" />
              </button>
              <button
                onClick={togglePlay}
                disabled={!video}
                className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-500 transition-colors disabled:opacity-50"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button className="p-2 hover:bg-gray-700 rounded">
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-gray-800 border-t border-gray-700 h-80 flex flex-col">
            <div className="flex items-center justify-between p-2 border-b border-gray-700">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Timeline</span>
                <button
                  onClick={() => addTrack('video')}
                  className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                  title="Add Video Track"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs">Zoom:</span>
                <input
                  type="range"
                  min="25"
                  max="400"
                  value={zoom}
                  onChange={(e) => setZoom(parseInt(e.target.value))}
                  className="w-20 accent-blue-500"
                />
                <span className="text-xs w-12">{zoom}%</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto">
              <div className="flex">
                {/* Track Headers */}
                <div className="w-40 bg-gray-700 border-r border-gray-600">
                  {tracks.map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center justify-between p-2 border-b border-gray-600"
                      style={{ height: track.height }}
                    >
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            const updated = tracks.map(t => 
                              t.id === track.id ? { ...t, visible: !t.visible } : t
                            );
                            setTracks(updated);
                          }}
                        >
                          {track.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => {
                            const updated = tracks.map(t => 
                              t.id === track.id ? { ...t, locked: !t.locked } : t
                            );
                            setTracks(updated);
                          }}
                        >
                          {track.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                        </button>
                        <span className="text-xs font-medium truncate">{track.name}</span>
                      </div>
                      <button
                        onClick={() => deleteTrack(track.id)}
                        className="p-1 hover:bg-gray-600 rounded text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                
                {/* Timeline Content */}
                <div className="flex-1 relative" ref={timelineRef}>
                  {/* Time Ruler */}
                  <div className="h-8 bg-gray-600 border-b border-gray-500 relative">
                    {Array.from({ length: Math.ceil(duration) }, (_, i) => (
                      <div
                        key={i}
                        className="absolute top-0 h-full border-l border-gray-400"
                        style={{ left: `${(i / duration) * 100}%` }}
                      >
                        <span className="absolute top-1 left-1 text-xs">{formatTime(i)}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Playhead */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 pointer-events-none"
                    style={{ left: `${(currentTime / duration) * 100}%` }}
                  />
                  
                  {/* Track Content */}
                  {tracks.map((track) => (
                    <div
                      key={track.id}
                      className="border-b border-gray-600 relative"
                      style={{ height: track.height }}
                    >
                      {track.clips.map((clip) => (
                        <div
                          key={clip.id}
                          className={`absolute top-1 bottom-1 bg-blue-600 rounded border-2 ${
                            selectedClip === clip.id ? 'border-yellow-400' : 'border-blue-700'
                          } cursor-pointer`}
                          style={{
                            left: `${(clip.startTime / duration) * 100}%`,
                            width: `${(clip.duration / duration) * 100}%`
                          }}
                          onClick={() => setSelectedClip(clip.id)}
                        >
                          <div className="p-1">
                            <div className="text-xs font-medium truncate">{clip.name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Panel Tabs */}
          <div className="flex border-b border-gray-700">
            {['media', 'effects', 'text', 'audio'].map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`flex-1 py-2 px-3 text-sm font-medium capitalize ${
                  activePanel === panel ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {panel}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Media Panel */}
            {activePanel === 'media' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-400">Media Library</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button className="aspect-video bg-gray-700 rounded flex items-center justify-center hover:bg-gray-600">
                    <Video className="w-8 h-8 text-gray-400" />
                  </button>
                  <button className="aspect-video bg-gray-700 rounded flex items-center justify-center hover:bg-gray-600">
                    <Image className="w-8 h-8 text-gray-400" />
                  </button>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Import Options</h4>
                  <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                    Import Video
                  </button>
                  <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                    Import Audio
                  </button>
                  <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                    Import Images
                  </button>
                  <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                    Record Screen
                  </button>
                </div>
              </div>
            )}

            {/* Effects Panel */}
            {activePanel === 'effects' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-400">Effects</h3>
                
                <div>
                  <h4 className="font-medium mb-2">Transitions</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {transitions.map((transition) => (
                      <button
                        key={transition}
                        className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600"
                      >
                        {transition}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Video Effects</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {videoEffects.slice(0, 8).map((effect) => (
                      <button
                        key={effect}
                        className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600"
                      >
                        {effect}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Color</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {colorEffects.slice(0, 8).map((effect) => (
                      <button
                        key={effect}
                        className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600"
                      >
                        {effect}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Text Panel */}
            {activePanel === 'text' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-400">Text & Titles</h3>
                
                <div>
                  <h4 className="font-medium mb-2">Text Presets</h4>
                  <div className="space-y-2">
                    <button className="w-full p-3 bg-gray-700 rounded text-left hover:bg-gray-600">
                      <div className="font-bold">Title</div>
                      <div className="text-xs text-gray-400">Large heading text</div>
                    </button>
                    <button className="w-full p-3 bg-gray-700 rounded text-left hover:bg-gray-600">
                      <div className="font-medium">Subtitle</div>
                      <div className="text-xs text-gray-400">Secondary text</div>
                    </button>
                    <button className="w-full p-3 bg-gray-700 rounded text-left hover:bg-gray-600">
                      <div>Lower Third</div>
                      <div className="text-xs text-gray-400">Name and title overlay</div>
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Animations</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {textAnimations.slice(0, 8).map((animation) => (
                      <button
                        key={animation}
                        className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600"
                      >
                        {animation}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Audio Panel */}
            {activePanel === 'audio' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-blue-400">Audio</h3>
                
                <div>
                  <h4 className="font-medium mb-2">Audio Effects</h4>
                  <div className="grid grid-cols-2 gap-1">
                    {audioEffects.slice(0, 8).map((effect) => (
                      <button
                        key={effect}
                        className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600"
                      >
                        {effect}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Music Library</h4>
                  <div className="space-y-2">
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600 flex items-center space-x-2">
                      <Music className="w-4 h-4" />
                      <span>Cinematic</span>
                    </button>
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600 flex items-center space-x-2">
                      <Music className="w-4 h-4" />
                      <span>Electronic</span>
                    </button>
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600 flex items-center space-x-2">
                      <Music className="w-4 h-4" />
                      <span>Ambient</span>
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Sound Effects</h4>
                  <div className="space-y-1">
                    <button className="w-full p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Whoosh</button>
                    <button className="w-full p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Pop</button>
                    <button className="w-full p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Glitch</button>
                    <button className="w-full p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Impact</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoEditor;