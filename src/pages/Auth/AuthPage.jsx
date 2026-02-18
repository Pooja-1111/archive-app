import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/AuthScreen.css';
import starNewIcon from '../../assets/star_new.png';
import { supabase } from '../../lib/supabase';

const AuthPage = ({ isAuthenticated }) => {
    const navigate = useNavigate();
    const [view, setView] = useState('GATEWAY'); // 'GATEWAY', 'EMAIL'
    const [isSignIn, setIsSignIn] = useState(false);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/desktop', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleBack = () => {
        setView('GATEWAY');
        setMessage(null);
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        console.log('[AuthPage] Attempting email login for:', email);

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: window.location.origin,
            },
        });

        if (error) {
            console.error('[AuthPage] OTP Login Error:', error);
            if (error.status === 429) {
                setMessage({ type: 'error', text: 'Too many attempts using this email. Please wait a minute.' });
            } else {
                setMessage({ type: 'error', text: error.message });
            }
        } else {
            console.log('[AuthPage] OTP Magic Link sent successfully');
            setMessage({ type: 'success', text: 'Check your email for the login link!' });
        }
        setLoading(false);
    };

    return (
        <div className="auth-overlay open">
            <div className="auth-background">
                <div className="gradient-sphere sphere-1"></div>
                <div className="gradient-sphere sphere-2"></div>
                <div className="gradient-sphere sphere-3"></div>
            </div>

            <div className="side-sheet">
                {view !== 'GATEWAY' && (
                    <button className="back-button" onClick={handleBack} aria-label="Back">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                )}

                <button className="close-button" onClick={() => navigate('/')} aria-label="Close">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="auth-content">
                    <div className="auth-header">
                        {view === 'GATEWAY' && <img src={starNewIcon} alt="" className="auth-star" />}
                        <h1 className="auth-title">{isSignIn ? 'Welcome back' : 'Welcome to Archive'}</h1>
                        <p className="auth-subtext">A quiet space for your memories.</p>
                    </div>

                    <div className="auth-actions">
                        {view === 'GATEWAY' && (
                            <>
                                <button className="auth-btn btn-primary" onClick={() => setView('EMAIL')}>
                                    {isSignIn ? 'Sign in' : 'Continue with Email'}
                                </button>
                            </>
                        )}

                        {view === 'EMAIL' && !message?.type?.includes('success') && (
                            <form onSubmit={handleEmailLogin} className="email-form">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="auth-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                />
                                <button className="auth-btn btn-primary" type="submit" disabled={loading}>
                                    {loading ? 'Sending link...' : 'Continue'}
                                </button>
                            </form>
                        )}

                        {message && message.type === 'success' && (
                            <div className="auth-message success" style={{ textAlign: 'center', margin: '1rem 0' }}>
                                <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Magic Link Sent! ✨</p>
                                <p style={{ fontSize: '0.95rem' }}>{message.text}</p>
                                <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>Check your email inbox.</p>
                            </div>
                        )}

                        {message && message.type === 'error' && (
                            <div className={`auth-message ${message.type}`}>
                                {message.text}
                            </div>
                        )}

                        <div
                            className="auth-footer-text"
                            onClick={() => setIsSignIn(!isSignIn)}
                            style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                        >
                            {isSignIn ? 'New to Archive? Sign up' : 'Already have an account? Sign in'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
