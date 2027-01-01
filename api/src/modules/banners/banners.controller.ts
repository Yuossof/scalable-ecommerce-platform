import type { NextFunction, Request, Response } from "express";
import { BannersService } from "./banners.service.js";
import type { CreateBannerDTO, UpdateBannerDTO } from "./banners.types.js";

export class BannersController {
  private bannersService: BannersService;

  constructor(bannersService: BannersService) {
    this.bannersService = bannersService;
  }

  getBanners = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const banners = await this.bannersService.listAll();
      return res.status(200).json({
        data: banners,
      });
    } catch (error) {
      next(error);
    }
  };

  getBannerById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const banner = await this.bannersService.getById(id);
      return res.status(200).json({
        data: banner,
      });
    } catch (error) {
      next(error);
    }
  };

  createBanner = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = (req.body ?? {}) as CreateBannerDTO;
      const newBanner = await this.bannersService.create(data, req.file);
      return res.status(201).json({
        data: newBanner,
      });
    } catch (error) {
      next(error);
    }
  };

  updateBanner = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const data = (req.body ?? {}) as UpdateBannerDTO;
      const updatedBanner = await this.bannersService.update(id, data, req.file);
      return res.status(200).json({
        data: updatedBanner,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteBanner = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      await this.bannersService.delete(id);
      return res.status(200).json({
        success: true,
        message: "Banner deleted",
      });
    } catch (error) {
      next(error);
    }
  };
}
