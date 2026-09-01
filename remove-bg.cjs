const Jimp = require('jimp');

Jimp.read('public/logo.jpeg')
  .then(image => {
    const targetColor = { r: 255, g: 255, b: 255, a: 255 }; // White
    const colorDistance = (c1, c2) => Math.sqrt(Math.pow(c1.r - c2.r, 2) + Math.pow(c1.g - c2.g, 2) + Math.pow(c1.b - c2.b, 2));
    const tolerance = 50; // High tolerance to catch JPEG artifacts

    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
      const thisColor = {
        r: this.bitmap.data[idx + 0],
        g: this.bitmap.data[idx + 1],
        b: this.bitmap.data[idx + 2],
        a: this.bitmap.data[idx + 3]
      };
      if (colorDistance(targetColor, thisColor) <= tolerance) {
        this.bitmap.data[idx + 3] = 0; // Set alpha to 0 (transparent)
      }
    });

    image.write('public/logo.png');
    console.log('Background removed and saved as public/logo.png!');
  })
  .catch(err => {
    console.error('Error processing image:', err);
  });
