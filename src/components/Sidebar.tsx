import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Image, Video, Music, Box, FolderOpen } from 'lucide-react';

interface SidebarProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isAuthenticated, onAuthRequest }) => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/', icon: Home, label: 'Home', color: 'text-gray-400' },
    { path: '/photo-editor', icon: Image, label: 'Photo Editor', color: 'text-purple-400' },
    { path: '/video-editor', icon: Video, label: 'Video Editor', color: 'text-blue-400' },
    { path: '/audio-editor', icon: Music, label: 'Audio Editor', color: 'text-green-400' },
    { path: '/3d-editor', icon: Box, label: '3D Editor', color: 'text-yellow-400' },
    { path: '/projects', icon: FolderOpen, label: 'Projects', color: 'text-orange-400' },
  ];

  const handleClick = (path: string) => {
    if (!isAuthenticated && path !== '/') {
      onAuthRequest();
      return;
    }
  };

  return (
    <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:block">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
          Tools
        </h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={(e) => {
                  if (!isAuthenticated && item.path !== '/') {
                    e.preventDefault();
                    handleClick(item.path);
                  }
                }}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-gray-700 shadow-lg' 
                    : 'hover:bg-gray-700/50'
                } ${!isAuthenticated && item.path !== '/' ? 'opacity-60' : ''}`}
              >
                <Icon className={`w-5 h-5 ${item.color}`} />
                <span className="text-sm font-medium">{item.label}</span>
                {!isAuthenticated && item.path !== '/' && (
                  <span className="ml-auto text-xs text-yellow-400">Pro</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;