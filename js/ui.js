
import {
    state,
    getSortedClips
} from "./state.js";

import {
    formatTime,
    thumbnailUrl,
    previewUrl
} from "./youtube.js";

import { CONFIG } from "./config.js";

export const $ = id =>
    document.getElementById(id);

let toastTimer = null;

export function showToast(message) {

    const toast = $("toast");

    toast.textContent = message;

    toast.hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.hidden = true;

    }, CONFIG.TOAST_DURATION);

}

export function showUrlError(message = "") {

    const error = $("urlError");

    error.textContent = message;

    error.hidden = !message;

}

export function showVideoInfo(id) {

    if (!id) {

        $("videoInfo").hidden = true;

        $("videoThumbnail").removeAttribute("src");

        return;

    }

    $("videoThumbnail").src = thumbnailUrl(id);

    $("videoTitle").textContent = "YouTube Video";

    $("videoId").textContent = `ID: ${id}`;

    $("videoInfo").hidden = false;

}

export function setLoading(
    active,
    title = "Menganalisis video",
    message = "Mohon tunggu..."
) {

    $("statusPanel").hidden = !active;

    $("statusTitle").textContent = title;

    $("statusMessage").textContent = message;

    $("analyzeBtn").disabled = active;

    $("videoUrl").disabled = active;

    $("pasteBtn").disabled = active;

    $("clearBtn").disabled = active;

    document.querySelectorAll(
        ".settings-grid select"
    ).forEach(select => {

        select.disabled = active;

    });

}

function createElement(
    tag,
    className = "",
    text = ""
) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text) {
        element.textContent = text;
    }

    return element;

}

function createButton(
    text,
    action,
    id,
    className = "btn btn-secondary"
) {

    const button = createElement(
        "button",
        className,
        text
    );

    button.type = "button";

    button.dataset.action = action;

    button.dataset.id = id;

    return button;

}

function createTimeField(labelText, value, field, id) {

    const wrapper = createElement("div");

    const label = createElement(
        "label",
        "",
        labelText
    );

    const input = createElement(
        "input",
        "time-input"
    );

    input.type = "text";

    input.value = formatTime(value);

    input.placeholder = "HH:MM:SS";

    input.dataset.field = field;

    input.dataset.id = id;

    input.setAttribute(
        "aria-label",
        `${labelText} ${id}`
    );

    label.appendChild(input);

    wrapper.appendChild(label);

    return wrapper;

}

function createClipCard(clip) {

    const card = createElement(
        "article",
        "clip-card"
    );

    card.dataset.clipId = clip.id;

    const image = createElement(
        "img",
        "clip-thumbnail"
    );

    image.src = thumbnailUrl(state.videoId);

    image.alt = clip.title;

    image.loading = "lazy";

    const body = createElement(
        "div",
        "clip-body"
    );

    const heading = createElement(
        "div",
        "clip-heading"
    );

    const title = createElement(
        "h3",
        "",
        clip.title
    );

    const score = createElement(
        "span",
        "score",
        `${clip.score}/100`
    );

    heading.append(title, score);

    const reason = createElement(
        "p",
        "clip-reason",
        clip.reason
    );

    const times = createElement(
        "div",
        "time-grid"
    );

    times.append(

        createTimeField(
            "Start",
            clip.start,
            "start",
            clip.id
        ),

        createTimeField(
            "End",
            clip.end,
            "end",
            clip.id
        )

    );

    const duration = createElement(
        "p",
        "duration-label",
        `Durasi: ${clip.end - clip.start} detik`
    );

    const actions = createElement(
        "div",
        "clip-actions"
    );

    actions.append(

        createButton(
            "▶ Preview",
            "preview",
            clip.id
        ),

        createButton(
            "↓ Download MP4",
            "download",
            clip.id,
            "btn btn-primary"
        )

    );

    body.append(
        heading,
        reason,
        times,
        duration,
        actions
    );

    card.append(image, body);

    return card;

}

export function renderResults(demo = false) {

    const list = $("clipList");

    list.replaceChildren();

    const clips = getSortedClips();

    for (const clip of clips) {

        list.appendChild(
            createClipCard(clip)
        );

    }

    $("resultsSection").hidden = false;

    $("resultCount").textContent =

        `${clips.length} klip ditemukan` +

        (demo ? " · DEMO" : "");

}

export function updateDuration(id, seconds) {

    const cards = document.querySelectorAll(
        ".clip-card"
    );

    for (const card of cards) {

        if (card.dataset.clipId === id) {

            card.querySelector(
                ".duration-label"
            ).textContent = `Durasi: ${seconds} detik`;

            break;

        }

    }

}

export function showPreview(clip) {

    const container = $("playerContainer");

    container.replaceChildren();

    const iframe = document.createElement("iframe");

    iframe.src = previewUrl(
        state.videoId,
        clip.start,
        clip.end
    );

    iframe.title = `Preview ${clip.title}`;

    iframe.allow =
        "accelerometer; autoplay; clipboard-write; " +
        "encrypted-media; gyroscope; picture-in-picture";

    iframe.allowFullscreen = true;

    container.appendChild(iframe);

    $("previewInfo").textContent =

        `${clip.title} · ` +

        `${formatTime(clip.start)} – ` +

        `${formatTime(clip.end)}`;

    $("previewPanel").hidden = false;

    $("previewPanel").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

export function closePreview() {

    $("playerContainer").replaceChildren();

    $("previewPanel").hidden = true;

}

export function clearResults() {

    $("clipList").replaceChildren();

    $("resultsSection").hidden = true;

    $("resultCount").textContent = "";

    closePreview();

}

export function applyTheme(theme) {

    document.body.classList.toggle(
        "light",
        theme === "light"
    );

    $("themeToggle").textContent =
        theme === "light" ? "☾" : "☀";

    document.querySelector(
        'meta[name="theme-color"]'
    ).content = theme === "light"
        ? "#f5f6fa"
        : "#101116";

}
