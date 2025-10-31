import { ReservationModel, IReservation } from '../models/reservation.model';
import { Logger } from '@ecommerce/common';

export class StockReservationRepository {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async create(reservationData: Partial<IReservation>): Promise<IReservation> {
    const reservation = new ReservationModel(reservationData);
    return await reservation.save();
  }

  async findById(id: string): Promise<IReservation | null> {
    return await ReservationModel.findById(id);
  }

  async findByOrderId(orderId: string): Promise<IReservation | null> {
    return await ReservationModel.findOne({ orderId });
  }

  async findByReservationId(reservationId: string): Promise<IReservation | null> {
    return await ReservationModel.findOne({ reservationId });
  }

  async updateStatus(id: string, status: string): Promise<IReservation | null> {
    return await ReservationModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
  }

  async findByStatus(status: string): Promise<IReservation[]> {
    return await ReservationModel.find({ status });
  }

  async findExpiredReservations(expirationTime: Date): Promise<IReservation[]> {
    return await ReservationModel.find({
      status: 'RESERVED',
      expiresAt: { $lt: expirationTime }
    });
  }

  async findAll(): Promise<IReservation[]> {
    return await ReservationModel.find().sort({ createdAt: -1 });
  }
}
