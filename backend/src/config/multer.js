// backend/src/config/multer.js
const multer = require('multer');
const path = require('path');

// Storage config — tells multer where and how to save uploaded files
const storage = multer.diskStorage({
  // Which folder to save files into
  destination: (req, file, cb) => {
    cb(null, 'src/uploads/');
  },

  // Give each file a unique name so files never overwrite each other
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1000);
    const extension = path.extname(file.originalname); // e.g. .jpg or .mp4
    
    // Add prefix based on file type so we know what it is
    if (file.fieldname === 'image') {
      cb(null, 'candidate-img-' + uniqueName + extension);
    } else if (file.fieldname === 'video') {
      cb(null, 'candidate-vid-' + uniqueName + extension);
    } else {
      cb(null, 'file-' + uniqueName + extension);
    }
  }
});

// Filter — only allow specific image AND video file types
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];

  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true); // accept image
  } else if (allowedVideoTypes.includes(file.mimetype)) {
    cb(null, true); // accept video
  } else {
    cb(new Error('Only JPG/PNG images and MP4/WEBM videos are allowed'), false);
  }
};

// Final multer setup
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // max 50MB (videos can be large)
  }
});

module.exports = upload;