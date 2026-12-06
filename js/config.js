/**
 * THIRAN (திறன்) - Shared API Configuration
 * Automatically selects the local development backend when running locally
 * and the deployed Render backend when hosted in production.
 */
const THIRAN_CONFIG = (function () {
    const PRODUCTION_API_URL = 'https://thiran-backend-u376.onrender.com/api';
    const LOCAL_API_URL = 'http://localhost:5000/api';

    // Temporary toggle for local frontend testing against the deployed Render backend.
    // Set to false (or use isLocalEnvironment()) when developing against the local backend on port 5000.
    const USE_DEPLOYED_BACKEND_FOR_LOCAL_TESTING = true;

    function isLocalEnvironment() {
        if (typeof window === 'undefined' || !window.location) {
            return true;
        }
        const protocol = window.location.protocol || '';
        const hostname = (window.location.hostname || '').toLowerCase();

        return (
            protocol === 'file:' ||
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === '::1' ||
            hostname === '[::1]' ||
            hostname === '' ||
            hostname.endsWith('.local')
        );
    }

    const apiBaseUrl = (!USE_DEPLOYED_BACKEND_FOR_LOCAL_TESTING && isLocalEnvironment())
        ? LOCAL_API_URL
        : PRODUCTION_API_URL;

    return Object.freeze({
        API_BASE_URL: apiBaseUrl,
        AUTH_API_URL: `${apiBaseUrl}/auth`,
        BLOG_API_URL: `${apiBaseUrl}/blogs`,
        LOCAL_API_URL,
        PRODUCTION_API_URL,
        USE_DEPLOYED_BACKEND_FOR_LOCAL_TESTING,
        isLocalEnvironment
    });
})();

if (typeof window !== 'undefined') {
    window.THIRAN_CONFIG = THIRAN_CONFIG;
}
