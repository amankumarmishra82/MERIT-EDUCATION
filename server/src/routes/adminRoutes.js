import { Router } from 'express';
import { requireAdmin, requireOwnerAdmin } from '../middleware/auth.js';
import { uploadMaterialFiles, uploadSingleImage } from '../middleware/upload.js';
import * as adminController from '../controllers/adminController.js';
import * as categoryController from '../controllers/categoryController.js';

const router = Router();

// All admin routes require OWNER_ADMIN or TEACHER_ADMIN
router.use(requireAdmin);

// Short-lived direct upload token (bypasses edge proxy body-size limits for 20 MB PDFs)
router.post('/upload-token', adminController.issueUploadToken);

// Dashboard & Analytics
router.get('/dashboard', adminController.getAdminDashboard);
router.get('/analytics', adminController.getAnalytics);

// Students & Inquiries
router.get('/students', adminController.listStudents);
router.patch('/students/:id/toggle', requireOwnerAdmin, adminController.toggleStudentStatus);
router.get('/messages', adminController.listContactMessages);

// Categories
router.post('/categories', categoryController.createCategory);
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);

// Materials (PDFs)
router.get('/materials', adminController.listAllMaterials);
router.post('/materials', uploadMaterialFiles, adminController.createMaterial);
router.put('/materials/:id', uploadMaterialFiles, adminController.updateMaterial);
router.delete('/materials/:id', adminController.deleteMaterial);

// Announcements
router.get('/announcements', adminController.listAllAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.put('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

// Quizzes & Questions
router.get('/quizzes', adminController.listAllQuizzes);
router.get('/quizzes/:id', adminController.getAdminQuiz);
router.post('/quizzes', adminController.createQuiz);
router.put('/quizzes/:id', adminController.updateQuiz);
router.delete('/quizzes/:id', adminController.deleteQuiz);
router.post('/quizzes/:id/questions', uploadSingleImage, adminController.addQuestion);
router.put('/questions/:questionId', uploadSingleImage, adminController.updateQuestion);
router.delete('/questions/:questionId', adminController.deleteQuestion);
router.get('/quizzes/:id/results', adminController.getQuizResults);

// Teacher Profile (Editable by Teacher Admin & Owner Admin)
router.get('/teacher-profile', adminController.getTeacherProfile);
router.put('/teacher-profile', uploadSingleImage, adminController.updateTeacherProfile);

// Owner Admin ONLY: Institute Settings & Administrator Role Management
router.get('/settings', requireOwnerAdmin, adminController.getSiteSettings);
router.put('/settings', requireOwnerAdmin, adminController.updateSiteSettings);
router.get('/admins', requireOwnerAdmin, adminController.listAdmins);
router.post('/admins', requireOwnerAdmin, adminController.createAdmin);
router.patch('/admins/:id/role', requireOwnerAdmin, adminController.updateAdminRole);
router.delete('/admins/:id', requireOwnerAdmin, adminController.deleteAdmin);

export default router;
