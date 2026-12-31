
import { CONFIG } from "./config.js";

function createInitialState() {

    return {

        videoUrl: "",

        videoId: "",

        clips: [],

        settings: {
            ...CONFIG.DEFAULTS
        },

        analyzing: false,

        downloading: false,

        activePreview: null,

        sortBy: "score",

        theme: "dark",

        controller: null

    };

}

export const state = createInitialState();

export function updateState(changes) {

    Object.assign(state, changes);

}

export function resetState() {

    if (state.controller) {
        state.controller.abort();
    }

    const theme = state.theme;

    Object.assign(
        state,
        createInitialState(),
        { theme }
    );

}

export function updateClip(id, changes) {

    const clip = state.clips.find(
        item => item.id === id
    );

    if (!clip) {
        return null;
    }

    Object.assign(clip, changes);

    return clip;

}

export function getClip(id) {

    return state.clips.find(
        item => item.id === id
    ) || null;

}

export function getSortedClips() {

    const clips = [...state.clips];

    if (state.sortBy === "time") {

        return clips.sort(
            (a, b) => a.start - b.start
        );

    }

    return clips.sort(
        (a, b) => b.score - a.score
    );

}
