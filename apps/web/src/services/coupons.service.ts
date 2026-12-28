import type { Coupon, PaymentMethod } from '@/types';
import api, { ApiResult, errorMessage } from './api';

export const couponsService = {
  async validateCoupon(code: string, paymentMethod?: PaymentMethod | null) {
    try {
      const response = await api.post<ApiResult<Coupon>>('/coupons/validate', { code: code.toUpperCase(), paymentMethod });
      return response.data.data;
    } catch (error) {
      throw new Error(errorMessage(error, 'Cupón inválido'));
    }
  },
};
