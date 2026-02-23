import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { identity, login, isInitializing, isLoggingIn } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-teal-600" />
          <p className="mt-4 text-sm text-muted-foreground">Loading Zeechat...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center space-y-8 px-4">
          <div className="space-y-4">
            <img 
              src="/assets/generated/zeechat-logo.dim_256x256.png" 
              alt="Zeechat" 
              className="mx-auto h-32 w-32 drop-shadow-lg"
            />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Welcome to Zeechat</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-md mx-auto">
              Connect with friends, share moments, and stay in touch with secure messaging
            </p>
          </div>
          <Button 
            onClick={login} 
            disabled={isLoggingIn}
            size="lg"
            className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Connecting...
              </>
            ) : (
              'Get Started'
            )}
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
