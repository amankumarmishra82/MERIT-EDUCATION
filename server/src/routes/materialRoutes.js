import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as materialController from '../controllers/materialController.js';

const router = Router();

router.get('/', materialController.listMaterials);
router.get('/:id', materialController.getMaterialDetail);
router.get('/:id/sample', materialController.streamSamplePdf);
router.get('/:id/full', requireAuth, materialController.streamFullPdf);
router.get('/:id/download', requireAuth, materialController.downloadFullPdf);

export default router;
