/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { fileUpload } from "../../utils/fileUpload";
import sendResponse from "../../utils/sendResponse";
import { UserService } from "./user.service";
import { userValidation } from "./user.validation";

const createUser = catchAsync(async (req: Request, res: Response) => {
  const user = await UserService.createUser(req);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "user created successfully",
    data: user,
  });
});

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await UserService.getAllUsers(req.query);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "users retrieved successfully",
    data: users,
  });
});

// New: Get current authenticated user
const getSingleUser = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const decodedUser = req.user as any;

    const user = await UserService.getSingleUser(decodedUser.userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Current user retrieved successfully",
      data: user,
    });
  },
);

const getFindUserById = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const decodedUser = req.user as any;

    const user = await UserService.findUserById(decodedUser.userId);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Current user retrieved successfully",
      data: user,
    });
  },
);

const userUpdateProfile = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const decodedUser = req.user as any;

    const parsedData = JSON.parse(req.body.data);

    const validatedData =
      userValidation.updateUserValidationSchema.parse(parsedData);

    let imageUrl = "";

    if (req.file) {
      const uploadResult = await fileUpload.uploadSingleFileToS3(req.file);
      imageUrl = uploadResult?.url as string;
    }

    const payload = {
      ...validatedData,
      profilePicture: imageUrl,
    };

    const result = await UserService.userUpdateProfile(
      decodedUser.userId,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: 201,
      message: "User profile updated successfully",
      data: result,
    });
  },
);

const updateRole = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.updateRole(req.params.id, req.body);

  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "User role updated successfully",
    data: result,
  });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const user = await UserService.deleteUser(req.params.id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User deleted successfully",
    data: user,
  });
});

export const UserController = {
  createUser,
  getAllUsers,
  getSingleUser,
  getFindUserById,
  userUpdateProfile,
  deleteUser,
  updateRole,
};
