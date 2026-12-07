import { isDaemonOpen, sendRequest } from "/hooks/runtime/daemon.js";
import { reportError } from "/hooks/runtime/report.js";

export async function restartSpotify(): Promise<boolean> {
  if (!isDaemonOpen()) {
    return false;
  }

  try {
    return await sendRequest("restart", {});
  } catch (error) {
    reportError("restart Spotify", error, "daemon:restart");
    return false;
  }
}
