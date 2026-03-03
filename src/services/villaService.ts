import Villa from '../models/Villa';
import { AppError } from '../utils/AppError';

export class VillaService {
  static async getAllVillas(filters: any) {
    const { city, isDaoVilla, minPrice, maxPrice } = filters;
    let query: any = { isDeleted: false, status: 'ACTIVE' };

    if (city) query['location.city'] = new RegExp(city as string, 'i');
    if (isDaoVilla === 'true') query.isDaoVilla = true;
    if (minPrice || maxPrice) {
      query['pricing.weekday'] = {};
      if (minPrice) query['pricing.weekday'].$gte = Number(minPrice);
      if (maxPrice) query['pricing.weekday'].$lte = Number(maxPrice);
    }

    return await Villa.find(query).populate('hostId', 'name avatar');
  }

  static async getVillaById(id: string) {
    const villa = await Villa.findOne({ _id: id, isDeleted: false }).populate('hostId', 'name avatar');
    if (!villa) throw new AppError('Villa not found', 404);
    return villa;
  }

  static async createVilla(hostId: string, villaData: any) {
    const villa = await Villa.create({ ...villaData, hostId });
    return villa;
  }

  static async getMyVillas(hostId: string) {
    return await Villa.find({ hostId, isDeleted: false });
  }

  static async updateVilla(id: string, hostId: string, villaData: any) {
    const villa = await Villa.findOne({ _id: id, hostId, isDeleted: false });
    if (!villa) throw new AppError('Villa not found or unauthorized', 404);

    Object.assign(villa, villaData);
    await villa.save();
    return villa;
  }

  static async deleteVilla(id: string, hostId: string) {
    const villa = await Villa.findOne({ _id: id, hostId, isDeleted: false });
    if (!villa) throw new AppError('Villa not found or unauthorized', 404);

    villa.isDeleted = true;
    await villa.save();
    return villa;
  }
}
