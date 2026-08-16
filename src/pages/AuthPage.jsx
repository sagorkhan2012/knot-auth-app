import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConstellationHero from '../components/ConstellationHero';
import AuthCard from '../components/AuthCard';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect directly to dashboard
  useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  return (
    <div className="knot-auth-wrapper container-fluid p-0">
      <div className="row g-0 min-vh-100 w-100">
        {/* Left Editorial & Constellation Pane */}
        <ConstellationHero />

        {/* Right Form Card Pane */}
        <AuthCard />
      </div>
    </div>
  );
};

export default AuthPage;
