const multer = require('multer');

// Memory storage to process file validation in-buffer
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('INVALID_FILE_TYPE: Only JPG, PNG, and WEBP image uploads are permitted.'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Strict 5 MB file size boundary limit
  },
  fileFilter: fileFilter
});

const validateUploadMiddleware = (req, res, next) => {
  const singleUpload = upload.single('itemImage');

  singleUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'FILE_SIZE_EXCEEDED',
          message: 'File upload exceeds maximum non-functional quality constraint limit of 5 MB.'
        });
      }
      return res.status(400).json({ error: err.code, message: err.message });
    } else if (err) {
      return res.status(400).json({ error: 'VALIDATION_FAILED', message: err.message });
    }
    next();
  });
};

module.exports = validateUploadMiddleware;