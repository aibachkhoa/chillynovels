'use client';
import { useState } from 'react';
import { AlertTriangle, X, Settings, ExternalLink } from 'lucide-react';

export default function FirebaseWarning() {
  const [dismissed, setDismissed] = useState(false);

  // Check if Firebase is properly configured
  const isConfigured = 
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'your_api_key_here' &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== 'your_project_id';

  if (isConfigured || dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-4 px-6 relative">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <AlertTriangle className="w-6 h-6 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-lg">⚠️ Firebase chưa được cấu hình</h3>
            <p className="text-sm text-red-100">
              Tính năng đăng nhập Google sẽ không hoạt động. Cần cấu hình Firebase để sử dụng đầy đủ tính năng.
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <a 
            href="https://console.firebase.google.com/" 
            target="_blank"
            className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors text-sm font-medium flex items-center space-x-2"
          >
            <Settings className="w-4 h-4" />
            <span>Cấu hình Firebase</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          
          <button
            onClick={() => setDismissed(true)}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
            aria-label="Dismiss warning"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}