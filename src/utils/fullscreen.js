// Fullscreen must be requested directly from the user's click.
export async function requestArenaFullscreen() {
  if (document.fullscreenElement) return true;
  if (!document.documentElement.requestFullscreen) return false;
  try {
    await document.documentElement.requestFullscreen();
    return true;
  } catch {
    return false;
  }
}
