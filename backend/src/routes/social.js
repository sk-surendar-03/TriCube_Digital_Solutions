const express = require('express');
const { getAll, upsertAll, createOne, updateOne, removeOne, getPublic } = require('../controllers/socialController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/public', getPublic);
router.get('/', requireAuth, getAll);
router.post('/', requireAuth, upsertAll);
router.post('/item', requireAuth, createOne);
router.put('/:id', requireAuth, updateOne);
router.delete('/:id', requireAuth, removeOne);

module.exports = router;
