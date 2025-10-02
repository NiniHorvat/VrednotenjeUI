import express from 'express';
import { ensureAuth } from '../auth.js';
import {
  getMyReservations,
  cancelReservation
} from '../controllers/reservationsController.js';

const router = express.Router();

router.get('/reservations', ensureAuth, getMyReservations);
router.delete('/reservations/:id', ensureAuth, cancelReservation);

export default router;
