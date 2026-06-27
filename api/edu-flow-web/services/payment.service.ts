import { api } from '@/lib/api';
import { Payment } from '@/types/payment.types';

class PaymentService {
  async getAll() {
    const { data } = await api.get<Payment[]>('/payments');
    return data;
  }

  async getById(id: string) {
    const { data } = await api.get<Payment>(`/payments/${id}`);
    return data;
  }

  async create(body: Partial<Payment>) {
    const { data } = await api.post('/payments', body);
    return data;
  }

  async update(id: string, body: Partial<Payment>) {
    const { data } = await api.patch(`/payments/${id}`, body);
    return data;
  }

  async remove(id: string) {
    const { data } = await api.delete(`/payments/${id}`);
    return data;
  }
}

export const paymentService = new PaymentService();