import { setToken } from "./api.js";

// Every HomeCloud sign-out goes through here, so an upload queue can still ask
// first: UploadZone cancels the "homecloud:before-logout" event when the person
// chooses to keep their pending uploads. Returns false when sign-out was cancelled.
export function signOut(onLogout, navigate) {
  if (!window.dispatchEvent(new Event("homecloud:before-logout", { cancelable: true }))) return false;
  setToken(null);
  onLogout();
  navigate("/login");
  return true;
}
