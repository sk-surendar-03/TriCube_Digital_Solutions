const express = require('express');
const { getProfile, updateProfile, changePassword } = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getProfile);
router.put('/', requireAuth, updateProfile);
router.post('/change-password', requireAuth, changePassword);

module.exports = router;
