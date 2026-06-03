/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { OrderService } from './order.service';

const createOrderFromCart = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userId = req.user.userId;
    const { address, couponCode, paymentMethod } = req.body;

    if (!address) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: 'Address required',
      });
    }

    const result = await OrderService.createOrderFromCart(userId, {
      address,
      couponCode,
      paymentMethod,
    }); // ✅

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Order created from cart successfully',
      data: result,
    });
  },
);

const confirmPayment = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const { paymentId } = req.body;

    if (!paymentId) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: 'paymentId required',
      });
    }

    const result = await OrderService.confirmPayment(
      req.user.userId,
      paymentId,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Payment confirmed successfully',
      data: result,
    });
  },
);

const getMyOrders = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await OrderService.getMyOrders(req.user.userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'My orders retrieved successfully',
      data: result,
    });
  },
);

const getAllOrders = catchAsync(async (req, res) => {
  const result = await OrderService.getAllOrders(req.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Orders retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleOrder = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await OrderService.getSingleOrder(
      req.user.userId,
      req.params.orderId,
    );

    // console.log('the controller id is', req.params.orderId);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Order retrieved successfully',
      data: result,
    });
  },
);

const updateOrderStaus = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await OrderService.updateOrderStatus(
      req.params.id,
      req.body.status,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Order status updated successfully',
      data: result,
    });
  },
);

export const OrderController = {
  createOrderFromCart,
  confirmPayment,
  getMyOrders,
  getAllOrders,
  getSingleOrder,
  updateOrderStaus,
};
