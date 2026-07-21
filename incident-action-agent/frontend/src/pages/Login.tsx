import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SephoraLogo } from '../components/common/SephoraLogo';
import { useAppStore } from '../store/appStore';
import { Sparkles, AlertCircle } from 'lucide-react';
import { AuthService } from '../services/authService';

export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Skip authentication - direct login with default user
    const defaultUser = {
      id: 'demo-1',
      name: 'Karthik',
      email: 'saikarthik.mannava@sephora.com',
      avatar: null,
    };
    localStorage.setItem('spa_user', JSON.stringify(defaultUser));
    localStorage.setItem('spa_token', 'demo-token');
    setUser(defaultUser);

    // Force redirect to dashboard
    window.location.href = '/';
  };

  const handleOktaLogin = () => {
    AuthService.loginWithOkta();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sephora-black via-primary-900 to-sephora-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-accent-gold rounded-2xl mb-4">
            <SephoraLogo className="w-16 h-16" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">SPA</h1>
          <p className="text-primary-300 flex items-center justify-center space-x-2">
            <Sparkles className="w-4 h-4" />
            <span>Sephora Personal Assistant</span>
          </p>
        </div>

        {/* Login Form */}
        <div className="card p-8">
          <h2 className="text-2xl font-bold text-sephora-black mb-6">Welcome Back</h2>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="your.email@company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded border-primary-300" />
                <span className="text-primary-700">Remember me</span>
              </label>
              <a href="#" className="text-accent-gold hover:text-accent-light-gold">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-primary-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-primary-500">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOktaLogin}
              className="mt-4 w-full flex items-center justify-center px-4 py-3 border border-primary-300 rounded-lg shadow-sm bg-white text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
              </svg>
              Sign in with Okta
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-primary-600">
              Don't have an account?{' '}
              <a href="#" className="text-accent-gold hover:text-accent-light-gold font-medium">
                Contact your administrator
              </a>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-primary-400">
            Powered by Claude AI • Secure & Private
          </p>
        </div>
      </div>
    </div>
  );
};
