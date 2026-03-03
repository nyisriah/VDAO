import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { VillaService } from '../services/villaService';
import asyncHandler from 'express-async-handler';

export class VillaController {
  static getAllVillas = asyncHandler(async (req: AuthRequest, res: Response) => {
    const villas = await VillaService.getAllVillas(req.query);
    res.status(200).json({ status: 'success', data: villas });
  });

  static getVillaById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const villa = await VillaService.getVillaById(req.params.id);
    res.status(200).json({ status: 'success', data: villa });
  });

  static createVilla = asyncHandler(async (req: AuthRequest, res: Response) => {
    const villa = await VillaService.createVilla(req.user._id, req.body);
    res.status(201).json({ status: 'success', data: villa });
  });

  static getMyVillas = asyncHandler(async (req: AuthRequest, res: Response) => {
    const villas = await VillaService.getMyVillas(req.user._id);
    res.status(200).json({ status: 'success', data: villas });
  });

  static updateVilla = asyncHandler(async (req: AuthRequest, res: Response) => {
    const villa = await VillaService.updateVilla(req.params.id, req.user._id, req.body);
    res.status(200).json({ status: 'success', data: villa });
  });

  static deleteVilla = asyncHandler(async (req: AuthRequest, res: Response) => {
    await VillaService.deleteVilla(req.params.id, req.user._id);
    res.status(200).json({ status: 'success', message: 'Villa deleted successfully' });
  });
}
