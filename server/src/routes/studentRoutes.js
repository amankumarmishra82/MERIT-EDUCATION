import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as studentController from '../controllers/studentController.js';

const router = Router();

router.use(requireAuth);

router.get('/dashboard', studentController.getDashboard);
router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);
router.get('/bookmarks', studentController.listBookmarks);
router.post('/bookmarks', studentController.addBookmark);
router.delete('/bookmarks/:id', studentController.removeBookmark);
router.get('/downloads', studentController.listDownloads);
router.get('/quiz-history', studentController.listQuizHistory);

export default router;
