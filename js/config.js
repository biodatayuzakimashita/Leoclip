
export const CONFIG = Object.freeze({

    APP_NAME: "AI Clip Finder",

    // true = frontend demo tanpa backend
    // false = gunakan backend asli
    DEMO_MODE: true,

    API_BASE: "/api",

    ENDPOINTS: {
        ANALYZE: "/analyze",
        DOWNLOAD: "/download"
    },

    DEFAULTS: {
        clipCount: 5,
        clipDuration: "30-60",
        momentType: "all",
        language: "id"
    },

    ALLOWED_COUNTS: [5, 10, 20],

    ALLOWED_DURATIONS: [
        "15-30",
        "30-60",
        "60-90"
    ],

    TOAST_DURATION: 3500

});
