// BloodBond Frontend - photo helper
// Before sending a profile / team member photo, resize it:
// longest side 512px if larger, JPEG quality 0.85. This keeps the base64 text
// small (usually 30-100KB), easy to store in the database and send.
// No new package needed - done with the browser's canvas.

// Max base64 photo length on the server (500KB). Above that,
// the backend rejects it as "photo too large".
export const MAX_PHOTO_LENGTH = 500000;

// One image file (from an input) -> resized JPEG data URI.
// A data URI means: "data:image/jpeg;base64,...." - can be stored in the DB directly.
export function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (JPG / PNG).'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        // If the long side is over 512px, shrink it, keeping the ratio.
        const MAX_SIDE = 512;
        const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        // JPEG has no transparency - fill a white background,
        // so transparent areas of a PNG don't turn black.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not resize the photo. Please try again.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open the photo. Please choose another one.'));
    };
    img.src = url;
  });
}

// Check whether the photo is ready to send to the server: data URI + length OK.
export function photoOk(photo) {
  return (
    typeof photo === 'string' &&
    photo.startsWith('data:image/') &&
    photo.length <= MAX_PHOTO_LENGTH
  );
}
