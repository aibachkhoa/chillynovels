'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function CrawlBotDetector() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Skip detection on the detect page itself
    if (pathname === '/detect-crawlbot') {
      return;
    }

    // Detect if user is on mobile device
    const isMobileDevice = () => {
      // Check user agent for mobile patterns
      const userAgent = navigator.userAgent.toLowerCase();
      const mobilePatterns = [
        'mobile', 'android', 'iphone', 'ipad', 'ipod', 
        'blackberry', 'windows phone', 'opera mini', 
        'iemobile', 'wpdesktop'
      ];
      const isMobileUA = mobilePatterns.some(pattern => userAgent.includes(pattern));
      
      // Check screen width (mobile typically < 768px)
      const isSmallScreen = window.innerWidth < 768;
      
      // Check for touch support
      const hasTouchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // If any mobile indicator is present, consider it mobile
      return isMobileUA || (isSmallScreen && hasTouchSupport);
    };

    const isMobile = isMobileDevice();

    let detectionCount = 0;
    let lastDetectionTime = 0;
    const maxDetections = 3; // Require multiple detections to avoid false positives
    const detectionWindow = 5000; // 5 seconds window for detections

    // Method 1: Detect DevTools by checking window dimensions
    // Skip or adjust threshold for mobile devices
    const checkDevTools = () => {
      // On mobile, skip this check as browser UI can cause false positives
      if (isMobile) {
        return;
      }

      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      
      if (widthThreshold || heightThreshold) {
        const now = Date.now();
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount++;
        } else {
          detectionCount = 1;
        }
        lastDetectionTime = now;
        
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
      }
    };

    // Method 2: Detect headless browser / automation tools
    const detectBot = () => {
      // Check for webdriver property (strongest indicator)
      if (navigator.webdriver) {
        const now = Date.now();
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2; // Strong indicator, count more
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
          return;
        }
      }

      // Check for automation tools
      const automationTools = [
        '__selenium',
        '__webdriver',
        '__driver_evaluate',
        '__webdriver_evaluate',
        '__selenium_evaluate',
        '__fxdriver_evaluate',
        '__driver_unwrapped',
        '__webdriver_unwrapped',
        '__selenium_unwrapped',
        '__fxdriver_unwrapped',
        '_selenium',
        'calledSelenium',
        '_WEBDRIVER_ELEM_CACHE',
        'ChromeDriver',
        '__nightmare',
        '_phantom',
        '__phantomas',
        'callPhantom',
        '_Selenium_IDE_Recorder',
        '$cdc_',
        '$chrome_asyncScriptInfo',
        '__$webdriverAsyncExecutor'
      ];

      const hasAutomation = automationTools.some(tool => {
        return (window as any)[tool] !== undefined;
      });

      if (hasAutomation) {
        const now = Date.now();
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2;
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
          return;
        }
      }

      // Check user agent for bot patterns (but exclude legitimate bots like Googlebot)
      const userAgent = navigator.userAgent.toLowerCase();
      const botPatterns = [
        'headless',
        'phantom',
        'selenium',
        'webdriver',
        'puppeteer',
        'playwright',
        'scrapy',
        'crawler',
        'spider'
      ];

      // Exclude legitimate search engine bots
      const legitimateBots = ['googlebot', 'bingbot', 'slurp', 'duckduckbot'];
      const isLegitimateBot = legitimateBots.some(bot => userAgent.includes(bot));
      
      if (!isLegitimateBot) {
        const isBotUserAgent = botPatterns.some(pattern => userAgent.includes(pattern));
        if (isBotUserAgent) {
          const now = Date.now();
          if (now - lastDetectionTime < detectionWindow) {
            detectionCount++;
          } else {
            detectionCount = 1;
          }
          lastDetectionTime = now;
          if (detectionCount >= maxDetections) {
            router.push('/detect-crawlbot');
          }
        }
      }
    };

    // Method 3: Detect unusual behavior patterns (headless indicators)
    const detectUnusualBehavior = () => {
      // On mobile, adjust indicators to avoid false positives
      // Mobile browsers may have fewer plugins, different memory info, etc.
      const headlessIndicators = [
        window.outerHeight === 0 && window.outerWidth === 0,
        // On mobile, plugins.length === 0 is normal, so skip this check
        !isMobile && navigator.plugins.length === 0 && navigator.languages.length === 0,
        !document.documentElement,
        !window.getComputedStyle,
        typeof window.alert === 'undefined' && typeof window.confirm === 'undefined',
        // On mobile, hardwareConcurrency might be 0 or low, so be more lenient
        !isMobile && navigator.hardwareConcurrency === 0,
        // On mobile, deviceMemory might not be available or be 0, so skip this
        !isMobile && 'deviceMemory' in navigator && (navigator as any).deviceMemory === 0
      ];

      const indicatorCount = headlessIndicators.filter(Boolean).length;
      // On mobile, require more indicators to avoid false positives
      const requiredIndicators = isMobile ? 4 : 3;
      
      if (indicatorCount >= requiredIndicators) {
        const now = Date.now();
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += indicatorCount;
        } else {
          detectionCount = indicatorCount;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
      }
    };

    // Method 4: Detect F12 and DevTools shortcuts
    // On mobile, keyboard shortcuts are less relevant, but we still check
    const handleKeyDown = (e: KeyboardEvent) => {
      // On mobile, keyboard shortcuts are rare and may be accidental
      // Only trigger on desktop where these shortcuts are meaningful
      if (isMobile) {
        return;
      }

      const now = Date.now();
      
      // F12 key
      if (e.key === 'F12' || (e.keyCode === 123)) {
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2; // Strong indicator
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
        return;
      }
      
      // Ctrl+Shift+I (DevTools)
      if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) {
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2;
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
        return;
      }
      
      // Ctrl+Shift+J (Console)
      if (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) {
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2;
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
        return;
      }
      
      // Ctrl+U (View Source)
      if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2;
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
        return;
      }
      
      // Ctrl+Shift+C (Element Inspector)
      if (e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
        if (now - lastDetectionTime < detectionWindow) {
          detectionCount += 2;
        } else {
          detectionCount = 2;
        }
        lastDetectionTime = now;
        if (detectionCount >= maxDetections) {
          router.push('/detect-crawlbot');
        }
      }
    };

    // Set up interval checks (less frequent to avoid performance issues)
    const intervalId = setInterval(() => {
      checkDevTools();
      detectBot();
      detectUnusualBehavior();
    }, 2000);

    // Set up event listeners
    window.addEventListener('resize', checkDevTools);
    window.addEventListener('keydown', handleKeyDown, true); // Use capture phase

    // Initial checks
    checkDevTools();
    detectBot();
    detectUnusualBehavior();

    // Cleanup
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('resize', checkDevTools);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [router, pathname]);

  return null; // This component doesn't render anything
}
