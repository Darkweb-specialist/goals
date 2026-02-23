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
            enum: ['Personal', 'Career', 'Education', 'Health', 'Finance', 'Custom'],
            default: 'Personal',
        },
        customCategory: {
            type: String, // Used if category is Custom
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
    },
    { timestamps: true }
);

module.exports = mongoose.model('Goal', GoalSchema);
