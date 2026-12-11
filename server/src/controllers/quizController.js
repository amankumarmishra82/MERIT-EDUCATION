import { prisma } from '../config/db.js';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function finalizeAttemptInTx(tx, attemptId, isAuto = false) {
  const attempt = await tx.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          questions: {
            include: { options: true },
            orderBy: { position: 'asc' },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt) {
    throw Object.assign(new Error('Quiz attempt not found.'), { status: 404 });
  }

  if (attempt.status !== 'IN_PROGRESS') {
    return attempt;
  }

  const now = new Date();
  const maxAllowedSeconds = attempt.quiz.durationMinutes * 60;
  const elapsedSeconds = Math.max(
    0,
    Math.min(maxAllowedSeconds, Math.floor((now.getTime() - attempt.startedAt.getTime()) / 1000))
  );

  const answersByQuestionId = new Map(attempt.answers.map((a) => [a.questionId, a]));

  let score = 0;
  let maxScore = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  for (const question of attempt.quiz.questions) {
    const qMarks = Number(question.marks ?? attempt.quiz.marksPerQuestion ?? 1);
    const qNeg = Number(question.negativeMarks ?? attempt.quiz.negativeMarks ?? 0);
    maxScore += qMarks;

    const ans = answersByQuestionId.get(question.id);
    if (!ans || !ans.selectedOptionId) {
      unansweredCount++;
      if (ans) {
        await tx.quizAnswer.update({
          where: { id: ans.id },
          data: { isCorrect: false, marksAwarded: 0 },
        });
      }
      continue;
    }

    const chosenOption = question.options.find((o) => o.id === ans.selectedOptionId);
    if (!chosenOption) {
      unansweredCount++;
      await tx.quizAnswer.update({
        where: { id: ans.id },
        data: { selectedOptionId: null, isCorrect: false, marksAwarded: 0 },
      });
      continue;
    }

    if (chosenOption.isCorrect) {
      correctCount++;
      score += qMarks;
      await tx.quizAnswer.update({
        where: { id: ans.id },
        data: { isCorrect: true, marksAwarded: qMarks },
      });
    } else {
      incorrectCount++;
      score -= qNeg;
      await tx.quizAnswer.update({
        where: { id: ans.id },
        data: { isCorrect: false, marksAwarded: qNeg > 0 ? -qNeg : 0 },
      });
    }
  }

  score = Number(score.toFixed(2));
  maxScore = Number(maxScore.toFixed(2));
  const percentage = maxScore > 0 ? Number(((Math.max(0, score) / maxScore) * 100).toFixed(2)) : 0;

  return tx.quizAttempt.update({
    where: { id: attempt.id },
    data: {
      status: isAuto ? 'AUTO_SUBMITTED' : 'SUBMITTED',
      submittedAt: now,
      score,
      maxScore,
      percentage,
      correctCount,
      incorrectCount,
      unansweredCount,
      timeTakenSeconds: elapsedSeconds,
    },
  });
}

export async function listQuizzes(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const search = String(req.query.search || '').trim();
    const categorySlug = String(req.query.category || '').trim();
    const sort = String(req.query.sort || 'newest');

    const where = { status: 'PUBLISHED' };
    if (categorySlug) {
      where.category = { slug: categorySlug };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'oldest') orderBy = { createdAt: 'asc' };
    else if (sort === 'title') orderBy = { title: 'asc' };
    else if (sort === 'popular') orderBy = { attempts: { _count: 'desc' } };

    const [total, quizzes] = await Promise.all([
      prisma.quiz.count({ where }),
      prisma.quiz.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { questions: true, attempts: true } },
        },
      }),
    ]);

    const formatted = quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      category: q.category,
      durationMinutes: q.durationMinutes,
      marksPerQuestion: q.marksPerQuestion,
      negativeMarks: q.negativeMarks,
      passingPercentage: q.passingPercentage,
      maxAttempts: q.maxAttempts,
      questionCount: q._count.questions,
      attemptCount: q._count.attempts,
      maxMarks: Number((q._count.questions * q.marksPerQuestion).toFixed(2)),
      createdAt: q.createdAt,
    }));

    return res.json({
      quizzes: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getQuizDetails(req, res, next) {
  try {
    const quizId = Number(req.params.id);
    if (!Number.isInteger(quizId)) {
      return res.status(400).json({ message: 'Invalid quiz ID.' });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        questions: { select: { id: true, marks: true } },
      },
    });

    const isAdmin = req.user && (req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN');
    if (!quiz || (quiz.status !== 'PUBLISHED' && !isAdmin)) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const maxMarks = quiz.questions.reduce(
      (sum, q) => sum + Number(q.marks ?? quiz.marksPerQuestion ?? 1),
      0
    );

    let attemptInfo = null;
    if (req.user) {
      const attempts = await prisma.quizAttempt.findMany({
        where: { quizId: quiz.id, userId: req.user.id },
        select: { id: true, status: true },
        orderBy: { startedAt: 'desc' },
      });

      const inProgress = attempts.find((a) => a.status === 'IN_PROGRESS');
      const completedCount = attempts.filter((a) => a.status !== 'IN_PROGRESS').length;

      attemptInfo = {
        usedAttempts: completedCount,
        inProgressAttemptId: inProgress ? inProgress.id : null,
      };
    }

    return res.json({
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        category: quiz.category,
        durationMinutes: quiz.durationMinutes,
        marksPerQuestion: quiz.marksPerQuestion,
        negativeMarks: quiz.negativeMarks,
        passingPercentage: quiz.passingPercentage,
        maxAttempts: quiz.maxAttempts,
        showAnswersAfterSubmission: quiz.showAnswersAfterSubmission,
        questionCount: quiz.questions.length,
        maxMarks: Number(maxMarks.toFixed(2)),
      },
      attemptInfo,
    });
  } catch (err) {
    return next(err);
  }
}

export async function startQuiz(req, res, next) {
  try {
    const quizId = Number(req.params.id);
    if (!Number.isInteger(quizId)) {
      return res.status(400).json({ message: 'Invalid quiz ID.' });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        questions: {
          orderBy: { position: 'asc' },
          include: {
            options: {
              orderBy: { position: 'asc' },
              select: { id: true, optionText: true, position: true }, // NEVER include isCorrect!
            },
          },
        },
      },
    });

    if (!quiz || quiz.status !== 'PUBLISHED') {
      return res.status(404).json({ message: 'Quiz not found or not published.' });
    }

    if (quiz.questions.length === 0) {
      return res.status(400).json({ message: 'This quiz has no questions yet.' });
    }

    // Check existing attempts
    const existingAttempts = await prisma.quizAttempt.findMany({
      where: { quizId, userId: req.user.id },
      orderBy: { startedAt: 'desc' },
    });

    let activeAttempt = existingAttempts.find((a) => a.status === 'IN_PROGRESS');
    const now = Date.now();
    const durationMs = quiz.durationMinutes * 60 * 1000;

    // Auto-submit expired in-progress attempt if found
    if (activeAttempt && now >= activeAttempt.startedAt.getTime() + durationMs) {
      const finalized = await prisma.$transaction((tx) =>
        finalizeAttemptInTx(tx, activeAttempt.id, true)
      );
      return res.json({
        alreadySubmitted: true,
        attemptId: finalized.id,
      });
    }

    if (!activeAttempt) {
      const finishedCount = existingAttempts.filter((a) => a.status !== 'IN_PROGRESS').length;
      if (quiz.maxAttempts > 0 && finishedCount >= quiz.maxAttempts) {
        return res.status(403).json({
          message: `You have reached the maximum allowed attempts (${quiz.maxAttempts}) for this quiz.`,
        });
      }

      const orderedQuestions = quiz.shuffleQuestions
        ? shuffleArray(quiz.questions)
        : quiz.questions;

      const orderSpec = orderedQuestions.map((q) => ({
        questionId: q.id,
        optionIds: (quiz.shuffleOptions ? shuffleArray(q.options) : q.options).map((o) => o.id),
      }));

      activeAttempt = await prisma.quizAttempt.create({
        data: {
          quizId,
          userId: req.user.id,
          status: 'IN_PROGRESS',
          questionOrderJson: JSON.stringify(orderSpec),
        },
      });
    }

    // Reconstruct ordered questions (without answers/explanations)
    let orderSpec = [];
    try {
      orderSpec = JSON.parse(activeAttempt.questionOrderJson || '[]');
    } catch {
      orderSpec = [];
    }

    const questionsById = new Map(quiz.questions.map((q) => [q.id, q]));
    let formattedQuestions = [];

    if (Array.isArray(orderSpec) && orderSpec.length > 0) {
      for (const item of orderSpec) {
        const q = questionsById.get(item.questionId);
        if (!q) continue;
        const optById = new Map(q.options.map((o) => [o.id, o]));
        const orderedOpts = (item.optionIds || []).map((oid) => optById.get(oid)).filter(Boolean);
        formattedQuestions.push({
          id: q.id,
          questionText: q.questionText,
          imagePath: q.imagePath ? `/storage/${q.imagePath}` : null,
          marks: q.marks,
          negativeMarks: q.negativeMarks,
          options: orderedOpts.length > 0 ? orderedOpts : q.options,
        });
      }
    }

    if (formattedQuestions.length === 0) {
      formattedQuestions = quiz.questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        imagePath: q.imagePath ? `/storage/${q.imagePath}` : null,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        options: q.options,
      }));
    }

    const savedAnswers = await prisma.quizAnswer.findMany({
      where: { attemptId: activeAttempt.id },
      select: {
        questionId: true,
        selectedOptionId: true,
        isMarkedForReview: true,
      },
    });

    const remainingSeconds = Math.max(
      0,
      Math.ceil((activeAttempt.startedAt.getTime() + durationMs - now) / 1000)
    );

    return res.json({
      attempt: {
        id: activeAttempt.id,
        startedAt: activeAttempt.startedAt,
        status: activeAttempt.status,
      },
      quiz: {
        id: quiz.id,
        title: quiz.title,
        category: quiz.category,
        durationMinutes: quiz.durationMinutes,
      },
      remainingSeconds,
      questions: formattedQuestions,
      savedAnswers,
    });
  } catch (err) {
    return next(err);
  }
}

export async function saveAnswer(req, res, next) {
  try {
    const attemptId = Number(req.params.attemptId);
    const questionId = Number(req.body.questionId);
    const selectedOptionId =
      req.body.selectedOptionId !== null && req.body.selectedOptionId !== undefined
        ? Number(req.body.selectedOptionId)
        : null;
    const isMarkedForReview = Boolean(req.body.isMarkedForReview);

    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: { quiz: true },
    });

    if (!attempt || attempt.userId !== req.user.id) {
      return res.status(404).json({ message: 'Quiz attempt not found.' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.status(400).json({ message: 'This quiz attempt has already been submitted.' });
    }

    // Check server time expiry (with 10s network tolerance)
    const expiresAt = attempt.startedAt.getTime() + attempt.quiz.durationMinutes * 60 * 1000 + 10000;
    if (Date.now() > expiresAt) {
      await prisma.$transaction((tx) => finalizeAttemptInTx(tx, attempt.id, true));
      return res.json({ autoSubmitted: true, message: 'Time expired. Quiz submitted.' });
    }

    // Verify question belongs to quiz
    const question = await prisma.question.findFirst({
      where: { id: questionId, quizId: attempt.quizId },
      include: { options: { select: { id: true } } },
    });

    if (!question) {
      return res.status(400).json({ message: 'Invalid question for this quiz.' });
    }

    if (
      selectedOptionId !== null &&
      !question.options.some((o) => o.id === selectedOptionId)
    ) {
      return res.status(400).json({ message: 'Invalid option selected.' });
    }

    await prisma.quizAnswer.upsert({
      where: {
        attemptId_questionId: { attemptId, questionId },
      },
      update: {
        selectedOptionId,
        isMarkedForReview,
      },
      create: {
        attemptId,
        questionId,
        selectedOptionId,
        isMarkedForReview,
      },
    });

    return res.json({ saved: true });
  } catch (err) {
    return next(err);
  }
}

export async function submitQuiz(req, res, next) {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: { quiz: true },
    });

    if (!attempt || attempt.userId !== req.user.id) {
      return res.status(404).json({ message: 'Quiz attempt not found.' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return res.json({ attemptId: attempt.id, alreadySubmitted: true });
    }

    const isTimeExpired =
      Date.now() >= attempt.startedAt.getTime() + attempt.quiz.durationMinutes * 60 * 1000;
    const isAuto = Boolean(req.body?.autoSubmitted) || isTimeExpired;

    const finalized = await prisma.$transaction((tx) =>
      finalizeAttemptInTx(tx, attemptId, isAuto)
    );

    return res.json({
      message: 'Quiz submitted successfully.',
      attemptId: finalized.id,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAttemptResult(req, res, next) {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quiz: {
          include: {
            category: { select: { name: true } },
            questions: {
              orderBy: { position: 'asc' },
              include: {
                options: { orderBy: { position: 'asc' } },
              },
            },
          },
        },
        answers: true,
      },
    });

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    const isAdmin = req.user.role === 'OWNER_ADMIN' || req.user.role === 'TEACHER_ADMIN';
    if (attempt.userId !== req.user.id && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to view this result.' });
    }

    // If still in progress and expired, finalize it now
    let finalAttempt = attempt;
    if (attempt.status === 'IN_PROGRESS') {
      const isExpired =
        Date.now() >= attempt.startedAt.getTime() + attempt.quiz.durationMinutes * 60 * 1000;
      if (!isExpired) {
        return res.status(400).json({ message: 'This quiz attempt has not been submitted yet.' });
      }
      finalAttempt = await prisma.$transaction(async (tx) => {
        await finalizeAttemptInTx(tx, attempt.id, true);
        return tx.quizAttempt.findUnique({
          where: { id: attempt.id },
          include: {
            quiz: {
              include: {
                category: { select: { name: true } },
                questions: {
                  orderBy: { position: 'asc' },
                  include: { options: { orderBy: { position: 'asc' } } },
                },
              },
            },
            answers: true,
          },
        });
      });
    }

    const canReview = finalAttempt.quiz.showAnswersAfterSubmission || isAdmin;
    let review = [];

    if (canReview) {
      const ansByQ = new Map(finalAttempt.answers.map((a) => [a.questionId, a]));
      review = finalAttempt.quiz.questions.map((q) => {
        const ans = ansByQ.get(q.id);
        return {
          questionId: q.id,
          questionText: q.questionText,
          explanation: q.explanation,
          selectedOptionId: ans?.selectedOptionId ?? null,
          isCorrect: Boolean(ans?.isCorrect),
          marksAwarded: ans?.marksAwarded ?? 0,
          options: q.options.map((o) => ({
            id: o.id,
            optionText: o.optionText,
            isCorrect: o.isCorrect,
          })),
        };
      });
    }

    return res.json({
      attempt: {
        id: finalAttempt.id,
        status: finalAttempt.status,
        startedAt: finalAttempt.startedAt,
        submittedAt: finalAttempt.submittedAt,
        score: finalAttempt.score,
        maxScore: finalAttempt.maxScore,
        percentage: finalAttempt.percentage,
        correctCount: finalAttempt.correctCount,
        incorrectCount: finalAttempt.incorrectCount,
        unansweredCount: finalAttempt.unansweredCount,
        timeTakenSeconds: finalAttempt.timeTakenSeconds,
      },
      quiz: {
        id: finalAttempt.quiz.id,
        title: finalAttempt.quiz.title,
        passingPercentage: finalAttempt.quiz.passingPercentage,
        showAnswersAfterSubmission: finalAttempt.quiz.showAnswersAfterSubmission,
        category: finalAttempt.quiz.category,
      },
      review,
    });
  } catch (err) {
    return next(err);
  }
}
