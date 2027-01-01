import { Router } from 'express';
import {
  destroyBooking,
  indexBookings,
  patchBooking,
  showBooking,
  storeBooking,
} from '../controllers/bookings.controller.js';

const router = Router();

router.get('/', indexBookings);
router.get('/:id', showBooking);
router.post('/', storeBooking);
router.patch('/:id', patchBooking);
router.delete('/:id', destroyBooking);

export default router;
