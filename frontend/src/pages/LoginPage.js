import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { formatApiError } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(redirect);
    } catch (err) {
      setError(formatApiError(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-12" data-testid="login-page">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-xs tracking-[0.2em] uppercase font-mono text-[#0066FF] mb-2">Welcome Back</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-medium">Sign In</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border border-red-500/30 bg-red-500/10 text-red-500 text-sm px-4 py-3 rounded-sm" data-testid="login-error">
              {error}
            </div>
          )}

          <div>
            <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              data-testid="login-email-input"
              placeholder="you@example.com"
              required
              className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
            />
          </div>
          <div>
            <Label className="text-xs tracking-[0.15em] uppercase font-mono text-muted-foreground mb-1.5 block">Password</Label>
            <Input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              data-testid="login-password-input"
              placeholder="Enter password"
              required
              className="bg-card border-border/40 focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] rounded-sm"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            data-testid="auth-login-submit"
            className="w-full bg-[#0066FF] text-white hover:bg-[#1A75FF] hover:shadow-[0_0_15px_rgba(0,102,255,0.4)] rounded-sm font-medium h-11 transition-all duration-200"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground text-center mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#0066FF] hover:underline" data-testid="go-to-register-link">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
