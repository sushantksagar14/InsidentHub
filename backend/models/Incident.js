const mongoose = require('mongoose');

// Allowed values are exported so the controller can reuse them.
const CATEGORIES = ['Server', 'Network', 'Database', 'Security', 'Application', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

// One entry in the incident's activity timeline.
// type "system" = recorded automatically (created, status changed, ...)
// type "note"   = a work note written by the user
const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['system', 'note'], default: 'system' },
    message: {
      type: String,
      required: [true, 'Activity message is required'],
      trim: true,
      maxlength: [500, 'Note cannot be longer than 500 characters'],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be longer than 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot be longer than 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') },
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: { values: PRIORITIES, message: 'Priority must be one of: ' + PRIORITIES.join(', ') },
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'Open',
    },
    // Name of the person / team working on the incident (optional)
    assignedTo: {
      type: String,
      trim: true,
      maxlength: [50, 'Assigned To cannot be longer than 50 characters'],
      default: '',
    },
    // Set automatically when status becomes "Resolved"
    resolvedAt: {
      type: Date,
      default: null,
    },
    // Timeline of what happened to this incident
    activity: {
      type: [activitySchema],
      default: [],
    },
  },
  {
    // Adds createdAt and updatedAt fields automatically
    timestamps: true,
  }
);

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = { Incident, CATEGORIES, PRIORITIES, STATUSES };
