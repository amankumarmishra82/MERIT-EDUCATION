import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as settingsController from '../controllers/settingsController.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { message: 'Too many messages sent. Please try again later.' },
});

router.get('/settings/public', settingsController.getPublicSettings);
router.post('/contact', contactLimiter, settingsController.submitContactForm);

export default router;
