import { UserFeedback } from '../models/UserFeedback.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function submitFeedback(req, res, next) {
  try {
    const { rating, comment } = req.body || {};
    const numRating = Number(rating);

    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      throw new AppError(422, 'Rating must be an integer between 1 and 5');
    }

    let cleanComment = null;
    if (comment !== undefined && comment !== null) {
      if (typeof comment !== 'string') {
        throw new AppError(422, 'Comment must be plain text');
      }
      const trimmed = comment.trim();
      if (trimmed.length > 1000) {
        throw new AppError(422, 'Comment cannot exceed 1000 characters');
      }
      cleanComment = trimmed || null;
    }

    const feedback = await UserFeedback.create({
      userId: req.user._id,
      rating: numRating,
      comment: cleanComment,
    });

    return sendSuccess(res, 201, 'Thank you for your feedback!', {
      feedback: {
        _id: feedback._id,
        rating: feedback.rating,
        comment: feedback.comment,
        createdAt: feedback.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}
