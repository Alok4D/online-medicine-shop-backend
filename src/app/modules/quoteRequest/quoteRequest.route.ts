/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { UserRole } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { fileUpload } from '../../utils/fileUpload';
import { QuoteRequestController } from './quoteRequest.controller';
import { createQuoteRequestSchema } from './quoteRequest.validation';

const router = express.Router();

const parseData = (req: any, res: any, next: any) => {
  try {
    if (req.body.data) {
      req.body =
        typeof req.body.data === 'string'
          ? JSON.parse(req.body.data)
          : req.body.data;
    } else if (req.body.items && typeof req.body.items === 'string') {
      const parsed = JSON.parse(req.body.items);
      if (typeof parsed === 'object' && !Array.isArray(parsed)) {
        req.body = parsed;
      } else {
        req.body.items = parsed;
      }
    }
  } catch (err: any) {
    // console.log(err);
    //
  }
  next();
};

router.post(
  '/',
  auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN),
  fileUpload.documentUpload.single('file'),
  parseData,
  validateRequest(createQuoteRequestSchema),
  QuoteRequestController.createQuoteRequest,
);

router.get(
  '/',
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  QuoteRequestController.getAllQuoteRequests,
);

router.get(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  QuoteRequestController.getSingleQuoteRequest,
);
router.patch(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  QuoteRequestController.updateQuoteRequest,
);
router.delete(
  '/:id',
  auth(UserRole.ADMIN, UserRole.SUPERADMIN),
  QuoteRequestController.deleteQuoteRequest,
);

export const QuoteRequestRoutes = router;
