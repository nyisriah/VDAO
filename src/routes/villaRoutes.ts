import { Router } from 'express';
import { VillaController } from '../controllers/villaController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { villaSchema } from '../validations/authValidation';
import { UserRole } from '../models/User';

const router = Router();

router.get('/', VillaController.getAllVillas);
router.get('/my', authenticate, authorize(UserRole.HOST, UserRole.ADMIN), VillaController.getMyVillas);
router.get('/:id', VillaController.getVillaById);
router.post('/', authenticate, authorize(UserRole.HOST, UserRole.ADMIN), validate(villaSchema), VillaController.createVilla);
router.patch('/:id', authenticate, authorize(UserRole.HOST, UserRole.ADMIN), validate(villaSchema), VillaController.updateVilla);
router.delete('/:id', authenticate, authorize(UserRole.HOST, UserRole.ADMIN), VillaController.deleteVilla);

export default router;
