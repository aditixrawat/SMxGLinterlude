// CONTENT. Edit this file to change what the hero shows. Do not put mechanism code here.
// Paths are relative to the HTML page that loads the hero (not to this file).
//   faces[0]: what you see before the pointer reaches a slat (right of the pointer).
//   faces[1]: what a slat shows once the pointer has passed it (left of the pointer).
//   aspect:   width / height of the image or SVG.   bg: colour behind the image.
window.SLAT_HERO_CONTENT = {
  label: 'An Ode to India',
  maxWidth: 1000, // px: widest a face is drawn on large screens
  faces: [
    { src: 'assets/slat/art-a.png', aspect: 1263 / 651,       bg: '#78233A' }, // An Ode to India
    { src: 'assets/slat/asset-red.svg', aspect: 645.22 / 257.04,   bg: '#FDF7B3' }  // brand asset
  ]
};
