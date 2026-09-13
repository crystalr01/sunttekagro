import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingController.js';

const router = express.Router();

router.route('/')
  .get(getSettings)
  .post(updateSettings);

export default router;
