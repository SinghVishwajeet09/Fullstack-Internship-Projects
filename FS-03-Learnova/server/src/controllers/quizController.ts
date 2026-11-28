import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const submitQuiz = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { quizId } = req.params;
    const { answers } = req.body; // map of questionId -> selectedOptionId

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found' });
      return;
    }

    let correctCount = 0;
    const detailedResults: any[] = [];

    quiz.questions.forEach((q) => {
      const selectedOptionId = answers[q.id];
      const correctOption = q.options.find((opt) => opt.isCorrect);
      const isCorrect = correctOption?.id === selectedOptionId;

      if (isCorrect) correctCount++;

      detailedResults.push({
        questionId: q.id,
        questionText: q.questionText,
        selectedOptionId,
        correctOptionId: correctOption?.id,
        isCorrect,
        explanation: q.explanation,
      });
    });

    const score = quiz.questions.length > 0 ? Math.round((correctCount / quiz.questions.length) * 100) : 100;
    const isPassed = score >= quiz.passingScore;

    // Save attempt record
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: req.user.userId,
        quizId,
        score,
        isPassed,
        answers: detailedResults,
      },
    });

    res.json({
      success: true,
      score,
      isPassed,
      passingScore: quiz.passingScore,
      results: detailedResults,
      attemptId: attempt.id,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || 'Failed to submit quiz' });
  }
};
