import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';

export function LoginPage() {
  const { demoLogin, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/resumes';

  // Read error from query params if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const errorParam = params.get('error');
    if (errorParam) {
      if (errorParam === 'access_denied') {
        setErrorMsg('Google login access was denied or cancelled.');
      } else if (errorParam === 'oauth_callback_failed') {
        setErrorMsg('Failed to complete Google OAuth handshake.');
      } else {
        setErrorMsg(`Google Authentication error: ${errorParam}`);
      }
    }
  }, [location]);

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, from]);

  const handleGoogleLogin = () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    window.location.href = `${apiBaseUrl}/auth/google`;
  };

  const handleDemoLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      await demoLogin();
      navigate(from, { replace: true });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col space-y-2 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Welcome back</h2>
        <p className="text-sm text-muted-foreground">
          Sign in to manage and optimize your resumes.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md text-center">
          {errorMsg}
        </div>
      )}

      <button
        onClick={handleGoogleLogin}
        disabled={isLoggingIn || isLoading}
        className="w-full h-11 flex items-center justify-center rounded-md bg-accent text-white font-medium hover:opacity-90 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md cursor-pointer"
      >
        {isLoggingIn ? (
          <span className="flex items-center space-x-2">
            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Redirecting to Google...</span>
          </span>
        ) : (
          <span className="flex items-center space-x-2 justify-center">
            <svg className="w-5 h-5 bg-white rounded-full p-0.5 shrink-0" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.104C18.28 1.832 15.485 1 12.24 1 5.922 1 1 5.922 1 12s4.922 11 11.24 11c6.596 0 11.002-4.637 11.002-11.196 0-.756-.08-1.332-.178-1.815H12.24z"/>
            </svg>
            <span>Continue with Google</span>
          </span>
        )}
      </button>

      <div className="relative flex py-1 items-center">
        <div className="flex-grow border-t border-border"></div>
        <span className="flex-shrink mx-4 text-muted-foreground text-xs uppercase">or</span>
        <div className="flex-grow border-t border-border"></div>
      </div>

      <button
        onClick={handleDemoLogin}
        disabled={isLoggingIn || isLoading}
        className="w-full h-11 flex items-center justify-center rounded-md bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 border border-border focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md cursor-pointer"
        id="demo-login-btn"
      >
        <span>Continue as Demo User</span>
      </button>
    </div>
  );
}

export default LoginPage;
