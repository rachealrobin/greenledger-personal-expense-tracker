import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Wallet } from 'lucide-react';
import Sidebar from './Sidebar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              className="brand-icon"
              style={{ width: '32px', height: '32px', borderRadius: '8px' }}
            >
              <Wallet size={17} />
            </div>
            <span className="brand-title" style={{ fontSize: '1rem' }}>
              GreenLedger
            </span>
          </div>

          <button
            type="button"
            className="menu-toggle-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
