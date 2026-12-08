'use strict';
const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const {
  getPublic,
  list,
  create,
  updateOne,
  toggleStatus,
  reorder,
  uploadImage,
  remove,
  CLIENT_UPLOAD_DIR,
  ALLOWED_IMAGE_MIME,
  ALLOWED_IMAGE_EXT,
  MAX_IMAGE_SIZE,
} = require('../controllers/clientController');
const { requireAuth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CLIENT_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
    cb(null, `${crypto.randomBytes(16).toString('hex')}${ext}`);
  },
});

const multerUpload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_IMAGE_MIME.includes(file.mimetype) && ALLOWED_IMAGE_EXT.includes(ext)) {
      return cb(null, true);
    }
    const err = new Error('Only JPEG, PNG, GIF, WebP, or SVG images are allowed');
    err.status = 400;
    return cb(err);
  },
});

function handleClientImageUpload(req, res, next) {
  multerUpload.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ ok: false, message: 'Image file is too large (max 5 MB)' });
      }
      return res.status(400).json({ ok: false, message: err.message });
    }
    return res.status(err.status || 400).json({ ok: false, message: err.message || 'Upload failed' });
  });
}

const router = express.Router();

router.get('/public', getPublic);
router.post('/upload', requireAuth, handleClientImageUpload, uploadImage);
router.put('/reorder', requireAuth, reorder);
router.get('/', requireAuth, list);
router.post('/', requireAuth, create);
router.put('/:id', requireAuth, updateOne);
router.patch('/:id/status', requireAuth, toggleStatus);
router.delete('/:id', requireAuth, remove);

module.exports = router;
