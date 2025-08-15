import React, { useState, useRef, useEffect } from 'react';
import { Upload, Play, Pause, Download, Volume2, Mic, Settings, Layers, Zap, Music, Headphones, Radio, Disc, RotateCcw, Copy, Scissors, Move, Plus, Trash2, Eye, EyeOff, Lock, Unlock, Grid, BarChart3, AudioWaveform as Waveform } from 'lucide-react';

interface AudioEditorProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

interface AudioTrack {
  id: string;
  name: string;
  type: 'audio' | 'midi' | 'instrument' | 'bus';
  clips: AudioClip[];
  volume: number;
  pan: number;
  muted: boolean;
  solo: boolean;
  armed: boolean;
  effects: AudioEffect[];
  sends: Send[];
  visible: boolean;
  height: number;
  color: string;
}

interface AudioClip {
  id: string;
  name: string;
  startTime: number;
  duration: number;
  fadeIn: number;
  fadeOut: number;
  gain: number;
  pitch: number;
  timeStretch: number;
}

interface AudioEffect {
  id: string;
  name: string;
  type: string;
  parameters: Record<string, number>;
  enabled: boolean;
  wet: number;
}

interface Send {
  id: string;
  destination: string;
  amount: number;
  enabled: boolean;
}

const AudioEditor: React.FC<AudioEditorProps> = ({ isAuthenticated, onAuthRequest }) => {
  const [audio, setAudio] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bpm, setBpm] = useState(120);
  const [timeSignature, setTimeSignature] = useState('4/4');
  const [selectedTool, setSelectedTool] = useState('select');
  const [activePanel, setActivePanel] = useState('mixer');
  const [zoom, setZoom] = useState(100);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [metronomeEnabled, setMetronomeEnabled] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [loopStart, setLoopStart] = useState(0);
  const [loopEnd, setLoopEnd] = useState(0);
  
  const [tracks, setTracks] = useState<AudioTrack[]>([
    { 
      id: '1', 
      name: 'Master', 
      type: 'bus', 
      clips: [], 
      volume: 0, 
      pan: 0, 
      muted: false, 
      solo: false, 
      armed: false, 
      effects: [], 
      sends: [], 
      visible: true, 
      height: 80,
      color: '#ef4444'
    },
    { 
      id: '2', 
      name: 'Audio 1', 
      type: 'audio', 
      clips: [], 
      volume: 0, 
      pan: 0, 
      muted: false, 
      solo: false, 
      armed: true, 
      effects: [], 
      sends: [], 
      visible: true, 
      height: 80,
      color: '#3b82f6'
    }
  ]);
  
  const [selectedTrack, setSelectedTrack] = useState('2');
  const [masterVolume, setMasterVolume] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tools = [
    { id: 'select', name: 'Select', icon: Move },
    { id: 'cut', name: 'Cut', icon: Scissors },
    { id: 'fade', name: 'Fade', icon: BarChart3 },
    { id: 'stretch', name: 'Time Stretch', icon: Waveform },
    { id: 'pitch', name: 'Pitch Shift', icon: Music },
    { id: 'normalize', name: 'Normalize', icon: BarChart3 }
  ];

  const instruments = [
    'Piano', 'Electric Piano', 'Organ', 'Guitar', 'Bass', 'Strings', 'Brass', 'Woodwinds',
    'Synth Lead', 'Synth Pad', 'Synth Bass', 'Drums', 'Percussion', 'Vocal', 'FX'
  ];

  const audioEffects = [
    { name: 'EQ', type: 'eq', icon: BarChart3 },
    { name: 'Compressor', type: 'compressor', icon: Disc },
    { name: 'Reverb', type: 'reverb', icon: Radio },
    { name: 'Delay', type: 'delay', icon: Headphones },
    { name: 'Chorus', type: 'chorus', icon: Waveform },
    { name: 'Distortion', type: 'distortion', icon: Zap },
    { name: 'Filter', type: 'filter', icon: Settings },
    { name: 'Limiter', type: 'limiter', icon: BarChart3 },
    { name: 'Gate', type: 'gate', icon: Grid },
    { name: 'Phaser', type: 'phaser', icon: Radio },
    { name: 'Flanger', type: 'flanger', icon: Waveform },
    { name: 'Bitcrusher', type: 'bitcrusher', icon: Zap }
  ];

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudio(url);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        setAudio(url);
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const addTrack = (type: AudioTrack['type']) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    const newTrack: AudioTrack = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${tracks.length}`,
      type,
      clips: [],
      volume: 0,
      pan: 0,
      muted: false,
      solo: false,
      armed: false,
      effects: [],
      sends: [],
      visible: true,
      height: 80,
      color: colors[tracks.length % colors.length]
    };
    setTracks([...tracks, newTrack]);
  };

  const deleteTrack = (id: string) => {
    if (tracks.length > 2) { // Keep master and at least one track
      setTracks(tracks.filter(t => t.id !== id));
      if (selectedTrack === id) {
        setSelectedTrack(tracks.find(t => t.id !== id)?.id || '2');
      }
    }
  };

  const addEffect = (trackId: string, effectType: string) => {
    const newEffect: AudioEffect = {
      id: Date.now().toString(),
      name: effectType,
      type: effectType,
      parameters: {},
      enabled: true,
      wet: 100
    };
    
    setTracks(tracks.map(track => 
      track.id === trackId 
        ? { ...track, effects: [...track.effects, newEffect] }
        : track
    ));
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const milliseconds = Math.floor((time % 1) * 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
  };

  const drawWaveform = () => {
    if (!canvasRef.current || !audio) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw waveform (simplified visualization)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    const centerY = canvas.height / 2;
    const amplitude = canvas.height * 0.3;
    
    for (let x = 0; x < canvas.width; x++) {
      const frequency = 0.02;
      const y = centerY + Math.sin(x * frequency + currentTime * 10) * amplitude * Math.random();
      
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
  };

  useEffect(() => {
    drawWaveform();
  }, [audio, currentTime]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-900/20 to-blue-900/20">
        <div className="text-center p-8 bg-gray-800 rounded-lg shadow-xl max-w-md">
          <Volume2 className="w-16 h-16 mx-auto mb-4 text-green-400" />
          <h2 className="text-2xl font-bold mb-4">Audio Editor Pro</h2>
          <p className="text-gray-400 mb-6">
            Create and edit music with professional audio tools, multi-track recording, and advanced effects.
          </p>
          <button
            onClick={onAuthRequest}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors"
          >
            Unlock Audio Editor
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
              className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">Import</span>
            </button>
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`flex items-center space-x-2 px-3 py-2 text-white rounded transition-colors ${
                isRecording 
                  ? 'bg-red-600 hover:bg-red-500 animate-pulse' 
                  : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span className="hidden md:inline">{isRecording ? 'Stop' : 'Record'}</span>
            </button>
            <button className="flex items-center space-x-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-500 transition-colors">
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Export</span>
            </button>
            <div className="h-6 w-px bg-gray-600 mx-2"></div>
            <button className="p-2 hover:bg-gray-700 rounded">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm">BPM:</span>
              <input
                type="number"
                value={bpm}
                onChange={(e) => setBpm(parseInt(e.target.value))}
                className="w-16 bg-gray-700 rounded px-2 py-1 text-sm"
                min="60"
                max="200"
              />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm">Time:</span>
              <select 
                value={timeSignature}
                onChange={(e) => setTimeSignature(e.target.value)}
                className="bg-gray-700 rounded px-2 py-1 text-sm"
              >
                <option value="4/4">4/4</option>
                <option value="3/4">3/4</option>
                <option value="2/4">2/4</option>
                <option value="6/8">6/8</option>
              </select>
            </div>
            <button
              onClick={() => setMetronomeEnabled(!metronomeEnabled)}
              className={`p-2 rounded ${metronomeEnabled ? 'bg-green-600' : 'hover:bg-gray-700'}`}
              title="Metronome"
            >
              <Music className="w-4 h-4" />
            </button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleAudioUpload}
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
                  selectedTool === tool.id ? 'bg-green-600' : ''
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
          {/* Waveform Display */}
          <div className="h-48 bg-gray-900 border-b border-gray-700 p-4">
            <div className="h-full bg-black rounded-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                width={800}
                height={160}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Transport Controls */}
          <div className="bg-gray-800 border-b border-gray-700 p-4">
            <div className="flex items-center justify-center space-x-4">
              <button className="p-2 hover:bg-gray-700 rounded">
                <RotateCcw className="w-5 h-5" />
              </button>
              <button
                onClick={togglePlay}
                disabled={!audio}
                className="p-3 bg-green-600 text-white rounded-full hover:bg-green-500 transition-colors disabled:opacity-50"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button className="p-2 hover:bg-gray-700 rounded">
                <Grid className="w-5 h-5" />
              </button>
              <div className="text-sm font-mono">
                {formatTime(currentTime)}
              </div>
            </div>
          </div>

          {/* Timeline/Sequencer */}
          <div className="flex-1 bg-gray-800 flex">
            {/* Track List */}
            <div className="w-64 bg-gray-700 border-r border-gray-600 flex flex-col">
              <div className="p-2 border-b border-gray-600 flex items-center justify-between">
                <span className="text-sm font-medium">Tracks</span>
                <div className="flex space-x-1">
                  <button
                    onClick={() => addTrack('audio')}
                    className="p-1 bg-gray-600 rounded hover:bg-gray-500"
                    title="Add Audio Track"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => addTrack('midi')}
                    className="p-1 bg-gray-600 rounded hover:bg-gray-500"
                    title="Add MIDI Track"
                  >
                    <Music className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {tracks.map((track) => (
                  <div
                    key={track.id}
                    className={`p-3 border-b border-gray-600 ${
                      selectedTrack === track.id ? 'bg-gray-600' : 'hover:bg-gray-650'
                    }`}
                    onClick={() => setSelectedTrack(track.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded"
                          style={{ backgroundColor: track.color }}
                        />
                        <span className="font-medium text-sm">{track.name}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = tracks.map(t => 
                              t.id === track.id ? { ...t, muted: !t.muted } : t
                            );
                            setTracks(updated);
                          }}
                          className={`p-1 rounded text-xs ${track.muted ? 'bg-red-600' : 'hover:bg-gray-500'}`}
                        >
                          M
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = tracks.map(t => 
                              t.id === track.id ? { ...t, solo: !t.solo } : t
                            );
                            setTracks(updated);
                          }}
                          className={`p-1 rounded text-xs ${track.solo ? 'bg-yellow-600' : 'hover:bg-gray-500'}`}
                        >
                          S
                        </button>
                        {track.id !== '1' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTrack(track.id);
                            }}
                            className="p-1 hover:bg-gray-500 rounded text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Volume Fader */}
                    <div className="flex items-center space-x-2">
                      <Volume2 className="w-4 h-4" />
                      <input
                        type="range"
                        min="-60"
                        max="12"
                        value={track.volume}
                        onChange={(e) => {
                          const updated = tracks.map(t => 
                            t.id === track.id ? { ...t, volume: parseInt(e.target.value) } : t
                          );
                          setTracks(updated);
                        }}
                        className="flex-1 accent-green-500"
                      />
                      <span className="text-xs w-8">{track.volume}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline Content */}
            <div className="flex-1 overflow-auto">
              <div className="h-full min-w-full">
                {/* Time Ruler */}
                <div className="h-8 bg-gray-600 border-b border-gray-500 sticky top-0 z-10">
                  {/* Time markers would go here */}
                </div>
                
                {/* Track Content */}
                {tracks.map((track) => (
                  <div
                    key={track.id}
                    className="border-b border-gray-600 relative"
                    style={{ height: track.height }}
                  >
                    {/* Track clips would be rendered here */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Panel Tabs */}
          <div className="flex border-b border-gray-700">
            {['mixer', 'effects', 'instruments', 'browser'].map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`flex-1 py-2 px-3 text-sm font-medium capitalize ${
                  activePanel === panel ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {panel}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Mixer Panel */}
            {activePanel === 'mixer' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-400">Mixer</h3>
                
                {/* Master Section */}
                <div className="bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium mb-3">Master</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Volume</label>
                      <input
                        type="range"
                        min="-60"
                        max="12"
                        value={masterVolume}
                        onChange={(e) => setMasterVolume(parseInt(e.target.value))}
                        className="w-full accent-green-500"
                      />
                      <span className="text-xs text-gray-400">{masterVolume} dB</span>
                    </div>
                  </div>
                </div>

                {/* Selected Track */}
                {selectedTrack && (
                  <div className="bg-gray-700 rounded-lg p-4">
                    <h4 className="font-medium mb-3">
                      {tracks.find(t => t.id === selectedTrack)?.name}
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm mb-1">Volume</label>
                        <input
                          type="range"
                          min="-60"
                          max="12"
                          value={tracks.find(t => t.id === selectedTrack)?.volume || 0}
                          onChange={(e) => {
                            const updated = tracks.map(t => 
                              t.id === selectedTrack ? { ...t, volume: parseInt(e.target.value) } : t
                            );
                            setTracks(updated);
                          }}
                          className="w-full accent-green-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Pan</label>
                        <input
                          type="range"
                          min="-100"
                          max="100"
                          value={tracks.find(t => t.id === selectedTrack)?.pan || 0}
                          onChange={(e) => {
                            const updated = tracks.map(t => 
                              t.id === selectedTrack ? { ...t, pan: parseInt(e.target.value) } : t
                            );
                            setTracks(updated);
                          }}
                          className="w-full accent-green-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Effects Panel */}
            {activePanel === 'effects' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-400">Effects</h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {audioEffects.map((effect) => {
                    const IconComponent = effect.icon;
                    return (
                      <button
                        key={effect.name}
                        onClick={() => selectedTrack && addEffect(selectedTrack, effect.type)}
                        className="p-3 bg-gray-700 rounded hover:bg-gray-600 transition-colors flex flex-col items-center space-y-1"
                      >
                        <IconComponent className="w-6 h-6" />
                        <span className="text-xs">{effect.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Effect Chain */}
                {selectedTrack && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Effect Chain</h4>
                    <div className="space-y-2">
                      {tracks.find(t => t.id === selectedTrack)?.effects.map((effect) => (
                        <div key={effect.id} className="bg-gray-700 rounded p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{effect.name}</span>
                            <button className="text-red-400 hover:text-red-300">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div>
                            <label className="block text-xs mb-1">Wet/Dry</label>
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={effect.wet}
                              className="w-full accent-green-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Instruments Panel */}
            {activePanel === 'instruments' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-400">Instruments</h3>
                
                <div className="space-y-2">
                  {instruments.map((instrument) => (
                    <button
                      key={instrument}
                      className="w-full p-3 bg-gray-700 rounded text-left hover:bg-gray-600 transition-colors"
                    >
                      {instrument}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Browser Panel */}
            {activePanel === 'browser' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-green-400">Browser</h3>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium mb-2">Samples</h4>
                    <div className="space-y-1">
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Drums</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Bass</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Synths</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Vocals</button>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Loops</h4>
                    <div className="space-y-1">
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Hip Hop</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Electronic</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Rock</button>
                      <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">Jazz</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hidden audio element */}
      {audio && (
        <audio
          ref={audioRef}
          src={audio}
          onTimeUpdate={() => {
            if (audioRef.current) {
              setCurrentTime(audioRef.current.currentTime);
            }
          }}
          onLoadedMetadata={() => {
            if (audioRef.current) {
              setDuration(audioRef.current.duration);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          style={{ display: 'none' }}
        />
      )}
    </div>
  );
};

export default AudioEditor;