import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as quizController from '../controllers/quizController.js';

const router = Router();

router.get('/', quizController.listQuizzes);
router.get('/:id', quizController.getQuizDetails);
router.post('/:id/start', requireAuth, quizController.startQuiz);
router.post('/attempts/:attemptId/answers', requireAuth, quizController.saveAnswer);
router.post('/attempts/:attemptId/submit', requireAuth, quizController.submitQuiz);
router.get('/attempts/:attemptId/result', requireAuth, quizController.getAttemptResult);

export default router;
