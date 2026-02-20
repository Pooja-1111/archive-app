import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
    const navigate = useNavigate();

    const logout = async () => {
        await supabase.auth.signOut();
        // Redirect is often handled via onAuthStateChange in App.jsx,
        // but explicit navigation to /auth is safer here.
        navigate('/auth');
    };

    return {
        logout
    };
};
