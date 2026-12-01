'use client';

import React, { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '../lib/AuthContext';
// import FirebaseConfigHelper from './FirebaseConfigHelper'; // Removed
// import FirebaseQuickFix from './FirebaseQuickFix'; // Removed

interface LoginButtonProps {
  className?: string;
}

export default function LoginButton({ className = '' }: LoginButtonProps) {
  const { signInWithGoogle, loading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  // Removed helper component states
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      setError(error.message);
      
      // Error handling simplified - no helper components
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={handleLogin}
          disabled={loading || isLoading}
          className={`
            flex items-center justify-center gap-1 sm:gap-2 
            px-2 py-1.5 sm:px-4 sm:py-2 
            bg-white border border-gray-300 rounded-md sm:rounded-lg 
            hover:bg-gray-50 hover:border-gray-400
            transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            text-xs sm:text-sm
            ${className}
          `}
        >
          <FcGoogle className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-gray-700 font-medium">
            <span className="hidden sm:inline">
              {isLoading || loading ? 'Đang đăng nhập...' : 'Đăng nhập với Google'}
            </span>
            <span className="sm:hidden">
              {isLoading || loading ? 'Đăng nhập...' : 'Đăng nhập'}
            </span>
          </span>
        </button>
        
        {/* Error display */}
        {error && (
          <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 z-10 max-w-sm">
            <div className="whitespace-pre-line">{error}</div>
          </div>
        )}
      </div>

      {/* Helper components removed */}
    </>
  );
}