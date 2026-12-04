import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeModification } from '../middleware/authorize.js';
import {
  getWatchlist,
  addMovie,
  updateMovie,
  deleteMovie,
} from '../utils/db.js';

const router = express.Router();

// Protect all /api/watchlist routes with authentication (returns 401 if missing/invalid/expired)
router.use(authenticate);

// Helper to match ID type in users.json (handles both numeric and string IDs)
function parseId(rawId) {
  const num = Number(rawId);
  return Number.isNaN(num) ? rawId : num;
}

// GET /api/watchlist/:userId
// Accessible by any authenticated user regardless of role
router.get('/:userId', (req, res) => {
  const userId = parseId(req.params.userId);
  const watchlist = getWatchlist(userId);

  if (watchlist === null) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.status(200).json(watchlist);
});

// POST /api/watchlist/:userId/movies
// Parents can add to any user's watchlist; children can only add to their own (else 403)
router.post('/:userId/movies', authorizeModification, (req, res) => {
  const userId = parseId(req.params.userId);
  const { title, genre } = req.body || {};

  if (!title || !genre) {
    return res.status(400).json({ error: 'Title and genre are required.' });
  }

  const movie = addMovie(userId, { title, genre });

  if (!movie) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.status(201).json(movie);
});

// PUT /api/watchlist/:userId/movies/:movieId
// Parents can update any user's movie; children can only update their own (else 403)
router.put('/:userId/movies/:movieId', authorizeModification, (req, res) => {
  const userId = parseId(req.params.userId);
  const movieId = parseId(req.params.movieId);

  const updatedMovie = updateMovie(userId, movieId, req.body || {});

  if (!updatedMovie) {
    return res.status(404).json({ error: 'User or movie not found.' });
  }

  return res.status(200).json(updatedMovie);
});

// DELETE /api/watchlist/:userId/movies/:movieId
// Parents can delete from any user's watchlist; children can only delete from their own (else 403)
router.delete('/:userId/movies/:movieId', authorizeModification, (req, res) => {
  const userId = parseId(req.params.userId);
  const movieId = parseId(req.params.movieId);

  const deleted = deleteMovie(userId, movieId);

  if (!deleted) {
    return res.status(404).json({ error: 'User or movie not found.' });
  }

  return res.status(200).json({ message: 'Movie removed from watchlist.' });
});

export default router;
