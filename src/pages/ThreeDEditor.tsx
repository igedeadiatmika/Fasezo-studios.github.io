import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, RotateCcw, Box, Lightbulb, Play, Pause, Settings, Layers, Zap, Palette, Move, RotateCw, Scale, Eye, EyeOff, Lock, Unlock, Plus, Trash2, Grid, Sun, Moon, Camera, Video, Image, Cpu, Gauge, Wind, Waves, Flame, Snowflake, Sparkles } from 'lucide-react';

interface ThreeDEditorProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

interface SceneObject {
  id: string;
  name: string;
  type: 'mesh' | 'light' | 'camera' | 'particle' | 'fluid' | 'cloth';
  visible: boolean;
  locked: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  material?: Material;
  animation?: Animation;
  physics?: PhysicsProperties;
}

interface Material {
  id: string;
  name: string;
  type: 'standard' | 'pbr' | 'toon' | 'glass' | 'metal' | 'emission';
  properties: Record<string, any>;
}

interface Animation {
  id: string;
  name: string;
  keyframes: Keyframe[];
  duration: number;
  loop: boolean;
}

interface Keyframe {
  time: number;
  property: string;
  value: any;
  easing: string;
}

interface PhysicsProperties {
  enabled: boolean;
  type: 'static' | 'dynamic' | 'kinematic';
  mass: number;
  friction: number;
  restitution: number;
}

const ThreeDEditor: React.FC<ThreeDEditorProps> = ({ isAuthenticated, onAuthRequest }) => {
  const [selectedTool, setSelectedTool] = useState('select');
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState('scene');
  const [viewMode, setViewMode] = useState('perspective');
  const [renderMode, setRenderMode] = useState('material');
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(120);
  const [fps, setFps] = useState(24);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  const [sceneObjects, setSceneObjects] = useState<SceneObject[]>([
    {
      id: '1',
      name: 'Cube',
      type: 'mesh',
      visible: true,
      locked: false,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      material: {
        id: 'm1',
        name: 'Default Material',
        type: 'standard',
        properties: { color: '#8B5CF6', metallic: 0.5, roughness: 0.5 }
      }
    }
  ]);
  
  const [cameraSettings, setCameraSettings] = useState({
    position: [5, 5, 5],
    target: [0, 0, 0],
    fov: 45,
    near: 0.1,
    far: 1000
  });
  
  const [lightingSettings, setLightingSettings] = useState({
    ambientIntensity: 0.3,
    directionalIntensity: 1.0,
    directionalPosition: [10, 10, 5],
    shadows: true,
    shadowQuality: 'high'
  });
  
  const [renderSettings, setRenderSettings] = useState({
    resolution: '1920x1080',
    quality: 'high',
    samples: 128,
    bounces: 8,
    denoising: true,
    motionBlur: false,
    depthOfField: false
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  const tools = [
    { id: 'select', name: 'Select', icon: Move },
    { id: 'move', name: 'Move', icon: Move },
    { id: 'rotate', name: 'Rotate', icon: RotateCw },
    { id: 'scale', name: 'Scale', icon: Scale },
    { id: 'extrude', name: 'Extrude', icon: Box },
    { id: 'knife', name: 'Knife', icon: Zap },
    { id: 'sculpt', name: 'Sculpt', icon: Palette }
  ];

  const primitives = [
    { name: 'Cube', icon: '⬛', type: 'cube' },
    { name: 'Sphere', icon: '⭕', type: 'sphere' },
    { name: 'Cylinder', icon: '🔴', type: 'cylinder' },
    { name: 'Plane', icon: '◻️', type: 'plane' },
    { name: 'Torus', icon: '🍩', type: 'torus' },
    { name: 'Cone', icon: '🔺', type: 'cone' },
    { name: 'Icosphere', icon: '⚽', type: 'icosphere' },
    { name: 'Monkey', icon: '🐵', type: 'suzanne' }
  ];

  const materials = [
    { name: 'Standard', type: 'standard', icon: Palette },
    { name: 'PBR', type: 'pbr', icon: Sparkles },
    { name: 'Glass', type: 'glass', icon: Eye },
    { name: 'Metal', type: 'metal', icon: Settings },
    { name: 'Emission', type: 'emission', icon: Lightbulb },
    { name: 'Toon', type: 'toon', icon: Palette }
  ];

  const effects = [
    { name: 'Particles', icon: Sparkles, type: 'particle' },
    { name: 'Fluid', icon: Waves, type: 'fluid' },
    { name: 'Smoke', icon: Wind, type: 'smoke' },
    { name: 'Fire', icon: Flame, type: 'fire' },
    { name: 'Snow', icon: Snowflake, type: 'snow' },
    { name: 'Cloth', icon: Layers, type: 'cloth' }
  ];

  const modifiers = [
    'Subdivision Surface', 'Mirror', 'Array', 'Bevel', 'Solidify', 'Wireframe',
    'Decimate', 'Remesh', 'Skin', 'Screw', 'Wave', 'Displace'
  ];

  const addObject = (type: string) => {
    const newObject: SceneObject = {
      id: Date.now().toString(),
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${sceneObjects.length + 1}`,
      type: 'mesh',
      visible: true,
      locked: false,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      material: {
        id: `m${Date.now()}`,
        name: 'Default Material',
        type: 'standard',
        properties: { color: '#8B5CF6', metallic: 0.5, roughness: 0.5 }
      }
    };
    setSceneObjects([...sceneObjects, newObject]);
    setSelectedObject(newObject.id);
  };

  const deleteObject = (id: string) => {
    setSceneObjects(sceneObjects.filter(obj => obj.id !== id));
    if (selectedObject === id) {
      setSelectedObject(null);
    }
  };

  const duplicateObject = (id: string) => {
    const original = sceneObjects.find(obj => obj.id === id);
    if (original) {
      const duplicate: SceneObject = {
        ...original,
        id: Date.now().toString(),
        name: `${original.name} Copy`,
        position: [original.position[0] + 2, original.position[1], original.position[2]]
      };
      setSceneObjects([...sceneObjects, duplicate]);
    }
  };

  const updateObjectProperty = (id: string, property: string, value: any) => {
    setSceneObjects(sceneObjects.map(obj => 
      obj.id === id ? { ...obj, [property]: value } : obj
    ));
  };

  const toggleAnimation = () => {
    setIsAnimating(!isAnimating);
    if (!isAnimating) {
      setCurrentFrame(0);
    }
  };

  const draw3DScene = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = renderMode === 'wireframe' ? '#000000' : '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    if (renderMode !== 'rendered') {
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 1;
      
      const gridSize = 40;
      for (let i = 0; i <= canvas.width; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      
      for (let i = 0; i <= canvas.height; i += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }
    }

    // Draw objects
    sceneObjects.forEach((obj, index) => {
      if (!obj.visible) return;

      const centerX = canvas.width / 2 + obj.position[0] * 20;
      const centerY = canvas.height / 2 - obj.position[1] * 20;
      const size = 60 * obj.scale[0];

      // Apply animation rotation
      const rotY = obj.rotation[1] + (isAnimating ? currentFrame * 3 : 0);
      const rotX = obj.rotation[0];

      ctx.save();
      ctx.translate(centerX, centerY);

      if (renderMode === 'wireframe') {
        // Wireframe mode
        ctx.strokeStyle = selectedObject === obj.id ? '#FFD700' : '#FFFFFF';
        ctx.lineWidth = selectedObject === obj.id ? 3 : 2;
        ctx.fillStyle = 'transparent';
      } else {
        // Solid/Material mode
        const material = obj.material;
        ctx.fillStyle = material?.properties.color || '#8B5CF6';
        ctx.strokeStyle = selectedObject === obj.id ? '#FFD700' : '#A855F7';
        ctx.lineWidth = selectedObject === obj.id ? 3 : 2;
      }

      // Draw 3D cube (isometric projection)
      const depth = 20;
      
      // Front face
      ctx.fillRect(-size/2, -size/2, size, size);
      ctx.strokeRect(-size/2, -size/2, size, size);

      // Top face
      if (renderMode !== 'wireframe') {
        ctx.fillStyle = material?.properties.color ? 
          `color-mix(in srgb, ${material.properties.color} 80%, white)` : '#A855F7';
      }
      ctx.beginPath();
      ctx.moveTo(-size/2, -size/2);
      ctx.lineTo(-size/2 + depth, -size/2 - depth);
      ctx.lineTo(size/2 + depth, -size/2 - depth);
      ctx.lineTo(size/2, -size/2);
      ctx.closePath();
      if (renderMode !== 'wireframe') ctx.fill();
      ctx.stroke();

      // Right face
      if (renderMode !== 'wireframe') {
        ctx.fillStyle = material?.properties.color ? 
          `color-mix(in srgb, ${material.properties.color} 60%, black)` : '#7C3AED';
      }
      ctx.beginPath();
      ctx.moveTo(size/2, -size/2);
      ctx.lineTo(size/2 + depth, -size/2 - depth);
      ctx.lineTo(size/2 + depth, size/2 - depth);
      ctx.lineTo(size/2, size/2);
      ctx.closePath();
      if (renderMode !== 'wireframe') ctx.fill();
      ctx.stroke();

      // Draw object name
      if (selectedObject === obj.id) {
        ctx.fillStyle = '#FFD700';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(obj.name, 0, size/2 + 20);
      }

      ctx.restore();
    });

    // Draw coordinate system
    if (renderMode !== 'rendered') {
      const origin = { x: 50, y: canvas.height - 50 };
      const axisLength = 30;
      
      // X axis (red)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(origin.x + axisLength, origin.y);
      ctx.stroke();
      
      // Y axis (green)
      ctx.strokeStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(origin.x, origin.y - axisLength);
      ctx.stroke();
      
      // Z axis (blue)
      ctx.strokeStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(origin.x - axisLength * 0.7, origin.y - axisLength * 0.7);
      ctx.stroke();
    }

    if (isAnimating) {
      setCurrentFrame(prev => (prev + playbackSpeed) % totalFrames);
      animationRef.current = requestAnimationFrame(draw3DScene);
    }
  };

  useEffect(() => {
    draw3DScene();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [sceneObjects, selectedObject, renderMode, isAnimating, currentFrame, playbackSpeed]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-yellow-900/20 to-purple-900/20">
        <div className="text-center p-8 bg-gray-800 rounded-lg shadow-xl max-w-md">
          <Box className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
          <h2 className="text-2xl font-bold mb-4">3D Editor Pro</h2>
          <p className="text-gray-400 mb-6">
            Create stunning 3D models, animations, and visual effects with professional tools for films, games, and design.
          </p>
          <button
            onClick={onAuthRequest}
            className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-500 transition-colors"
          >
            Unlock 3D Editor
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
            <button className="flex items-center space-x-2 px-3 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-500 transition-colors">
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
              <Camera className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm">View:</span>
              <select 
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                className="bg-gray-700 rounded px-2 py-1 text-sm"
              >
                <option value="perspective">Perspective</option>
                <option value="orthographic">Orthographic</option>
                <option value="front">Front</option>
                <option value="side">Side</option>
                <option value="top">Top</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm">Render:</span>
              <select 
                value={renderMode}
                onChange={(e) => setRenderMode(e.target.value)}
                className="bg-gray-700 rounded px-2 py-1 text-sm"
              >
                <option value="solid">Solid</option>
                <option value="material">Material</option>
                <option value="wireframe">Wireframe</option>
                <option value="rendered">Rendered</option>
              </select>
            </div>
          </div>
        </div>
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
                  selectedTool === tool.id ? 'bg-yellow-600' : ''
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
          {/* 3D Viewport */}
          <div className="flex-1 bg-gray-900 relative">
            <canvas
              ref={canvasRef}
              width={1200}
              height={800}
              className="w-full h-full cursor-crosshair"
              onClick={(e) => {
                // Handle object selection
                const rect = canvasRef.current?.getBoundingClientRect();
                if (rect) {
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  // Simple click detection for demo
                  const centerX = rect.width / 2;
                  const centerY = rect.height / 2;
                  if (Math.abs(x - centerX) < 60 && Math.abs(y - centerY) < 60) {
                    setSelectedObject(sceneObjects[0]?.id || null);
                  }
                }
              }}
            />
            
            {/* Viewport Overlay */}
            <div className="absolute top-4 left-4 bg-black/50 rounded p-2 text-sm">
              <div>Frame: {currentFrame}/{totalFrames}</div>
              <div>FPS: {fps}</div>
              <div>Objects: {sceneObjects.length}</div>
            </div>

            {/* Viewport Controls */}
            <div className="absolute top-4 right-4 flex flex-col space-y-2">
              <button
                onClick={toggleAnimation}
                className={`p-2 rounded ${isAnimating ? 'bg-red-600' : 'bg-green-600'} text-white`}
              >
                {isAnimating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button className="p-2 bg-gray-700 rounded hover:bg-gray-600">
                <Camera className="w-4 h-4" />
              </button>
              <button className="p-2 bg-gray-700 rounded hover:bg-gray-600">
                <Lightbulb className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div className="h-24 bg-gray-800 border-t border-gray-700 p-2">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleAnimation}
                  className={`p-1 rounded ${isAnimating ? 'bg-red-600' : 'bg-green-600'} text-white`}
                >
                  {isAnimating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <span className="text-sm">Frame: {currentFrame}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm">Speed:</span>
                <input
                  type="range"
                  min="0.1"
                  max="2"
                  step="0.1"
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                  className="w-20 accent-yellow-500"
                />
                <span className="text-sm w-8">{playbackSpeed}x</span>
              </div>
            </div>
            <div className="h-8 bg-gray-700 rounded relative overflow-hidden">
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-red-500"
                style={{ left: `${(currentFrame / totalFrames) * 100}%` }}
              />
              <input
                type="range"
                min="0"
                max={totalFrames}
                value={currentFrame}
                onChange={(e) => setCurrentFrame(parseInt(e.target.value))}
                className="w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
          {/* Panel Tabs */}
          <div className="flex border-b border-gray-700">
            {['scene', 'properties', 'materials', 'effects'].map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={`flex-1 py-2 px-3 text-sm font-medium capitalize ${
                  activePanel === panel ? 'bg-yellow-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {panel}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Scene Panel */}
            {activePanel === 'scene' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-yellow-400">Scene</h3>
                  <button
                    onClick={() => addObject('cube')}
                    className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Primitives */}
                <div>
                  <h4 className="font-medium mb-2">Add Primitive</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {primitives.map((primitive) => (
                      <button
                        key={primitive.name}
                        onClick={() => addObject(primitive.type)}
                        className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors text-center"
                        title={primitive.name}
                      >
                        <div className="text-lg">{primitive.icon}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scene Hierarchy */}
                <div>
                  <h4 className="font-medium mb-2">Objects</h4>
                  <div className="space-y-1">
                    {sceneObjects.map((obj) => (
                      <div
                        key={obj.id}
                        className={`flex items-center justify-between p-2 rounded cursor-pointer ${
                          selectedObject === obj.id ? 'bg-yellow-600/20 border border-yellow-600' : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                        onClick={() => setSelectedObject(obj.id)}
                      >
                        <div className="flex items-center space-x-2">
                          <Box className="w-4 h-4" />
                          <span className="text-sm">{obj.name}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateObjectProperty(obj.id, 'visible', !obj.visible);
                            }}
                            className="p-1 hover:bg-gray-500 rounded"
                          >
                            {obj.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateObject(obj.id);
                            }}
                            className="p-1 hover:bg-gray-500 rounded"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteObject(obj.id);
                            }}
                            className="p-1 hover:bg-gray-500 rounded text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Properties Panel */}
            {activePanel === 'properties' && selectedObject && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-400">Properties</h3>
                
                {(() => {
                  const obj = sceneObjects.find(o => o.id === selectedObject);
                  if (!obj) return null;
                  
                  return (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Name</label>
                        <input
                          type="text"
                          value={obj.name}
                          onChange={(e) => updateObjectProperty(obj.id, 'name', e.target.value)}
                          className="w-full p-2 bg-gray-700 rounded"
                        />
                      </div>

                      {/* Transform */}
                      <div>
                        <h4 className="font-medium mb-2">Transform</h4>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm mb-1">Position</label>
                            <div className="grid grid-cols-3 gap-1">
                              {['X', 'Y', 'Z'].map((axis, i) => (
                                <div key={axis}>
                                  <label className="block text-xs text-gray-400">{axis}</label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    value={obj.position[i]}
                                    onChange={(e) => {
                                      const newPos = [...obj.position] as [number, number, number];
                                      newPos[i] = parseFloat(e.target.value);
                                      updateObjectProperty(obj.id, 'position', newPos);
                                    }}
                                    className="w-full p-1 bg-gray-700 rounded text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm mb-1">Rotation</label>
                            <div className="grid grid-cols-3 gap-1">
                              {['X', 'Y', 'Z'].map((axis, i) => (
                                <div key={axis}>
                                  <label className="block text-xs text-gray-400">{axis}</label>
                                  <input
                                    type="number"
                                    step="1"
                                    value={obj.rotation[i]}
                                    onChange={(e) => {
                                      const newRot = [...obj.rotation] as [number, number, number];
                                      newRot[i] = parseFloat(e.target.value);
                                      updateObjectProperty(obj.id, 'rotation', newRot);
                                    }}
                                    className="w-full p-1 bg-gray-700 rounded text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm mb-1">Scale</label>
                            <div className="grid grid-cols-3 gap-1">
                              {['X', 'Y', 'Z'].map((axis, i) => (
                                <div key={axis}>
                                  <label className="block text-xs text-gray-400">{axis}</label>
                                  <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    value={obj.scale[i]}
                                    onChange={(e) => {
                                      const newScale = [...obj.scale] as [number, number, number];
                                      newScale[i] = parseFloat(e.target.value);
                                      updateObjectProperty(obj.id, 'scale', newScale);
                                    }}
                                    className="w-full p-1 bg-gray-700 rounded text-xs"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Modifiers */}
                      <div>
                        <h4 className="font-medium mb-2">Modifiers</h4>
                        <div className="space-y-1">
                          {modifiers.slice(0, 6).map((modifier) => (
                            <button
                              key={modifier}
                              className="w-full p-2 bg-gray-700 rounded text-sm hover:bg-gray-600 text-left"
                            >
                              + {modifier}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Materials Panel */}
            {activePanel === 'materials' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-400">Materials</h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {materials.map((material) => {
                    const IconComponent = material.icon;
                    return (
                      <button
                        key={material.name}
                        className="p-3 bg-gray-700 rounded hover:bg-gray-600 transition-colors flex flex-col items-center space-y-1"
                      >
                        <IconComponent className="w-6 h-6" />
                        <span className="text-xs">{material.name}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedObject && (
                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Material Properties</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm mb-1">Base Color</label>
                        <input
                          type="color"
                          value={sceneObjects.find(o => o.id === selectedObject)?.material?.properties.color || '#8B5CF6'}
                          onChange={(e) => {
                            const obj = sceneObjects.find(o => o.id === selectedObject);
                            if (obj?.material) {
                              const newMaterial = {
                                ...obj.material,
                                properties: { ...obj.material.properties, color: e.target.value }
                              };
                              updateObjectProperty(obj.id, 'material', newMaterial);
                            }
                          }}
                          className="w-full h-10 bg-gray-700 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Metallic</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          className="w-full accent-yellow-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Roughness</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          className="w-full accent-yellow-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Emission</label>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          step="0.1"
                          className="w-full accent-yellow-500"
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
                <h3 className="text-lg font-semibold text-yellow-400">Effects</h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {effects.map((effect) => {
                    const IconComponent = effect.icon;
                    return (
                      <button
                        key={effect.name}
                        className="p-3 bg-gray-700 rounded hover:bg-gray-600 transition-colors flex flex-col items-center space-y-1"
                      >
                        <IconComponent className="w-6 h-6" />
                        <span className="text-xs">{effect.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Lighting */}
                <div className="mt-6">
                  <h4 className="font-medium mb-3">Lighting</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Ambient Intensity</label>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={lightingSettings.ambientIntensity}
                        onChange={(e) => setLightingSettings(prev => ({
                          ...prev,
                          ambientIntensity: parseFloat(e.target.value)
                        }))}
                        className="w-full accent-yellow-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Directional Intensity</label>
                      <input
                        type="range"
                        min="0"
                        max="5"
                        step="0.1"
                        value={lightingSettings.directionalIntensity}
                        onChange={(e) => setLightingSettings(prev => ({
                          ...prev,
                          directionalIntensity: parseFloat(e.target.value)
                        }))}
                        className="w-full accent-yellow-500"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={lightingSettings.shadows}
                        onChange={(e) => setLightingSettings(prev => ({
                          ...prev,
                          shadows: e.target.checked
                        }))}
                        className="accent-yellow-500"
                      />
                      <label className="text-sm">Enable Shadows</label>
                    </div>
                  </div>
                </div>

                {/* Render Settings */}
                <div className="mt-6">
                  <h4 className="font-medium mb-3">Render Settings</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm mb-1">Resolution</label>
                      <select
                        value={renderSettings.resolution}
                        onChange={(e) => setRenderSettings(prev => ({
                          ...prev,
                          resolution: e.target.value
                        }))}
                        className="w-full p-2 bg-gray-700 rounded"
                      >
                        <option value="1920x1080">1920x1080 (Full HD)</option>
                        <option value="2560x1440">2560x1440 (2K)</option>
                        <option value="3840x2160">3840x2160 (4K)</option>
                        <option value="7680x4320">7680x4320 (8K)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Quality</label>
                      <select
                        value={renderSettings.quality}
                        onChange={(e) => setRenderSettings(prev => ({
                          ...prev,
                          quality: e.target.value
                        }))}
                        className="w-full p-2 bg-gray-700 rounded"
                      >
                        <option value="preview">Preview</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="ultra">Ultra</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm mb-1">Samples: {renderSettings.samples}</label>
                      <input
                        type="range"
                        min="16"
                        max="512"
                        value={renderSettings.samples}
                        onChange={(e) => setRenderSettings(prev => ({
                          ...prev,
                          samples: parseInt(e.target.value)
                        }))}
                        className="w-full accent-yellow-500"
                      />
                    </div>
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

export default ThreeDEditor;