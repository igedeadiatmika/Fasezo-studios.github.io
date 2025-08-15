import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Settings, User } from 'lucide-react';

interface NavbarProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, onAuthRequest }) => {
  return (
    <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <Camera className="w-8 h-8 text-purple-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            Fasezo studios
          </span>
        </Link>
        
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/photo-editor" className="hover:text-purple-400 transition-colors">
              Photo Editor
            </Link>
            <Link to="/video-editor" className="hover:text-blue-400 transition-colors">
              Video Editor
            </Link>
            <Link to="/audio-editor" className="hover:text-green-400 transition-colors">
              Audio Editor
            </Link>
            <Link to="/3d-editor" className="hover:text-yellow-400 transition-colors">
              3D Editor
            </Link>
          </div>
          
          <div className="flex items-center space-x-2">
            {isAuthenticated ? (
              <span className="flex items-center space-x-1 text-green-400">
                <User className="w-4 h-4" />
                <span className="text-sm">Pro</span>
              </span>
            ) : (
              <button 
                onClick={onAuthRequest}
                className="flex items-center space-x-1 text-gray-400 hover:text-white transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span className="text-sm">Unlock Pro</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;