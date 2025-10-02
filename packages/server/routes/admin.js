import express from 'express';
import { ensureAuth, ensureAdmin } from '../auth.js';
import {
  getAllReservations,
  getAllUsers
} from '../controllers/adminController.js';

const router = express.Router();

router.get('/reservations', ensureAuth, ensureAdmin, getAllReservations);
router.get('/users', ensureAuth, ensureAdmin, getAllUsers);

export default router;
