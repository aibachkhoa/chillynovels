'use client';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  text?: string;
  className?: string;
}

export default function LoadingSpinner({ 
  size = 'md', 
  text = 'Đang tải...', 
  className = '' 
}: LoadingSpinnerProps) {
  
  const sizeConfig = {
    sm: {
      container: 'w-6 h-6',
      dot: 'w-1.5 h-1.5',
      text: 'text-sm'
    },
    md: {
      container: 'w-8 h-8',
      dot: 'w-2 h-2',
      text: 'text-base'
    },
    lg: {
      container: 'w-12 h-12',
      dot: 'w-3 h-3',
      text: 'text-lg'
    },
    xl: {
      container: 'w-16 h-16',
      dot: 'w-4 h-4',
      text: 'text-xl'
    }
  };

  const config = sizeConfig[size];

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      {/* Spinning Dots */}
      <div className={`relative ${config.container}`}>
        {/* Dot 1 */}
        <div 
          className={`absolute ${config.dot} bg-blue-600 rounded-full animate-spin`}
          style={{
            top: '10%',
            left: '50%',
            transform: 'translateX(-50%)',
            animationDelay: '0s',
            animationDuration: '1.2s'
          }}
        />
        
        {/* Dot 2 */}
        <div 
          className={`absolute ${config.dot} bg-blue-500 rounded-full animate-spin`}
          style={{
            top: '50%',
            right: '10%',
            transform: 'translateY(-50%)',
            animationDelay: '0.1s',
            animationDuration: '1.2s'
          }}
        />
        
        {/* Dot 3 */}
        <div 
          className={`absolute ${config.dot} bg-blue-400 rounded-full animate-spin`}
          style={{
            bottom: '10%',
            left: '50%',
            transform: 'translateX(-50%)',
            animationDelay: '0.2s',
            animationDuration: '1.2s'
          }}
        />
        
        {/* Dot 4 */}
        <div 
          className={`absolute ${config.dot} bg-blue-300 rounded-full animate-spin`}
          style={{
            top: '50%',
            left: '10%',
            transform: 'translateY(-50%)',
            animationDelay: '0.3s',
            animationDuration: '1.2s'
          }}
        />

        {/* Center rotating ring */}
        <div className={`absolute inset-0 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin`} 
             style={{ animationDuration: '1s' }} />
      </div>

      {/* Loading Text */}
      {text && (
        <p className={`${config.text} text-gray-600 font-medium animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );
}

// Preset loading components for common use cases
export function PageLoadingSpinner() {
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <LoadingSpinner size="lg" text="Đang tải nội dung..." />
    </div>
  );
}

export function CardLoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <LoadingSpinner size="md" text="Đang tải..." />
    </div>
  );
}

export function InlineLoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-4">
      <LoadingSpinner size="sm" text="" />
    </div>
  );
}

export function FullPageLoadingSpinner() {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <LoadingSpinner size="xl" text="Đang tải trang..." />
    </div>
  );
}