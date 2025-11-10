import express from 'express';
import { registerUser, getTicket } from '../controllers/userController.js';

const router = express.Router();

router.post('/register', registerUser);
router.get('/ticket/:ticketID', getTicket);

export default router;
