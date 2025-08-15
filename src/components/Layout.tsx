import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  isAuthenticated: boolean;
  onAuthRequest: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, isAuthenticated, onAuthRequest }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isAuthenticated={isAuthenticated} onAuthRequest={onAuthRequest} />
      <div className="flex flex-1">
        <Sidebar isAuthenticated={isAuthenticated} onAuthRequest={onAuthRequest} />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;