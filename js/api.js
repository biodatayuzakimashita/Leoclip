import { CONFIG } from "./config.js";
import { canonicalUrl } from "./youtube.js";

let accessKey = "";

function getAccessKey() {
    if (!accessKey) {
        accessKey = (
            window.prompt("Masukkan Access Key LeoClip:") || ""
        ).trim();
    }

    if (!accessKey)
        throw new Error("Access Key diperlukan.");

    return accessKey;
}

async function request(endpoint, payload, signal) {
    const response = await fetch(
        CONFIG.API_BASE + endpoint,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${getAccessKey()}`
            },
            body: JSON.stringify(payload),
            signal
        }
    );

    if (!response.ok) {
        let message = `Request gagal (${response.status})`;

        if (response.status === 401)
            accessKey = "";

        try {
            const data = await response.json();
            message = data.error || message;
        } catch {}

        throw new Error(message);
    }

    return response;
}

function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException("Dibatalkan", "AbortError"));
            return;
        }

        const timer = setTimeout(() => {
            signal?.removeEventListener("abort", abort);
            resolve();
        }, ms);

        function abort() {
            clearTimeout(timer);
            reject(new DOMException("Dibatalkan", "AbortError"));
        }

        signal?.addEventListener("abort", abort, { once: true });
    });
}

async function waitForJob(endpoint, payload, signal) {
    const response = await request(endpoint, payload, signal);
    const { job } = await response.json();

    if (!job)
        throw new Error("Job tidak diterima.");

    for (let i = 0; i < 360; i++) {
        await delay(5000, signal);

        const result = await request(
            "/result",
            { job },
            signal
        );

        if (result.headers.get("Content-Type")?.includes("video/mp4"))
            return result;

        const data = await result.json();

        if (data.status === "done")
            return data;
    }

    throw new Error("Waktu tunggu habis.");
}

function validateClips(clips) {
    if (!Array.isArray(clips))
        throw new Error("Format hasil AI tidak valid.");

    return clips.map((clip, index) => {
        const start = Number(clip.start);
        const end = Number(clip.end);

        if (!Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start < 0 || end <= start)
            throw new Error("Timestamp tidak valid.");

        const score = Number(clip.score);

        return {
            id: `clip-${index + 1}`,
            title: String(clip.title || `Clip ${index + 1}`),
            reason: String(clip.reason || ""),
            score: Number.isFinite(score)
                ? Math.min(100, Math.max(0, score))
                : 0,
            start,
            end
        };
    });
}

export async function analyzeVideo(videoId, settings, signal) {
    const data = await waitForJob(
        CONFIG.ENDPOINTS.ANALYZE,
        {
            videoUrl: canonicalUrl(videoId),
            videoId,
            ...settings
        },
        signal
    );

    return {
        clips: validateClips(data.clips),
        demo: false
    };
}

export async function downloadClip(videoId, clip, signal) {
    const response = await waitForJob(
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

    if (!blob.size)
        throw new Error("File MP4 kosong.");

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

    setTimeout(() => URL.revokeObjectURL(url), 60000);
}
