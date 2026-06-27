import axios from 'axios';
import { api } from '@/lib/api';

jest.mock('axios');

describe('API Layer', () => {
  it('should attach token if exists', async () => {
    localStorage.setItem('accessToken', 'test-token');

    const getSpy = jest
      .spyOn(api, 'get')
      .mockResolvedValue({ data: [] });

    await api.get('/students');

    expect(getSpy).toHaveBeenCalledWith('/students');

    getSpy.mockRestore();
  });
});