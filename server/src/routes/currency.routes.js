import { Router } from 'express';
import { getUsdRates } from '../controllers/currency.controller.js';

const router = Router();

router.get('/usd', getUsdRates);

export default router;
