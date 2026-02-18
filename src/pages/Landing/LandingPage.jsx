import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.png';
import '../../styles/IntroScreen.css'; // Assuming styles are there or in App.css

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-container">
            <div className="text-content">
                <img src={logoImg} alt="Archive" className="app-logo" />
                <p className="app-subtitle">A quiet space to collect memories.</p>
                <button className="cta-button" onClick={() => navigate('/auth')}>Enter Archive</button>
            </div>
        </div>
    );
};

export default LandingPage;
