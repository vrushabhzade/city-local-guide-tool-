import React, { useState } from 'react';
import Header from './Header';
import Breadcrumb from './Breadcrumb';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
  showBreadcrumb?: boolean;
  breadcrumbItems?: Array<{
    label: string;
    path?: string;
    icon?: string;
  }>;
  className?: string;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  showBreadcrumb = true, 
  breadcrumbItems,
  className = '' 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleOverlayClick = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`layout ${className}`}>
      <Header 
        onMenuToggle={handleMenuToggle} 
        isMobileMenuOpen={isMobileMenuOpen} 
      />
      
      {showBreadcrumb && (
        <Breadcrumb items={breadcrumbItems} />
      )}
      
      <main className="main-content">
        <div className="content-container">
          {children}
        </div>
      </main>
      
      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-overlay" 
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default Layout;