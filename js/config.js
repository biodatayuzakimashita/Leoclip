export const CONFIG = Object.freeze({

    APP_NAME: "AI Clip Finder",

    DEMO_MODE: false,

    API_BASE:
        "https://leoclip-api.genshintester1111.workers.dev/api",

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
