import { api } from '@/lib/api';

export type TestDto = {
  id: string;
  title?: string;
  description?: string;
  createdAt?: string;
  authorId?: string;
};

// Backend Prisma models for Tests:
// - Test: { id, courseId, groupId, teacherId, scheduledAt, questions, attempts }
// - Question: { id, text, options }
export type Test = {
  id: string;
  courseId: string;
  groupId: string;
  teacherId: string;
  scheduledAt: string;
};

export type TestQuestion = {
  id: string;
  text: string;
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
  }>;
};

export type Attempt = {
  id: string;
  testId: string;
  studentId: string;
  startedAt: string;
  finishedAt: string | null;
  score: number;
};

class TestService {
  async listTests() {
    const { data } = await api.get('/tests');
    return data;
  }

  async getTest(id: string) {
    const { data } = await api.get(`/tests/${id}`);
    return data;
  }

  async createTest(payload: any) {
    const { data } = await api.post('/tests', payload);
    return data;
  }

  async updateTest(id: string, payload: any) {
    const { data } = await api.patch(`/tests/${id}`, payload);
    return data;
  }

  async deleteTest(id: string) {
    const { data } = await api.delete(`/tests/${id}`);
    return data;
  }

  async startAttempt(testId: string, studentId?: string) {
    const { data } = await api.post(
      `/tests/${testId}/attempts/start`,
      { studentId },
    );
    return data;
  }

  async getAttemptQuestions(attemptId: string) {
    const { data } = await api.get(
      `/tests/attempts/${attemptId}/questions`,
    );
    return data;
  }

  async submitAttempt(attemptId: string, answers: any[]) {
    const { data } = await api.post(
      `/tests/attempts/${attemptId}/submit`,
      { answers },
    );
    return data;
  }
}

export const testService = new TestService();

