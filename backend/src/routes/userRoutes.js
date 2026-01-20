import express from 'express';
import { getUsers, login, signup, verify, updateUserTabs } from '../controller/userController.js';
import isSuperAdmin from '../middleware/isSuperAdmin.js';
import isAdminOrSuperAdmin from '../middleware/isAdminOrSuperAdmin.js';

const router = express.Router();

// Only SuperAdmin can create users/admins
router.post('/signup', isSuperAdmin, signup);
// update per-user tabs (Admin or SuperAdmin)
router.put('/:id/tabs', isAdminOrSuperAdmin, updateUserTabs);
router.post('/login', login);
router.get('/verify', verify);
router.get('/', getUsers);

export default router;