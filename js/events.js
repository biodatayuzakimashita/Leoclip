
import {
    state,
    updateState,
    resetState,
    updateClip,
    getClip
} from "./state.js";

import {
    CONFIG
} from "./config.js";

import {
    extractVideoId,
    parseTime,
    formatTime,
    validateRange
} from "./youtube.js";

import {
    analyzeVideo,
    downloadClip,
    saveBlob
} from "./api.js";

import {
    $,
    showToast,
    showUrlError,
    showVideoInfo,
    setLoading,
    renderResults,
    showPreview,
    closePreview,
    clearResults,
    updateDuration,
    applyTheme
} from "./ui.js";

function readSettings() {

    return {

        clipCount: Number(
            $("clipCount").value
        ),

        clipDuration:
            $("clipDuration").value,

        momentType:
            $("momentType").value,

        language:
            $("language").value

    };

}

function validateUrl() {

    const value = $("videoUrl").value.trim();

    const id = extractVideoId(value);

    if (!id) {

        showVideoInfo(null);

        showUrlError(
            value
                ? "Link YouTube tidak valid."
                : ""
        );

        return null;

    }

    showUrlError("");

    showVideoInfo(id);

    return id;

}

async function pasteUrl() {

    try {

        const text = await navigator.clipboard.readText();

        $("videoUrl").value = text.trim();

        validateUrl();

    } catch {

        showToast(
            "Clipboard tidak dapat diakses. Tempel link secara manual."
        );

        $("videoUrl").focus();

    }

}

function resetForm() {

    resetState();

    $("videoUrl").value = "";

    $("clipCount").value =
        CONFIG.DEFAULTS.clipCount;

    $("clipDuration").value =
        CONFIG.DEFAULTS.clipDuration;

    $("momentType").value =
        CONFIG.DEFAULTS.momentType;

    $("language").value =
        CONFIG.DEFAULTS.language;

    $("sortBy").value = "score";

    showUrlError("");

    showVideoInfo(null);

    clearResults();

    setLoading(false);

    $("videoUrl").focus();

}

async function handleAnalyze(event) {

    event.preventDefault();

    if (state.analyzing || state.downloading) {
        return;
    }

    const videoId = validateUrl();

    if (!videoId) {

        showUrlError("Masukkan link YouTube yang valid.");

        return;

    }

    const settings = readSettings();

    const controller = new AbortController();

    updateState({

        videoUrl: $("videoUrl").value.trim(),

        videoId,

        settings,

        clips: [],

        analyzing: true,

        controller,

        activePreview: null

    });

    clearResults();

    setLoading(

        true,

        "Mencari klip terbaik",

        CONFIG.DEMO_MODE
            ? "Menyiapkan hasil demo..."
            : "AI sedang menganalisis replay..."

    );

    try {

        const result = await analyzeVideo(

            videoId,

            settings,

            controller.signal

        );

        if (controller.signal.aborted) {
            return;
        }

        updateState({
            clips: result.clips
        });

        renderResults(result.demo);

        showToast(

            result.demo
                ? "Hasil demo siap."
                : "Analisis selesai."

        );

    } catch (error) {

        if (error.name === "AbortError") {

            showToast("Proses dibatalkan.");

        } else {

            showToast(
                error.message || "Analisis gagal."
            );

        }

    } finally {

        if (state.controller === controller) {

            updateState({

                analyzing: false,

                controller: null

            });

            setLoading(false);

        }

    }

}

function handleTimeChange(event) {

    const input = event.target;

    if (!input.matches(".time-input")) {
        return;
    }

    const clip = getClip(input.dataset.id);

    if (!clip) {
        return;
    }

    const field = input.dataset.field;

    if (!["start", "end"].includes(field)) {
        return;
    }

    const value = parseTime(input.value);

    const start =
        field === "start" ? value : clip.start;

    const end =
        field === "end" ? value : clip.end;

    if (!validateRange(start, end)) {

        input.value = formatTime(clip[field]);

        showToast(
            "Timestamp tidak valid. End harus setelah Start."
        );

        return;

    }

    updateClip(clip.id, {

        start,

        end

    });

    input.value = formatTime(value);

    updateDuration(
        clip.id,
        end - start
    );

    if (state.activePreview === clip.id) {

        showPreview(clip);

    }

}

async function handleDownload(clip, button) {

    if (state.downloading || state.analyzing) {
        return;
    }

    if (CONFIG.DEMO_MODE) {

        showToast(
            "Mode demo: sambungkan backend untuk download MP4."
        );

        return;

    }

    const controller = new AbortController();

    updateState({

        downloading: true,

        controller

    });

    const originalText = button.textContent;

    button.disabled = true;

    button.textContent = "Memproses...";

    setLoading(

        true,

        "Menyiapkan MP4",

        "Mengambil segmen yang dipilih..."

    );

    try {

        const blob = await downloadClip(

            state.videoId,

            clip,

            controller.signal

        );

        if (controller.signal.aborted) {
            return;
        }

        const filename =

            `${state.videoId}-${clip.id}-` +

            `${clip.start}-${clip.end}.mp4`;

        saveBlob(blob, filename);

        showToast("Download MP4 dimulai.");

    } catch (error) {

        showToast(

            error.name === "AbortError"
                ? "Download dibatalkan."
                : error.message

        );

    } finally {

        button.disabled = false;

        button.textContent = originalText;

        if (state.controller === controller) {

            updateState({

                downloading: false,

                controller: null

            });

            setLoading(false);

        }

    }

}

function handleClipAction(event) {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) {
        return;
    }

    const clip = getClip(button.dataset.id);

    if (!clip) {
        return;
    }

    if (button.dataset.action === "preview") {

        updateState({
            activePreview: clip.id
        });

        showPreview(clip);

    }

    if (button.dataset.action === "download") {

        handleDownload(clip, button);

    }

}

export function bindEvents() {

    $("analyzeForm").addEventListener(
        "submit",
        handleAnalyze
    );

    $("pasteBtn").addEventListener(
        "click",
        pasteUrl
    );

    $("clearBtn").addEventListener(
        "click",
        () => {

            resetForm();

        }
    );

    $("resetBtn").addEventListener(
        "click",
        resetForm
    );

    $("videoUrl").addEventListener(
        "input",
        () => {

            const id = extractVideoId(
                $("videoUrl").value
            );

            showUrlError("");

            showVideoInfo(id);

            if (
                state.videoId &&
                id !== state.videoId
            ) {

                updateState({
                    clips: [],
                    activePreview: null
                });

                clearResults();

            }

        }
    );

    $("cancelBtn").addEventListener(
        "click",
        () => {

            state.controller?.abort();

        }
    );

    $("clipList").addEventListener(
        "change",
        handleTimeChange
    );

    $("clipList").addEventListener(
        "click",
        handleClipAction
    );

    $("sortBy").addEventListener(
        "change",
        () => {

            updateState({
                sortBy: $("sortBy").value
            });

            renderResults(CONFIG.DEMO_MODE);

        }
    );

    $("closePreview").addEventListener(
        "click",
        () => {

            updateState({
                activePreview: null
            });

            closePreview();

        }
    );

    $("themeToggle").addEventListener(
        "click",
        () => {

            const theme =
                state.theme === "dark"
                    ? "light"
                    : "dark";

            updateState({ theme });

            applyTheme(theme);

        }
    );

    window.addEventListener(
        "pagehide",
        () => {

            state.controller?.abort();

            closePreview();

        }
    );

}
