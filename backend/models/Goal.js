const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    category: {
      type: String,
      enum: ['Education', 'Health'],
      default: 'Education',
    },
    customCategory: {
      type: String,
    },
    deadline: {
      type: Date,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    checklist: [
      {
        title: String,
        isCompleted: {
          type: Boolean,
          default: false,
        },
      },
    ],
    learnerType: {
      type: String,
      enum: ['Fast', 'Slow', 'Normal'],
      default: 'Normal',
    },
    assignment: {
      type: String,
    },
    solvedAssignment: {
      type: String,
    },
    disease: {
      type: String,
    },
    recommendation: {
      type: String,
    },
    healthMedicines: [
      {
        name: String,
        timings: [String], // morning, evening, night
        stomach: String,   // Full Stomach, Empty Stomach
      }
    ],
    healthLogs: [
      {
        date: String, // YYYY-MM-DD
        completedDoses: [
          {
            medicineName: String,
            timing: String,
          }
        ]
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Goal', GoalSchema);
