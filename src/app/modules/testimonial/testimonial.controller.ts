import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import httpStatus from "http-status";
import { TestimonialService } from "./testimonial.service";
import { fileUpload } from "../../utils/fileUpload";

const createTestimonial = catchAsync(async (req: Request, res: Response) => {
    const { description, links, profileName, location } = JSON.parse(req.body.data);

    let profilePhoto = "";

    if (req.file) {
        const uploadResult = await fileUpload.uploadSingleFileToS3(req.file);
        profilePhoto = uploadResult?.url as string;
    }

    if (!profilePhoto) {
        return sendResponse(res, {
            statusCode: httpStatus.BAD_REQUEST,
            success: false,
            message: "Profile photo is required",
        });
    }

    const result = await TestimonialService.createTestimonial({
        description,
        links,
        profilePhoto,
        profileName,
        location,
    });

    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Testimonial created successfully",
        data: result,
    });
});

const getAllTestimonials = catchAsync(async (req: Request, res: Response) => {
    const result = await TestimonialService.getAllTestimonials();

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Testimonials fetched successfully",
        data: result,
    });
});

const deleteTestimonial = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await TestimonialService.deleteTestimonial(id);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Testimonial deleted successfully",
        data: result,
    });
});

export const TestimonialController = {
    createTestimonial,
    getAllTestimonials,
    deleteTestimonial,
};
