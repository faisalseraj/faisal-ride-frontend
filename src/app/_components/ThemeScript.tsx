'use client';

export function ThemeScript() {
  const themeScript = `
    (function() {
      try {
        // Get theme from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const themeParam = urlParams.get('theme');
        
        // Apply theme immediately to prevent white flash
        if (themeParam === 'dark') {
          document.documentElement.classList.add('dark');
          document.documentElement.style.colorScheme = 'dark';
        } else if (themeParam === 'light') {
          document.documentElement.classList.remove('dark');
          document.documentElement.style.colorScheme = 'light';
        }
        
        // Also check localStorage for saved theme preference
        const savedTheme = localStorage.getItem('theme');
        if (!themeParam && savedTheme) {
          if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
            document.documentElement.style.colorScheme = 'dark';
          } else {
            document.documentElement.classList.remove('dark');
            document.documentElement.style.colorScheme = 'light';
          }
        }
      } catch (e) {
        // Silently fail if there's any error
        console.warn('Theme initialization failed:', e);
      }
    })();
  `;

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: themeScript,
      }}
    />
  );
}
