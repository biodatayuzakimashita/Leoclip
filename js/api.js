
import { CONFIG } from "./config.js";

import {
    canonicalUrl
} from "./youtube.js";

async function request(endpoint, payload, signal) {

    const response = await fetch(
        CONFIG.API_BASE + endpoint,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(payload),

            signal
        }
    );

    if (!response.ok) {

        let message =
            `Request gagal (${response.status})`;

        try {

            const data = await response.json();

            message = data.error || message;

        } catch {
            // Gunakan pesan HTTP jika bukan JSON.
        }

        throw new Error(message);

    }

    return response;

}

function delay(ms, signal) {

    return new Promise((resolve, reject) => {

        if (signal?.aborted) {

            reject(
                new DOMException(
                    "Dibatalkan",
                    "AbortError"
                )
            );

            return;

        }

        const timer = setTimeout(() => {

            signal?.removeEventListener(
                "abort",
                abort
            );

            resolve();

        }, ms);

        function abort() {

            clearTimeout(timer);

            reject(
                new DOMException(
                    "Dibatalkan",
                    "AbortError"
                )
            );

        }

        signal?.addEventListener(
            "abort",
            abort,
            { once: true }
        );

    });

}

function createDemoClips(settings) {

    const [min] = settings.clipDuration
        .split("-")
        .map(Number);

    return Array.from(
        { length: settings.clipCount },
        (_, i) => {

            const start = 60 + i * 120;

            return {

                id: `clip-${i + 1}`,

                title: `Contoh Clip ${i + 1}`,

                reason:
                    "Data demo untuk menguji tampilan frontend.",

                score: Math.max(50, 98 - i * 2),

                start,

                end: start + min

            };

        }
    );

}

function validateClips(clips) {

    if (!Array.isArray(clips)) {
        throw new Error("Format hasil AI tidak valid.");
    }

    return clips.map((clip, index) => {

        const start = Number(clip.start);
        const end = Number(clip.end);

        if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start < 0 ||
            end <= start
        ) {
            throw new Error(
                "Timestamp dari backend tidak valid."
            );
        }

        const score = Number(clip.score);

        return {

            id: `clip-${index + 1}`,

            title: String(
                clip.title || `Clip ${index + 1}`
            ),

            reason: String(clip.reason || ""),

            score: Number.isFinite(score)
                ? Math.min(100, Math.max(0, score))
                : 0,

            start,

            end

        };

    });

}

export async function analyzeVideo(
    videoId,
    settings,
    signal
) {

    if (CONFIG.DEMO_MODE) {

        await delay(1200, signal);

        return {
            clips: createDemoClips(settings),
            demo: true
        };

    }

    const response = await request(

        CONFIG.ENDPOINTS.ANALYZE,

        {
            videoUrl: canonicalUrl(videoId),
            videoId,
            ...settings
        },

        signal

    );

    const data = await response.json();

    return {
        clips: validateClips(data.clips),
        demo: false
    };

}

export async function downloadClip(
    videoId,
    clip,
    signal
) {

    if (CONFIG.DEMO_MODE) {

        throw new Error(
            "Mode demo: download MP4 memerlukan backend."
        );

    }

    const response = await request(

        CONFIG.ENDPOINTS.DOWNLOAD,

        {

            videoUrl: canonicalUrl(videoId),

            videoId,

            start: clip.start,

            end: clip.end,

            format: "mp4"

        },

        signal

    );

    const blob = await response.blob();

    if (!blob.size) {
        throw new Error("File MP4 kosong.");
    }

    return blob;

}

export function saveBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 60000);

}
