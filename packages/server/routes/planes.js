import express from 'express';
import {
  getAllPlanes,
  getPlaneById,
  createPlane,
  updatePlane,
  deletePlane,
  reservePlane,
  getAvailableSlots,
  getPlanesByAirport
} from '../controllers/planesController.js';
import { ensureAuth, ensureAdmin } from '../auth.js';

const router = express.Router();
router.get('/by-airport/:id', ensureAuth, getPlanesByAirport);

router.get('/', getAllPlanes);
router.get('/:id', getPlaneById);
router.post('/', ensureAuth, ensureAdmin, createPlane);
router.put('/:id', ensureAuth, ensureAdmin, updatePlane);
router.delete('/:id', ensureAuth, ensureAdmin, deletePlane);
router.post('/:id/reserve', ensureAuth, reservePlane); // to ostane za uporabnika
router.get('/:id/available-slots',ensureAuth, getAvailableSlots);

export default router;
