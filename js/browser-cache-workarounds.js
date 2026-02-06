/**
 * Browser Cache Management Workarounds
 * 
 * IMPORTANT: There is NO direct JavaScript API to clear the entire browser cache
 * due to security restrictions. These are workarounds for specific scenarios.
 * 
 * Use cases:
 * - Force reload of your own application
 * - Bust cache for updated resources
 * - Manage service worker caches
 * 
 * @file: js/browser-cache-workarounds.js
 * @author: Your Name
 * @version: 1.0.0
 */

/**
 * CacheBusting Utility Class
 * Provides methods to handle cache-related issues in web applications
 */
class CacheBusting {
    
    /**
     * Reload current page with cache busting
     * Forces browser to fetch fresh page from server
     * 
     * @param {boolean} useHash - Use hash instead of query parameter
     * @returns {void}
     * 
     * @example
     * // Add to a button click handler
     * document.getElementById('reload-btn').addEventListener('click', () => {
     *   CacheBusting.reloadPage();
     * });
     */
    static reloadPage(useHash = false) {
        if (useHash) {
            // Method 1: Using hash/fragment
            window.location.href = window.location.href.split('#')[0] + '#' + Date.now();
        } else {
            // Method 2: Using query parameter (recommended)
            const baseUrl = window.location.href.split('?')[0];
            const timestamp = 't=' + Date.now();
            const separator = window.location.href.includes('?') ? '&' : '?';
            window.location.href = baseUrl + separator + timestamp;
        }
    }

    /**
     * Create cache-busted URL for resources (CSS, JS, images)
     * 
     * @param {string} url - Original URL of the resource
     * @param {string|number} version - Version string or timestamp
     * @returns {string} Cache-busted URL
     * 
     * @example
     * // For dynamic resource loading
     * const freshCSS = CacheBusting.bustResource('/styles.css', 'v2.1.0');
     * const freshJS = CacheBusting.bustResource('/app.js', Date.now());
     */
    static bustResource(url, version = null) {
        version = version || Date.now();
        const separator = url.includes('?') ? '&' : '?';
        return `${url}${separator}cache=${version}`;
    }

    /**
     * Clear web storage for current domain
     * Clears localStorage, sessionStorage, and cookies (optional)
     * 
     * @param {boolean} clearCookies - Whether to clear cookies (requires page reload)
     * @returns {void}
     */
    static clearWebStorage(clearCookies = false) {
        // Clear localStorage
        try {
            localStorage.clear();
            console.log('localStorage cleared successfully');
        } catch (e) {
            console.warn('Could not clear localStorage:', e.message);
        }

        // Clear sessionStorage
        try {
            sessionStorage.clear();
            console.log('sessionStorage cleared successfully');
        } catch (e) {
            console.warn('Could not clear sessionStorage:', e.message);
        }

        // Clear IndexedDB databases
        this.clearIndexedDB();

        // Note: Clearing cookies requires page reload and has limitations
        if (clearCookies) {
            this.clearCookies();
        }
    }

    /**
     * Clear IndexedDB databases for current origin
     * 
     * @returns {Promise<void>}
     */
    static async clearIndexedDB() {
        if (!window.indexedDB) {
            console.log('IndexedDB not supported');
            return;
        }

        try {
            // Modern browsers support indexedDB.databases()
            if (indexedDB.databases) {
                const databases = await indexedDB.databases();
                await Promise.all(
                    databases.map(db => 
                        new Promise((resolve, reject) => {
                            const request = indexedDB.deleteDatabase(db.name);
                            request.onsuccess = () => resolve();
                            request.onerror = (e) => reject(e);
                        })
                    )
                );
                console.log('IndexedDB databases cleared');
            } else {
                console.log('indexedDB.databases() not supported');
                // Alternative: You need to know database names to delete them
            }
        } catch (e) {
            console.warn('Error clearing IndexedDB:', e.message);
        }
    }

    /**
     * Clear cookies for current domain
     * Note: Has limitations and may not clear HttpOnly cookies
     * 
     * @returns {void}
     */
    static clearCookies() {
        document.cookie.split(';').forEach(cookie => {
            const name = cookie.split('=')[0].trim();
            // Clear cookie by setting expiration in the past
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        });
        console.log('Cookies cleared (non-HttpOnly)');
    }

    /**
     * Register service worker with cache control
     * 
     * @param {string} swPath - Path to service worker file
     * @returns {Promise<ServiceWorkerRegistration>}
     */
    static async registerServiceWorker(swPath = '/sw.js') {
        if (!('serviceWorker' in navigator)) {
            throw new Error('Service workers not supported');
        }

        try {
            const registration = await navigator.serviceWorker.register(swPath);
            console.log('ServiceWorker registered:', registration.scope);
            return registration;
        } catch (error) {
            console.error('ServiceWorker registration failed:', error);
            throw error;
        }
    }

    /**
     * Hard reload using multiple methods
     * Tries different approaches to ensure fresh content
     * 
     * @returns {void}
     */
    static hardReload() {
        // Clear web storage first
        this.clearWebStorage();

        // Try deprecated but sometimes effective method
        window.location.reload(true);

        // Fallback after short delay
        setTimeout(() => {
            this.reloadPage();
        }, 100);
    }

    /**
     * Add cache-control meta tags dynamically
     * Useful for preventing caching of the current page
     * 
     * @returns {void}
     */
    static addNoCacheMetaTags() {
        const metaTags = [
            { 'http-equiv': 'Cache-Control', content: 'no-cache, no-store, must-revalidate' },
            { 'http-equiv': 'Pragma', content: 'no-cache' },
            { 'http-equiv': 'Expires', content: '0' }
        ];

        metaTags.forEach(attrs => {
            const meta = document.createElement('meta');
            Object.entries(attrs).forEach(([key, value]) => {
                meta.setAttribute(key, value);
            });
            document.head.appendChild(meta);
        });

        console.log('Cache-control meta tags added');
    }
}

/**
 * Service Worker Implementation Template
 * Place this in a separate file (e.g., sw.js) and register it
 * 
 * Example service worker content:
 * 
 * self.addEventListener('install', event => {
 *   console.log('Service Worker installing');
 * });
 * 
 * self.addEventListener('activate', event => {
 *   event.waitUntil(
 *     caches.keys().then(cacheNames => {
 *       return Promise.all(
 *         cacheNames.map(cacheName => {
 *           if (cacheName.startsWith('my-app-')) {
 *             return caches.delete(cacheName);
 *           }
 *         })
 *       );
 *     })
 *   );
 * });
 */

/**
 * Example usage patterns
 */
const CacheExamples = {
    
    /**
     * Basic cache busting for page reload
     */
    example1() {
        // Add to a refresh button
        document.querySelector('#refresh-button')?.addEventListener('click', () => {
            CacheBusting.reloadPage();
        });
    },

    /**
     * Cache busting for multiple resources
     */
    example2() {
        // Update CSS and JS with versioning
        const version = '2.1.0';
        const cssUrl = CacheBusting.bustResource('/styles/main.css', version);
        const jsUrl = CacheBusting.bustResource('/js/app.js', version);
        
        // Apply to existing elements
        const link = document.querySelector('link[href*="main.css"]');
        const script = document.querySelector('script[src*="app.js"]');
        
        if (link) link.href = cssUrl;
        if (script) script.src = jsUrl;
    },

    /**
     * Complete cache reset for single-page applications
     */
    example3() {
        // Reset button for admin users
        document.querySelector('#reset-cache')?.addEventListener('click', async () => {
            if (confirm('Clear all local data and reload?')) {
                CacheBusting.clearWebStorage(true);
                await CacheBusting.clearIndexedDB();
                CacheBusting.hardReload();
            }
        });
    }
};

/**
 * Export for different module systems
 */
if (typeof module !== 'undefined' && module.exports) {
    // CommonJS/Node.js
    module.exports = {
        CacheBusting,
        CacheExamples
    };
} else if (typeof define === 'function' && define.amd) {
    // AMD
    define([], () => ({ CacheBusting, CacheExamples }));
} else {
    // Browser global
    window.CacheBusting = CacheBusting;
    window.CacheExamples = CacheExamples;
}

// Log availability
console.log('CacheBusting utilities loaded. Available methods:', Object.keys(CacheBusting));
