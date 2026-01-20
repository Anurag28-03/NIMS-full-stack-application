import express from 'express';
import { getSettings, updateSettings, streamSettings } from '../controller/settingsController.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', updateSettings);
router.get('/stream', streamSettings);

export default router;
