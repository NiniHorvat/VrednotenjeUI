import express from 'express';
import {
  getAllAirports,
  getAirportById,
  createAirport,
  updateAirport,
  deleteAirport,
  checkAirportExists 
} from '../controllers/airportsController.js';
import { ensureAuth, ensureAdmin } from '../auth.js';

const router = express.Router();

router.get('/', getAllAirports);
router.get('/check', checkAirportExists);
router.get('/:id', getAirportById);
router.post('/', ensureAuth, ensureAdmin, createAirport);
router.put('/:id', ensureAuth, ensureAdmin, updateAirport);
router.delete('/:id', ensureAuth, ensureAdmin, deleteAirport);

export default router;
