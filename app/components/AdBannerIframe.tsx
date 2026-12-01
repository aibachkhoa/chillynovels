'use client';

import { useEffect } from 'react';

export default function AdBannerIframe() {
  useEffect(() => {
    // Set atOptions before loading script
    // Use a unique key to avoid conflicts if multiple instances
    const adKey = '846d7b3fd8226b9cdc066a2c8f80ef97';
    (window as any).atOptions = {
      'key': adKey,
      'format': 'iframe',
      'height': 60,
      'width': 468,
      'params': {}
    };

    // Check if script already exists
    const scriptUrl = `https://www.highperformanceformat.com/${adKey}/invoke.js`;
    const existingScript = document.querySelector(`script[src="${scriptUrl}"]`);
    
    if (!existingScript) {
      // Load ad script only if it doesn't exist
      const script = document.createElement('script');
      script.async = true;
      script.src = scriptUrl;
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className="w-full flex justify-center items-center my-4">
      <div 
        id="at-846d7b3fd8226b9cdc066a2c8f80ef97" 
        className="flex justify-center items-center"
        style={{ minHeight: '60px', minWidth: '468px', maxWidth: '100%' }}
      ></div>
    </div>
  );
}

