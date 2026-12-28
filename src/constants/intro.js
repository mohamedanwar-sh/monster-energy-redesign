const requestedMix = new URLSearchParams(window.location.search).get("mix");
const hasCoverMix = /^[AB]{3}$/.test(requestedMix);
export const introMix = hasCoverMix ? requestedMix : "AAA";
export const useIntroReel = !hasCoverMix;
