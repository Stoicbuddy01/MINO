import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@hooks/useAuth';
import { AlertCircle, Loader2, ArrowRight } from 'lucide-react';

export function LoginPage() {
  const { demoLogin, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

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
        setErrorMsg(`Authentication error: ${errorParam}`);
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
    const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';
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
    <div className="flex flex-col space-y-7 animate-in fade-in duration-500">
      <div className="flex flex-col space-y-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-foreground font-heading">Welcome back</h2>
        <p className="text-sm text-muted-foreground font-medium">
          Access your intelligent career workspace
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span className="font-medium leading-relaxed">{errorMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        <button
          onClick={handleGoogleLogin}
          disabled={isLoggingIn || isLoading}
          className="w-full h-12 flex items-center justify-center gap-3 rounded-xl bg-background border border-border text-foreground font-bold hover:bg-surface-elevated hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 group"
        >
          {isLoggingIn ? (
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          ) : (
            <>
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.104C18.28 1.832 15.485 1 12.24 1 5.922 1 1 5.922 1 12s4.922 11 11.24 11c6.596 0 11.002-4.637 11.002-11.196 0-.756-.08-1.332-.178-1.815H12.24z" />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-muted-foreground text-[10px] font-bold tracking-widest uppercase">or</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        <button
          onClick={handleDemoLogin}
          disabled={isLoggingIn || isLoading}
          className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 hover:shadow-lg hover:shadow-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 group"
        >
          <span>Continue as Demo User</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
