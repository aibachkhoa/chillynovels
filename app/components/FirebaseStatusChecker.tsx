'use client';
import { useEffect, useState } from 'react';

export default function FirebaseStatusChecker() {
  const [status, setStatus] = useState<{
    configured: boolean;
    errors: string[];
    config: any;
  } | null>(null);

  useEffect(() => {
    // Check Firebase configuration
    const checkFirebaseConfig = () => {
      const errors: string[] = [];
      const config = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      };

      if (!config.apiKey || config.apiKey === 'your_api_key_here') {
        errors.push('Missing or placeholder FIREBASE_API_KEY');
      }
      if (!config.authDomain || config.authDomain.includes('your_project_id')) {
        errors.push('Missing or placeholder FIREBASE_AUTH_DOMAIN');
      }
      if (!config.projectId || config.projectId === 'your_project_id') {
        errors.push('Missing or placeholder FIREBASE_PROJECT_ID');
      }
      if (!config.storageBucket || config.storageBucket.includes('your_project_id')) {
        errors.push('Missing or placeholder FIREBASE_STORAGE_BUCKET');
      }
      if (!config.messagingSenderId || config.messagingSenderId === 'your_sender_id') {
        errors.push('Missing or placeholder FIREBASE_MESSAGING_SENDER_ID');
      }
      if (!config.appId || config.appId === 'your_app_id') {
        errors.push('Missing or placeholder FIREBASE_APP_ID');
      }

      setStatus({
        configured: errors.length === 0,
        errors,
        config
      });
    };

    checkFirebaseConfig();
  }, []);

  // Firebase status checker disabled
  return null;
}