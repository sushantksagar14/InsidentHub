const { Incident, CATEGORIES, PRIORITIES, STATUSES } = require('../models/Incident');

// ---------- Helper functions ----------

// Returns true if the id looks like a MongoDB ObjectId (24 hexadecimal characters)
const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Escapes special characters so user text can be used safely inside a RegExp
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Picks only the fields we allow the client to send (ignores anything else)
const pickIncidentFields = (body = {}) => {
  const allowed = ['title', 'description', 'category', 'priority', 'status', 'assignedTo'];
  const data = {};
  allowed.forEach((field) => {
    if (body[field] !== undefined) {
      data[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  });
  return data;
};

// Validates incident data and returns a list of error messages.
// isUpdate = true means fields are optional (e.g. only updating the status).
const validateIncident = (data, isUpdate = false) => {
  const errors = [];

  const checkText = (field, label) => {
    const value = data[field];
    if (value === undefined) {
      if (!isUpdate) errors.push(`${label} is required`);
    } else if (typeof value !== 'string' || value === '') {
      errors.push(`${label} cannot be empty`);
    }
  };

  const checkOption = (field, label, options, required) => {
    const value = data[field];
    if (value === undefined) {
      if (required && !isUpdate) errors.push(`${label} is required`);
    } else if (!options.includes(value)) {
      errors.push(`${label} must be one of: ${options.join(', ')}`);
    }
  };

  checkText('title', 'Title');
  checkText('description', 'Description');
  checkOption('category', 'Category', CATEGORIES, true);
  checkOption('priority', 'Priority', PRIORITIES, true);
  checkOption('status', 'Status', STATUSES, false); // optional, defaults to Open

  // assignedTo is optional and may be empty (= unassigned)
  if (data.assignedTo !== undefined && typeof data.assignedTo !== 'string') {
    errors.push('Assigned To must be text');
  }

  return errors;
};

// Sort options for the incident list
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
  priority: { priorityRank: -1, createdAt: -1 }, // Critical first
};

// ---------- Controllers ----------

// GET /api/incidents - fetch incidents
// Optional query parameters: search, status, priority, category, sort
// Example: /api/incidents?search=vpn&status=Open&sort=priority
const getIncidents = async (req, res, next) => {
  try {
    const { search = '', status = '', priority = '', category = '', sort = 'newest' } = req.query;

    // Check the query values before using them
    const errors = [];
    if (status && !STATUSES.includes(status)) errors.push(`Invalid status filter: ${status}`);
    if (priority && !PRIORITIES.includes(priority)) errors.push(`Invalid priority filter: ${priority}`);
    if (category && !CATEGORIES.includes(category)) errors.push(`Invalid category filter: ${category}`);
    if (!SORT_OPTIONS[sort]) errors.push(`Invalid sort option: ${sort}`);
    if (typeof search !== 'string') errors.push('Search must be text');
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Invalid query parameters', errors });
    }

    // Build the MongoDB filter only from the values that were given
    const filter = {};
    if (search.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    // An aggregation pipeline is used so we can sort by priority level
    // (alphabetical order of "Low/Medium/High/Critical" would be wrong).
    const incidents = await Incident.aggregate([
      { $match: filter },
      { $addFields: { priorityRank: { $indexOfArray: [PRIORITIES, '$priority'] } } },
      { $sort: SORT_OPTIONS[sort] },
      { $project: { activity: 0, priorityRank: 0 } }, // the list does not need the timeline
    ]);

    res.status(200).json(incidents);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/stats - dashboard counts calculated by MongoDB
const getIncidentStats = async (req, res, next) => {
  try {
    // Group all incidents by status and count each group
    const groups = await Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

    const stats = { total: 0, open: 0, inProgress: 0, resolved: 0, criticalActive: 0 };
    groups.forEach((g) => {
      stats.total += g.count;
      if (g._id === 'Open') stats.open = g.count;
      if (g._id === 'In Progress') stats.inProgress = g.count;
      if (g._id === 'Resolved') stats.resolved = g.count;
    });

    // Critical incidents that are not resolved yet
    stats.criticalActive = await Incident.countDocuments({
      priority: 'Critical',
      status: { $ne: 'Resolved' },
    });

    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id - fetch one incident (including its activity timeline)
const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents - create a new incident
const createIncident = async (req, res, next) => {
  try {
    const data = pickIncidentFields(req.body);
    const errors = validateIncident(data, false);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const status = data.status || 'Open';
    const incident = new Incident(data);
    if (status === 'Resolved') incident.resolvedAt = new Date();
    incident.activity.push({
      message: `Incident created with status "${status}" and priority "${data.priority}"`,
    });
    if (data.assignedTo) {
      incident.activity.push({ message: `Assigned to ${data.assignedTo}` });
    }

    await incident.save();
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// PUT /api/incidents/:id - update an incident (all or some fields)
const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }

    const data = pickIncidentFields(req.body);
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided to update' });
    }

    const errors = validateIncident(data, true);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Record what changed in the activity timeline
    const log = (message) => incident.activity.push({ message });

    if (data.status && data.status !== incident.status) {
      log(`Status changed from "${incident.status}" to "${data.status}"`);
      // Set or clear the resolved date
      incident.resolvedAt = data.status === 'Resolved' ? new Date() : null;
    }
    if (data.priority && data.priority !== incident.priority) {
      log(`Priority changed from "${incident.priority}" to "${data.priority}"`);
    }
    if (data.category && data.category !== incident.category) {
      log(`Category changed from "${incident.category}" to "${data.category}"`);
    }
    if (data.assignedTo !== undefined && data.assignedTo !== (incident.assignedTo || '')) {
      log(data.assignedTo ? `Assigned to ${data.assignedTo}` : 'Incident unassigned');
    }
    const changedText = ['title', 'description'].filter(
      (field) => data[field] !== undefined && data[field] !== incident[field]
    );
    if (changedText.length > 0) {
      log(`Updated ${changedText.join(' and ')}`);
    }

    // Copy the new values onto the document and save (schema validation runs on save)
    Object.assign(incident, data);
    await incident.save();

    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents/:id/notes - add a work note to the timeline
const addNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ message: 'Validation failed', errors: ['Note cannot be empty'] });
    }
    if (text.length > 500) {
      return res
        .status(400)
        .json({ message: 'Validation failed', errors: ['Note cannot be longer than 500 characters'] });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    incident.activity.push({ type: 'note', message: text });
    await incident.save();

    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/incidents/:id - delete an incident
const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ message: 'Invalid incident ID' });
    }

    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    res.status(200).json({ message: 'Incident deleted successfully', id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidents,
  getIncidentStats,
  getIncidentById,
  createIncident,
  updateIncident,
  addNote,
  deleteIncident,
};
