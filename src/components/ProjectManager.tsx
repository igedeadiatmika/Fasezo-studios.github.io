import React, { useState, useEffect } from 'react';
import { FolderOpen, Plus, Trash2, Calendar, Image, Video, Music, Box } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  type: 'photo' | 'video' | 'audio' | '3d';
  createdAt: Date;
  lastModified: Date;
  thumbnail?: string;
}

interface ProjectManagerProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ isAuthenticated, onAuthRequest }) => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      loadProjects();
    }
  }, [isAuthenticated]);

  const loadProjects = () => {
    const savedProjects = localStorage.getItem('mediaToolsProjects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjects(parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        lastModified: new Date(p.lastModified)
      })));
    }
  };

  const saveProjects = (updatedProjects: Project[]) => {
    localStorage.setItem('mediaToolsProjects', JSON.stringify(updatedProjects));
    setProjects(updatedProjects);
  };

  const createProject = (type: Project['type']) => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Project`,
      type,
      createdAt: new Date(),
      lastModified: new Date()
    };
    
    const updatedProjects = [...projects, newProject];
    saveProjects(updatedProjects);
  };

  const deleteProject = (id: string) => {
    const updatedProjects = projects.filter(p => p.id !== id);
    saveProjects(updatedProjects);
  };

  const getTypeIcon = (type: Project['type']) => {
    switch (type) {
      case 'photo': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      case '3d': return Box;
    }
  };

  const getTypeColor = (type: Project['type']) => {
    switch (type) {
      case 'photo': return 'text-purple-400';
      case 'video': return 'text-blue-400';
      case 'audio': return 'text-green-400';
      case '3d': return 'text-yellow-400';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-900/20 to-purple-900/20">
        <div className="text-center p-8 bg-gray-800 rounded-lg shadow-xl max-w-md">
          <FolderOpen className="w-16 h-16 mx-auto mb-4 text-orange-400" />
          <h2 className="text-2xl font-bold mb-4">Project Manager</h2>
          <p className="text-gray-400 mb-6">
            Manage your creative projects with persistent storage and organization.
          </p>
          <button
            onClick={onAuthRequest}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-500 transition-colors"
          >
            Access Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-orange-400 mb-2">Project Manager</h1>
          <p className="text-gray-400">Manage and organize your creative projects</p>
        </div>

        {/* Create Project Buttons */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Create New Project</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => createProject('photo')}
              className="flex flex-col items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors border border-purple-500/30"
            >
              <Image className="w-8 h-8 text-purple-400 mb-2" />
              <span className="text-sm font-medium">Photo Project</span>
            </button>
            <button
              onClick={() => createProject('video')}
              className="flex flex-col items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors border border-blue-500/30"
            >
              <Video className="w-8 h-8 text-blue-400 mb-2" />
              <span className="text-sm font-medium">Video Project</span>
            </button>
            <button
              onClick={() => createProject('audio')}
              className="flex flex-col items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors border border-green-500/30"
            >
              <Music className="w-8 h-8 text-green-400 mb-2" />
              <span className="text-sm font-medium">Audio Project</span>
            </button>
            <button
              onClick={() => createProject('3d')}
              className="flex flex-col items-center p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors border border-yellow-500/30"
            >
              <Box className="w-8 h-8 text-yellow-400 mb-2" />
              <span className="text-sm font-medium">3D Project</span>
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Projects ({projects.length})</h2>
          {projects.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">No projects yet</p>
              <p className="text-sm">Create your first project to get started</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => {
                const IconComponent = getTypeIcon(project.type);
                return (
                  <div
                    key={project.id}
                    className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition-colors border border-gray-700 hover:border-gray-600"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <IconComponent className={`w-6 h-6 ${getTypeColor(project.type)}`} />
                        <span className="font-medium text-sm text-gray-300 uppercase tracking-wide">
                          {project.type}
                        </span>
                      </div>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-2 text-white truncate">
                      {project.name}
                    </h3>
                    
                    <div className="flex items-center text-sm text-gray-400 space-x-4">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Created {project.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-gray-700">
                      <p className="text-xs text-gray-500">
                        Last modified {project.lastModified.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectManager;