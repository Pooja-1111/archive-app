import React, { useState, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import '../styles/App.css';
import { supabase } from '../lib/supabase';
import Layout from '../layouts/Layout';
import AppRoutes from './routes';
import { NotebooksProvider } from '../context/NotebooksContext';

// Development Mode Flag - Set to true to bypass authentication
const DEV_MODE = true;

function App() {
  const [session, setSession] = useState(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(!DEV_MODE);

  useEffect(() => {
    if (DEV_MODE) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        handleSessionFound(session);
      } else if (!window.location.hash.includes('access_token')) {
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        await handleSessionFound(session);
      } else {
        setSession(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSessionFound = async (session) => {
    setSession(session);
    localStorage.setItem('hasSeenOnboarding', 'true');
    setHasSeenOnboarding(true);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="loading-screen" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#FDFBF7', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: 24, height: 24, border: '2px solid rgba(0,0,0,0.1)', borderTopColor: '#333', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ fontFamily: 'sans-serif', fontSize: '0.9rem', color: '#666' }}>Loading Archive...</p>
      </div>
    );
  }

  const isAuthenticated = DEV_MODE || !!session;

  return (
    <BrowserRouter>
      <div className="app-container">
        <Layout>
          <NotebooksProvider>
            <AppRoutes
              isAuthenticated={isAuthenticated}
            />
          </NotebooksProvider>
        </Layout>
      </div>
    </BrowserRouter>
  );
}

export default App;
