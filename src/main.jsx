import './index.css'

// Fetch the app while the browser paints the intro. Keep the same claw
// on screen when the video player takes over.
const app = import('./mount.jsx')
const paint = new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
Promise.all([app, paint]).then(([{ mount }]) => mount())
