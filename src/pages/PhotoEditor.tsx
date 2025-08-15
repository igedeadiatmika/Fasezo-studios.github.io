import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, RotateCcw, Crop, Palette, Sparkles, Layers, Eye, Move, RotateCw, FlipHorizontal, FlipVertical, Scissors, Copy, Trash2, ZoomIn, ZoomOut, Grid, Sun, Moon, Contrast, Droplets, Wind, Zap, Star, Heart, Circle, Square, Triangle } from 'lucide-react';

interface PhotoEditorProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

interface Layer {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  blendMode: string;
  type: 'image' | 'text' | 'shape' | 'adjustment';
}

const PhotoEditor: React.FC<PhotoEditorProps> = ({ isAuthenticated, onAuthRequest }) => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState('select');
  const [layers, setLayers] = useState<Layer[]>([
    { id: '1', name: 'Background', visible: true, opacity: 100, blendMode: 'normal', type: 'image' }
  ]);
  const [selectedLayer, setSelectedLayer] = useState('1');
  const [zoom, setZoom] = useState(100);
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    blur: 0,
    sharpen: 0,
    noise: 0,
    vignette: 0,
    temperature: 0,
    tint: 0,
    highlights: 0,
    shadows: 0,
    clarity: 0,
    vibrance: 0,
    exposure: 0
  });
  const [adjustments, setAdjustments] = useState({
    curves: { red: [], green: [], blue: [], rgb: [] },
    levels: { input: [0, 1, 255], output: [0, 255] },
    colorBalance: { shadows: [0, 0, 0], midtones: [0, 0, 0], highlights: [0, 0, 0] }
  });
  const [activePanel, setActivePanel] = useState('tools');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tools = [
    { id: 'select', name: 'Select', icon: Move },
    { id: 'crop', name: 'Crop', icon: Crop },
    { id: 'brush', name: 'Brush', icon: Palette },
    { id: 'eraser', name: 'Eraser', icon: Scissors },
    { id: 'clone', name: 'Clone', icon: Copy },
    { id: 'heal', name: 'Healing', icon: Sparkles },
    { id: 'dodge', name: 'Dodge', icon: Sun },
    { id: 'burn', name: 'Burn', icon: Moon },
    { id: 'blur', name: 'Blur', icon: Droplets },
    { id: 'sharpen', name: 'Sharpen', icon: Zap },
    { id: 'text', name: 'Text', icon: 'T' },
    { id: 'shape', name: 'Shape', icon: Circle }
  ];

  const presets = [
    { name: 'Vintage', filters: { brightness: 110, contrast: 120, saturation: 80, temperature: 10, vignette: 30 } },
    { name: 'Dramatic', filters: { contrast: 140, clarity: 50, shadows: -30, highlights: -20 } },
    { name: 'Portrait', filters: { brightness: 105, shadows: 20, highlights: -10, vibrance: 15 } },
    { name: 'Landscape', filters: { vibrance: 25, clarity: 30, saturation: 110 } },
    { name: 'B&W', filters: { saturation: 0, contrast: 120, clarity: 20 } },
    { name: 'Cinematic', filters: { temperature: -5, tint: 5, shadows: -20, highlights: -15 } }
  ];

  const blendModes = ['normal', 'multiply', 'screen', 'overlay', 'soft-light', 'hard-light', 'color-dodge', 'color-burn', 'darken', 'lighten', 'difference', 'exclusion'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const applyFilters = () => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx.filter = `
        brightness(${filters.brightness}%) 
        contrast(${filters.contrast}%) 
        saturate(${filters.saturation}%) 
        hue-rotate(${filters.hue}deg) 
        blur(${filters.blur}px)
        sepia(${filters.temperature > 0 ? filters.temperature : 0}%)
      `;
      
      ctx.drawImage(img, 0, 0);
    };
    img.src = image;
  };

  const addLayer = (type: Layer['type']) => {
    const newLayer: Layer = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Layer`,
      visible: true,
      opacity: 100,
      blendMode: 'normal',
      type
    };
    setLayers([...layers, newLayer]);
    setSelectedLayer(newLayer.id);
  };

  const deleteLayer = (id: string) => {
    if (layers.length > 1) {
      setLayers(layers.filter(l => l.id !== id));
      if (selectedLayer === id) {
        setSelectedLayer(layers[0].id);
      }
    }
  };

  const applyPreset = (preset: any) => {
    setFilters(prev => ({ ...prev, ...preset.filters }));
  };

  useEffect(() => {
    applyFilters();
  }, [filters, image]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-900/20 to-blue-900/20">
        <div className="text-center p-8 bg-gray-800 rounded-lg shadow-xl max-w-md">
          <Palette className="w-16 h-16 mx-auto mb-4 text-purple-400" />
          <h2 className="text-2xl font-bold mb-4">Photo Editor Pro</h2>
          <p className="text-gray-400 mb-6">
            Access professional photo editing tools with advanced filters, layers, and effects.
          </p>
          <button
            onClick={onAuthRequest}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition-colors"
          >
            Unlock Photo Editor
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
              className="flex items-center space-x-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-500 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">Open</span>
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
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <button onClick={() => setZoom(Math.max(25, zoom - 25))} className="p-1 hover:bg-gray-700 rounded">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-sm w-12 text-center">{zoom}%</span>
              <button onClick={() => setZoom(Math.min(400, zoom + 25))} className="p-1 hover:bg-gray-700 rounded">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Tools */}
        <div className="w-16 bg-gray-800 border-r border-gray-700 flex flex-col">
          {tools.map((tool) => {
            const IconComponent = typeof tool.icon === 'string' ? () => <span className="text-lg font-bold">{tool.icon}</span> : tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => setSelectedTool(tool.id)}
                className={`p-3 hover:bg-gray-700 transition-colors border-b border-gray-700 ${
                  selectedTool === tool.id ? 'bg-purple-600' : ''
                }`}
                title={tool.name}
              >
                <IconComponent className="w-5 h-5" />
              </button>
            );
          })}
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 bg-gray-900 flex items-center justify-center p-4 overflow-auto">
          {image ? (
            <div className="relative" style={{ transform: `scale(${zoom / 100})` }}>
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto rounded-lg shadow-lg border border-gray-600"
                style={{ maxHeight: '80vh' }}
              />
              <div className="absolute inset-0 pointer-events-none">
                <Grid className="w-full h-full opacity-10" />
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">Upload an image to start editing</p>
            </div>
          )}
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Panel Tabs */}
          <div className="flex border-b border-gray-700">
            {['tools', 'layers', 'adjustments', 'presets'].map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`flex-1 py-2 px-3 text-sm font-medium capitalize ${
                  activePanel === panel ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {panel}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Tools Panel */}
            {activePanel === 'tools' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-purple-400">Tool Properties</h3>
                {selectedTool === 'brush' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-2">Brush Size</label>
                      <input type="range" min="1" max="100" className="w-full accent-purple-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Hardness</label>
                      <input type="range" min="0" max="100" className="w-full accent-purple-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Opacity</label>
                      <input type="range" min="0" max="100" className="w-full accent-purple-500" />
                    </div>
                  </div>
                )}
                {selectedTool === 'text' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-2">Font Family</label>
                      <select className="w-full p-2 bg-gray-700 rounded">
                        <option>Arial</option>
                        <option>Helvetica</option>
                        <option>Times New Roman</option>
                        <option>Georgia</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Font Size</label>
                      <input type="number" min="8" max="200" className="w-full p-2 bg-gray-700 rounded" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Layers Panel */}
            {activePanel === 'layers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-purple-400">Layers</h3>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => addLayer('image')}
                      className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                      title="Add Image Layer"
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => addLayer('text')}
                      className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                      title="Add Text Layer"
                    >
                      <span className="text-xs font-bold">T</span>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {layers.map((layer) => (
                    <div
                      key={layer.id}
                      className={`p-3 rounded border ${
                        selectedLayer === layer.id ? 'border-purple-500 bg-purple-900/20' : 'border-gray-600 bg-gray-700'
                      }`}
                      onClick={() => setSelectedLayer(layer.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{layer.name}</span>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => {
                              const updated = layers.map(l => 
                                l.id === layer.id ? { ...l, visible: !l.visible } : l
                              );
                              setLayers(updated);
                            }}
                            className="p-1 hover:bg-gray-600 rounded"
                          >
                            <Eye className={`w-4 h-4 ${layer.visible ? 'text-white' : 'text-gray-500'}`} />
                          </button>
                          <button
                            onClick={() => deleteLayer(layer.id)}
                            className="p-1 hover:bg-gray-600 rounded text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs mb-1">Opacity</label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={layer.opacity}
                            onChange={(e) => {
                              const updated = layers.map(l => 
                                l.id === layer.id ? { ...l, opacity: parseInt(e.target.value) } : l
                              );
                              setLayers(updated);
                            }}
                            className="w-full accent-purple-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs mb-1">Blend Mode</label>
                          <select
                            value={layer.blendMode}
                            onChange={(e) => {
                              const updated = layers.map(l => 
                                l.id === layer.id ? { ...l, blendMode: e.target.value } : l
                              );
                              setLayers(updated);
                            }}
                            className="w-full p-1 bg-gray-600 rounded text-xs"
                          >
                            {blendModes.map(mode => (
                              <option key={mode} value={mode}>{mode}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Adjustments Panel */}
            {activePanel === 'adjustments' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-purple-400">Adjustments</h3>
                
                {/* Basic Adjustments */}
                <div className="space-y-3">
                  {Object.entries(filters).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium mb-1 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <input
                        type="range"
                        min={key === 'hue' ? -180 : key.includes('temperature') || key.includes('tint') ? -100 : 0}
                        max={key === 'hue' ? 180 : key.includes('temperature') || key.includes('tint') ? 100 : 200}
                        value={value}
                        onChange={(e) => setFilters(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                        className="w-full accent-purple-500"
                      />
                      <span className="text-xs text-gray-400">
                        {value}{key === 'hue' ? '°' : key.includes('blur') || key.includes('sharpen') ? 'px' : '%'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Advanced Controls */}
                <div className="pt-4 border-t border-gray-700">
                  <h4 className="font-medium mb-3">Advanced</h4>
                  <div className="space-y-2">
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                      Curves
                    </button>
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                      Levels
                    </button>
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                      Color Balance
                    </button>
                    <button className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600">
                      HSL/Color Range
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Presets Panel */}
            {activePanel === 'presets' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-purple-400">Presets</h3>
                <div className="grid grid-cols-2 gap-2">
                  {presets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="p-3 bg-gray-700 rounded hover:bg-gray-600 transition-colors text-sm font-medium"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
                
                <div className="pt-4 border-t border-gray-700">
                  <h4 className="font-medium mb-3">Creative Effects</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Orton Effect</button>
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Cross Process</button>
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Split Toning</button>
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Color Grading</button>
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">Film Emulation</button>
                    <button className="p-2 bg-gray-700 rounded text-xs hover:bg-gray-600">HDR Look</button>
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

export default PhotoEditor;