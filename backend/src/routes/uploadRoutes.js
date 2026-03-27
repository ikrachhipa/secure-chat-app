const express = require('express');
const multer = require('multer');
const path = require('path');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

function checkFileType(file, cb) {
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

router.post('/', protect, upload.single('file'), (req, res) => {
  res.send(`/uploads/${req.file.filename}`);
});

module.exports = router;
