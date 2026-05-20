const multer = require('multer');

// Configure local storage for multer
const storage = multer.memoryStorage(); // Using memory storage since we might want to upload to S3 right after

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
});

module.exports = upload;
