/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { CartService } from './cart.service';

const addToCart = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const result = await CartService.addToCart(userId, req.body);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Product added to cart',
      data: result,
    });
  },
);

const updateQuantity = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const { cartItemId } = req.params;
    const { quantity } = req.body;

    const result = await CartService.updateCartItemQuantity(
      userId,
      cartItemId,
      quantity,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Cart item quantity updated',
      data: result,
    });
  },
);

const removeItem = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const { cartItemId } = req.params;

    const result = await CartService.removeCartItem(userId, cartItemId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Item removed from cart',
      data: result,
    });
  },
);

const getMyCart = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const result = await CartService.getMyCart(userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Cart retrieved successfully',
      data: result,
    });
  },
);

const margeCart = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const { items } = req.body;

    const result = await CartService.mergeCart(userId, items);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Cart merged successfully',
      data: result,
    });
  },
);

export const CartController = {
  addToCart,
  updateQuantity,
  removeItem,
  getMyCart,
  margeCart,
};
