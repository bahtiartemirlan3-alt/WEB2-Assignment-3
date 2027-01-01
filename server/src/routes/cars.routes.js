import { Router } from 'express';
import {
  destroyCar,
  indexCars,
  patchCar,
  showCar,
  showCarBookings,
  storeCar,
} from '../controllers/cars.controller.js';

const router = Router();

router.get('/', indexCars);
router.get('/:id', showCar);
router.get('/:id/bookings', showCarBookings);
router.post('/', storeCar);
router.patch('/:id', patchCar);
router.delete('/:id', destroyCar);

export default router;
