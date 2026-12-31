
import { CONFIG } from "./config.js";

import { state } from "./state.js";

import { bindEvents } from "./events.js";

import {
    $,
    applyTheme,
    showToast
} from "./ui.js";

function init() {

    applyTheme(state.theme);

    bindEvents();

    if (CONFIG.DEMO_MODE) {

        showToast(
            "Mode demo aktif. Analisis menggunakan data contoh."
        );

    }

    console.info(
        `${CONFIG.APP_NAME} initialized`
    );

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        init,
        { once: true }
    );

} else {

    init();

}
