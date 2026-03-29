const express = require('express');
const contentController = require('./content.controller');

const router = express.Router();

router.get('/', contentController.getContent);
router.post('/generate', contentController.generateContent);

module.exports = router;
