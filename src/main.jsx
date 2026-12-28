import './index.css'
import { useIntroReel } from './constants/intro'

// Start decoding inside the mask while the React bundle downloads.
const reel = document.querySelector('.intro-reel')
if (useIntroReel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  reel.src = '/videos/claw-motion.mp4'
} else {
  reel.remove()
}

import('./mount.jsx').then(({ mount }) => mount())
