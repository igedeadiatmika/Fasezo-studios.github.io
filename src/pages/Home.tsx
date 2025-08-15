import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, Video, Music, Box, Sparkles, Zap, Shield } from 'lucide-react';
import ParallaxSection from '../components/ParallaxSection';

interface HomeProps {
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

const Home: React.FC<HomeProps> = ({ isAuthenticated, onAuthRequest }) => {
  const features = [
    {
      icon: Camera,
      title: 'Photo Editor',
      description: 'Professional photo editing with advanced filters, effects, and tools',
      color: 'text-purple-400',
      gradient: 'from-purple-500 to-purple-700',
      path: '/photo-editor'
    },
    {
      icon: Video,
      title: 'Video Editor',
      description: 'Create stunning videos with transitions, effects, and timeline editing',
      color: 'text-blue-400',
      gradient: 'from-blue-500 to-blue-700',
      path: '/video-editor'
    },
    {
      icon: Music,
      title: 'Audio Editor',
      description: 'Compose and edit music with multi-track recording and effects',
      color: 'text-green-400',
      gradient: 'from-green-500 to-green-700',
      path: '/audio-editor'
    },
    {
      icon: Box,
      title: '3D Editor',
      description: 'Design and animate 3D models with professional rendering',
      color: 'text-yellow-400',
      gradient: 'from-yellow-500 to-yellow-700',
      path: '/3d-editor'
    }
  ];

  const handleFeatureClick = (path: string) => {
    if (!isAuthenticated) {
      onAuthRequest();
    }
  };

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <ParallaxSection className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-blue-900/20">
        <div className="text-center px-4 max-w-4xl mx-auto">
          <div className="mb-8 relative">
            <Sparkles className="w-16 h-16 mx-auto text-purple-400 mb-4 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent">
              Fasezo studios
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
              Professional media processing tools for creators. Edit photos, videos, audio, and create stunning 3D animations.
            </p>
            {!isAuthenticated && (
              <button
                onClick={onAuthRequest}
                className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full text-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <Zap className="w-5 h-5" />
                <span>Unlock All Features</span>
              </button>
            )}
          </div>
        </div>
      </ParallaxSection>

      {/* Features Section */}
      <ParallaxSection className="py-20 bg-gray-800/50" speed={0.3}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Professional Tools
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Everything you need to create stunning content, from photo editing to 3D animation
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={index}
                  to={feature.path}
                  onClick={(e) => {
                    if (!isAuthenticated) {
                      e.preventDefault();
                      handleFeatureClick(feature.path);
                    }
                  }}
                  className="group relative bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 hover:shadow-xl border border-gray-700 hover:border-purple-500/50"
                >
                  <div className="mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                  {!isAuthenticated && (
                    <div className="absolute top-4 right-4">
                      <Shield className="w-4 h-4 text-yellow-400" />
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </ParallaxSection>

      {/* Benefits Section */}
      <ParallaxSection className="py-20 bg-gradient-to-r from-gray-900 to-gray-800" speed={0.2}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            Why Choose Fasezo studios Pro?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-12 h-12 mx-auto bg-purple-600 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold">Lightning Fast</h3>
              <p className="text-gray-400">
                Optimized for performance with real-time processing
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 mx-auto bg-blue-600 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold">Secure & Private</h3>
              <p className="text-gray-400">
                All processing happens locally in your browser
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 mx-auto bg-green-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold">Professional Quality</h3>
              <p className="text-gray-400">
                Industry-standard tools and effects
              </p>
            </div>
          </div>
          <footer>
            <p className="text-gray-400 mb-5">&copy; Faseo Studio. All rights reserved.
              by igede adiatmika and team
            </p>
          </footer>
        </div>
      </ParallaxSection>
    </div>
  );
};

export default Home;