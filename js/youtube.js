
export function extractVideoId(value) {

    try {

        let input = value.trim();

        if (!/^https?:\/\//i.test(input)) {
            input = "https://" + input;
        }

        const url = new URL(input);

        const host = url.hostname
            .toLowerCase()
            .replace(/^www\./, "");

        let id = null;

        if (host === "youtu.be") {

            id = url.pathname
                .split("/")
                .filter(Boolean)[0];

        } else if (
            host === "youtube.com" ||
            host === "m.youtube.com" ||
            host === "music.youtube.com"
        ) {

            if (url.pathname === "/watch") {

                id = url.searchParams.get("v");

            } else {

                const parts = url.pathname
                    .split("/")
                    .filter(Boolean);

                if (
                    ["shorts", "live", "embed"]
                        .includes(parts[0])
                ) {
                    id = parts[1];
                }

            }

        }

        return /^[A-Za-z0-9_-]{11}$/.test(id || "")
            ? id
            : null;

    } catch {

        return null;

    }

}

export function canonicalUrl(id) {

    return (
        "https://www.youtube.com/watch?v=" +
        encodeURIComponent(id)
    );

}

export function thumbnailUrl(id) {

    return (
        "https://i.ytimg.com/vi/" +
        encodeURIComponent(id) +
        "/hqdefault.jpg"
    );

}

export function formatTime(seconds) {

    const total = Math.max(
        0,
        Math.floor(Number(seconds) || 0)
    );

    const h = Math.floor(total / 3600);

    const m = Math.floor(
        (total % 3600) / 60
    );

    const s = total % 60;

    return [h, m, s]
        .map(n => String(n).padStart(2, "0"))
        .join(":");

}

export function parseTime(value) {

    const input = String(value).trim();

    if (/^\d+$/.test(input)) {

        const seconds = Number(input);

        return Number.isSafeInteger(seconds)
            ? seconds
            : null;

    }

    const parts = input.split(":");

    if (
        parts.length < 2 ||
        parts.length > 3 ||
        parts.some(p => !/^\d+$/.test(p))
    ) {
        return null;
    }

    const numbers = parts.map(Number);

    const seconds = numbers.pop();
    const minutes = numbers.pop();
    const hours = numbers.pop() || 0;

    if (
        seconds >= 60 ||
        (parts.length === 3 && minutes >= 60)
    ) {
        return null;
    }

    const total =
        hours * 3600 +
        minutes * 60 +
        seconds;

    return Number.isSafeInteger(total)
        ? total
        : null;

}

export function previewUrl(id, start, end) {

    const params = new URLSearchParams({

        start: String(Math.floor(start)),

        end: String(Math.floor(end)),

        autoplay: "1",

        playsinline: "1",

        rel: "0"

    });

    return (
        "https://www.youtube.com/embed/" +
        encodeURIComponent(id) +
        "?" +
        params.toString()
    );

}

export function validateRange(start, end) {

    return (
        Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        start >= 0 &&
        end > start
    );

}
