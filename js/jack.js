// "Talk to Jack": a live call to the Fade & Co. Barbers AI receptionist on Vapi.
// The public key is Vapi's browser-safe key, restricted to plompee.github.io and to Jack only.
// Never put the PRIVATE key here.
const VAPI_PUBLIC_KEY = "8b9a9bec-e742-4a0e-a929-163aac211771";
const ASSISTANT_ID = "d99524b0-28ce-4c5d-8c18-fa8dcd2c6c20";

export function setupJack(btn, status) {
  let vapi = null, live = false;
  const setState = (state, text) => {
    btn.dataset.state = state;
    btn.textContent = state === "live" ? "End call" : state === "connecting" ? "Connecting…" : "Talk to Jack";
    btn.setAttribute("aria-pressed", String(state === "live"));
    status.textContent = text;
  };
  const load = async () => {
    if (vapi) return vapi;
    const mod = await import("https://cdn.jsdelivr.net/npm/@vapi-ai/web@2.7.1/+esm");
    const Vapi = mod.default?.default ?? mod.default ?? mod.Vapi;
    vapi = new Vapi(VAPI_PUBLIC_KEY);
    vapi.on("call-start", () => { live = true; setState("live", "Live. Say hi and try booking a haircut."); });
    vapi.on("call-end", () => { live = false; setState("idle", "Call ended. Thanks for trying Jack."); });
    vapi.on("speech-start", () => { if (live) status.textContent = "Jack is speaking…"; });
    vapi.on("speech-end", () => { if (live) status.textContent = "Your turn, Jack is listening."; });
    vapi.on("error", (e) => { console.error("Vapi error", e); live = false; setState("idle", "Could not connect. Check your microphone permission and try again."); });
    return vapi;
  };
  btn.addEventListener("click", async () => {
    if (btn.dataset.state === "connecting") return;
    try {
      if (live) { vapi.stop(); setState("idle", "Ending call…"); return; }
      setState("connecting", "Allow the microphone when your browser asks.");
      const v = await load();
      // Cap every website call at 3 minutes to protect Vapi credit; plain start if the key refuses overrides.
      try { await v.start(ASSISTANT_ID, { maxDurationSeconds: 180 }); }
      catch (e) { console.warn("Override refused, starting without it", e); await v.start(ASSISTANT_ID); }
    } catch (e) {
      console.error(e); live = false; setState("idle", "Could not start the call. Please try again.");
    }
  });
}
