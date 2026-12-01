'use client';

import { useEffect } from 'react';

export default function AdBanner() {
  useEffect(() => {
    // Check if script already exists
    const scriptUrl = 'https://pl28405397.effectivegatecpm.com/ac6fcd8bb4293862e526d8f5fb2fbd81/invoke.js';
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
    
    if (!existingScript) {
      // Load ad script only if it doesn't exist
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      script.src = scriptUrl;
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className="w-full flex justify-center items-center my-4">
      <div id="container-ac6fcd8bb4293862e526d8f5fb2fbd81" className="flex justify-center"></div>
    </div>
  );
}

