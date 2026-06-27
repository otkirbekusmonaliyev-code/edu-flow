import { studentService } from '@/services/student.service';
import { api } from '@/lib/api';

jest.mock('@/lib/api');

describe('Student Service', () => {
  it('should return students list', async () => {
    (api.get as jest.Mock).mockResolvedValue({
      data: [{ id: '1', name: 'Test' }],
    });

    const result = await studentService.getAll();

    expect(result).toHaveLength(1);
  });
});