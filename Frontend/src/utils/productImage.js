// Real photos (downloaded by the backend's fetch-images script) fill the
// whole image box. Drawings and fake-store cut-outs sit centred instead.
export const isPhoto = (src = "") => String(src).startsWith("/photos/");
