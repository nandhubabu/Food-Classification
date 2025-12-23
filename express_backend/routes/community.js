const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const { authMiddleware } = require('../middleware/auth');

// Get all questions with filters and pagination
router.get('/questions', async (req, res) => {
  try {
    const { 
      sort = 'recent', 
      tag, 
      search, 
      page = 1, 
      limit = 20,
      unanswered = false 
    } = req.query;

    const query = {};
    
    // Filter by tag
    if (tag) {
      query.tags = tag;
    }
    
    // Filter by search term (title or content)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter for unanswered questions
    if (unanswered === 'true') {
      query.hasAcceptedAnswer = false;
      query.answers = { $size: 0 };
    }

    // Determine sort order
    let sortOption = {};
    switch (sort) {
      case 'recent':
        sortOption = { createdAt: -1 };
        break;
      case 'top':
        sortOption = { votes: -1, createdAt: -1 };
        break;
      case 'unanswered':
        query.hasAcceptedAnswer = false;
        query.answers = { $size: 0 };
        sortOption = { createdAt: -1 };
        break;
      case 'active':
        sortOption = { updatedAt: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const questions = await Question.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('author', 'username email')
      .populate('answers.author', 'username email')
      .lean();

    const total = await Question.countDocuments(query);

    res.json({
      questions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalQuestions: total,
        hasMore: skip + questions.length < total
      }
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ message: 'Failed to fetch questions' });
  }
});

// Get a single question by ID
router.get('/questions/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'username email')
      .populate('answers.author', 'username email');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Increment view count
    question.views += 1;
    await question.save();

    res.json(question);
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ message: 'Failed to fetch question' });
  }
});

// Create a new question (authenticated)
router.post('/questions', authMiddleware, async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const question = new Question({
      author: req.user._id,
      title,
      content,
      tags: tags || []
    });

    await question.save();
    await question.populate('author', 'username email');

    // Award points for asking first question
    const gamificationService = require('../services/gamificationService');
    await gamificationService.awardPoints(req.user._id, 'FIRST_QUESTION', {
      questionId: question._id,
      title: question.title
    });

    res.status(201).json(question);
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({ message: 'Failed to create question' });
  }
});

// Vote on a question (authenticated)
router.put('/questions/:id/vote', authMiddleware, async (req, res) => {
  try {
    const { vote } = req.body; // 1 for upvote, -1 for downvote, 0 to remove vote

    if (![1, -1, 0].includes(vote)) {
      return res.status(400).json({ message: 'Invalid vote value' });
    }

    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if user has already voted
    const existingVoteIndex = question.voters.findIndex(
      v => v.user.toString() === req.user._id.toString()
    );

    if (existingVoteIndex !== -1) {
      const oldVote = question.voters[existingVoteIndex].vote;
      
      if (vote === 0) {
        // Remove vote
        question.voters.splice(existingVoteIndex, 1);
        question.votes -= oldVote;
      } else {
        // Update vote
        question.voters[existingVoteIndex].vote = vote;
        question.votes = question.votes - oldVote + vote;
      }
    } else if (vote !== 0) {
      // Add new vote
      question.voters.push({ user: req.user._id, vote });
      question.votes += vote;
    }

    await question.save();
    res.json({ votes: question.votes, userVote: vote });
  } catch (error) {
    console.error('Error voting on question:', error);
    res.status(500).json({ message: 'Failed to vote on question' });
  }
});

// Add an answer to a question (authenticated)
router.post('/questions/:id/answers', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Answer content is required' });
    }

    const question = await Question.findById(req.params.id);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    const answer = {
      author: req.user._id,
      content
    };

    question.answers.push(answer);
    await question.save();
    await question.populate('answers.author', 'username email');

    const newAnswer = question.answers[question.answers.length - 1];

    // Award points for answering
    const gamificationService = require('../services/gamificationService');
    await gamificationService.awardPoints(req.user._id, 'HELPFUL_ANSWER', {
      questionId: question._id,
      answerId: newAnswer._id
    });

    res.status(201).json(newAnswer);
  } catch (error) {
    console.error('Error adding answer:', error);
    res.status(500).json({ message: 'Failed to add answer' });
  }
});

// Vote on an answer (authenticated)
router.put('/questions/:questionId/answers/:answerId/vote', authMiddleware, async (req, res) => {
  try {
    const { vote } = req.body; // 1 for upvote, -1 for downvote, 0 to remove vote

    if (![1, -1, 0].includes(vote)) {
      return res.status(400).json({ message: 'Invalid vote value' });
    }

    const question = await Question.findById(req.params.questionId);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    const answer = question.answers.id(req.params.answerId);
    
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Check if user has already voted
    const existingVoteIndex = answer.voters.findIndex(
      v => v.user.toString() === req.user._id.toString()
    );

    if (existingVoteIndex !== -1) {
      const oldVote = answer.voters[existingVoteIndex].vote;
      
      if (vote === 0) {
        // Remove vote
        answer.voters.splice(existingVoteIndex, 1);
        answer.votes -= oldVote;
      } else {
        // Update vote
        answer.voters[existingVoteIndex].vote = vote;
        answer.votes = answer.votes - oldVote + vote;
      }
    } else if (vote !== 0) {
      // Add new vote
      answer.voters.push({ user: req.user._id, vote });
      answer.votes += vote;
    }

    await question.save();
    res.json({ votes: answer.votes, userVote: vote });
  } catch (error) {
    console.error('Error voting on answer:', error);
    res.status(500).json({ message: 'Failed to vote on answer' });
  }
});

// Accept an answer (authenticated - only question author)
router.put('/questions/:questionId/answers/:answerId/accept', authMiddleware, async (req, res) => {
  try {
    const question = await Question.findById(req.params.questionId);
    
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if the user is the question author
    if (question.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the question author can accept answers' });
    }

    const answer = question.answers.id(req.params.answerId);
    
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Unaccept all other answers
    question.answers.forEach(a => {
      a.isAccepted = false;
    });

    // Accept this answer
    answer.isAccepted = true;
    question.hasAcceptedAnswer = true;

    await question.save();

    // Award bonus points to answer author
    const gamificationService = require('../services/gamificationService');
    await gamificationService.awardPoints(answer.author, 'ACCEPTED_ANSWER', {
      questionId: question._id,
      answerId: answer._id
    });

    res.json({ message: 'Answer accepted', answer });
  } catch (error) {
    console.error('Error accepting answer:', error);
    res.status(500).json({ message: 'Failed to accept answer' });
  }
});

// Get popular tags
router.get('/tags', async (req, res) => {
  try {
    const tags = await Question.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);

    res.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    res.status(500).json({ message: 'Failed to fetch tags' });
  }
});

// Get user's questions (authenticated)
router.get('/my-questions', authMiddleware, async (req, res) => {
  try {
    const questions = await Question.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .populate('author', 'username')
      .lean();

    res.json(questions);
  } catch (error) {
    console.error('Error fetching user questions:', error);
    res.status(500).json({ message: 'Failed to fetch questions' });
  }
});

// Get user's answers (authenticated)
router.get('/my-answers', authMiddleware, async (req, res) => {
  try {
    const questions = await Question.find({ 'answers.author': req.user._id })
      .populate('author', 'username')
      .populate('answers.author', 'username')
      .lean();

    // Filter to only include the user's answers
    const userAnswers = questions.map(q => ({
      question: {
        _id: q._id,
        title: q.title,
        author: q.author
      },
      answers: q.answers.filter(a => a.author._id.toString() === req.user._id.toString())
    })).filter(item => item.answers.length > 0);

    res.json(userAnswers);
  } catch (error) {
    console.error('Error fetching user answers:', error);
    res.status(500).json({ message: 'Failed to fetch answers' });
  }
});

module.exports = router;
