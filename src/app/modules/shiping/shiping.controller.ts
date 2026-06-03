import { Request, Response } from "express";
import { ShipingService } from "./shiping.service";

const createShipping = async (req: Request, res: Response) => {
  try {
    const result = await ShipingService.createShipping(req.body);
    res.status(200).json({
      success: true,
      message: "Shipping rule created successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

const getAllShippings = async (req: Request, res: Response) => {
  try {
    const result = await ShipingService.getAllShippings();
    res.status(200).json({
      success: true,
      message: "Shipping rules retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

const updateShipping = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await ShipingService.updateShipping(id, req.body);
    res.status(200).json({
      success: true,
      message: "Shipping rule updated successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

const deleteShipping = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await ShipingService.deleteShipping(id);
    res.status(200).json({
      success: true,
      message: "Shipping rule deleted successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

export const ShipingController = {
  createShipping,
  getAllShippings,
  updateShipping,
  deleteShipping,
};
