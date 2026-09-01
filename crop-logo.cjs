const Jimp = require('jimp');

Jimp.read('public/logo.png')
  .then(image => {
    // Autocrop removes borders of the same color as the top-left pixel (which is transparent now)
    image.autocrop();
    image.write('public/logo.png');
    console.log('Logo cropped successfully to remove transparent padding!');
  })
  .catch(err => {
    console.error('Error processing image:', err);
  });
