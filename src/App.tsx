import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import PhotoEditor from './pages/PhotoEditor';
import VideoEditor from './pages/VideoEditor';
import AudioEditor from './pages/AudioEditor';
import ThreeDEditor from './pages/ThreeDEditor';
import ProjectManager from './components/ProjectManager';
import AuthModal from './components/AuthModal';
import { ProjectProvider } from './context/ProjectContext';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Check if user was previously authenticated
    const authStatus = localStorage.getItem('mediaToolsAuth');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
    setShowAuthModal(false);
    localStorage.setItem('mediaToolsAuth', 'true');
  };

  const handleAuthRequest = () => {
    setShowAuthModal(true);
  };

  return (
    <ProjectProvider>
      <Router>
        <div className="min-h-screen bg-gray-900 text-white">
          <Routes>
            <Route path="/" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <Home isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
            <Route path="/photo-editor" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <PhotoEditor isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
            <Route path="/video-editor" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <VideoEditor isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
            <Route path="/audio-editor" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <AudioEditor isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
            <Route path="/3d-editor" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <ThreeDEditor isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
            <Route path="/projects" element={
              <Layout isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest}>
                <ProjectManager isAuthenticated={isAuthenticated} onAuthRequest={handleAuthRequest} />
              </Layout>
            } />
          </Routes>
          
          {showAuthModal && (
            <AuthModal 
              onSuccess={handleAuthSuccess} 
              onClose={() => setShowAuthModal(false)} 
            />
          )}
        </div>
      </Router>
    </ProjectProvider>
  );
}

export default App;