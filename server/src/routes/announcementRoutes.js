import { Router } from 'express';
import * as announcementController from '../controllers/announcementController.js';

const router = Router();

router.get('/', announcementController.listAnnouncements);
router.get('/:id', announcementController.getAnnouncementDetail);

export default router;
