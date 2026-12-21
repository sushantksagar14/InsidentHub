const express = require('express');
const {
  getIncidents,
  getIncidentStats,
  getIncidentById,
  createIncident,
  updateIncident,
  addNote,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

// All routes below are mounted at /api/incidents in server.js
router.get('/', getIncidents);
router.get('/stats', getIncidentStats); // must be before '/:id', or "stats" would be treated as an id
router.get('/:id', getIncidentById);
router.post('/', createIncident);
router.put('/:id', updateIncident);
router.post('/:id/notes', addNote);
router.delete('/:id', deleteIncident);

module.exports = router;
