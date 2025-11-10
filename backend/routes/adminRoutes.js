import express from 'express';
import {
  loginAdmin,
  getAllUsers,
  verifyTicket,
  addEvent,
  getAllEvents,
  getStats
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.get('/users', protect, getAllUsers);
router.get('/verify/:ticketID', protect, verifyTicket);
router.post('/add-event', protect, addEvent);
router.get('/events', protect, getAllEvents);
router.get('/stats', protect, getStats);

export default router;
