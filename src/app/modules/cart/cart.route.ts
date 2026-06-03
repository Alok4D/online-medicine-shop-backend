import { UserRole } from '@prisma/client';
import { Router } from 'express';
import auth from '../../middlewares/auth';
import { CartController } from './cart.controller';

const router = Router();

router.post('/add', auth(UserRole.USER), CartController.addToCart);
router.get('/my-cart', auth(UserRole.USER), CartController.getMyCart);

router.post('/merge', auth(), CartController.margeCart);

router.patch(
  '/item/:cartItemId',
  auth(UserRole.USER),
  CartController.updateQuantity,
);
router.delete(
  '/item/:cartItemId',
  auth(UserRole.USER),
  CartController.removeItem,
);

export const CartRoutes = router;
