/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { Home } from './pages/Home';
import { Properties } from './pages/Properties';
import { PropertyDetails } from './pages/PropertyDetails';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Auth } from './pages/Auth';
import { AgentLogin } from './pages/AgentLogin';
import { AgentRegister } from './pages/AgentRegister';
import { UserDashboard } from './pages/UserDashboard';
import { AgentDashboard } from './pages/AgentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { NotFound } from './pages/NotFound';
import { AgentProtectedRoute } from './components/AgentProtectedRoute';

export default function App() {
  return (
    <AppProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50/20 text-gray-800">
          {/* Global Sticky Navigation */}
          <Navbar />
          
          {/* Main Routing Stage */}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/buy" element={<Properties />} />
              <Route path="/rent" element={<Properties />} />
              <Route path="/properties/:id" element={<PropertyDetails />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/agent-login" element={<AgentLogin />} />
              <Route path="/agent-register" element={<AgentRegister />} />
              <Route path="/profile" element={<UserDashboard />} />
              <Route path="/user-dashboard" element={<UserDashboard />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/agent/dashboard" element={<AgentProtectedRoute><AgentDashboard /></AgentProtectedRoute>} />
              <Route path="/agent/*" element={<AgentProtectedRoute><AgentDashboard /></AgentProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          {/* Global Modern Footer */}
          <Footer />
        </div>
      </Router>
    </AppProvider>
  );
}

