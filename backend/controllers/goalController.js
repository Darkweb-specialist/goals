const Goal = require('../models/Goal');

const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find({ user: req.user.id });
        res.status(200).json(goals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createGoal = async (req, res) => {
    try {
        const { title, description, category, deadline, priority, checklist, learnerType, assignment, disease, recommendation, healthMedicines, healthLogs } = req.body;

        if (!title) {
            return res.status(400).json({ message: 'Please add a title' });
        }

        const goal = await Goal.create({
            user: req.user.id,
            title,
            description,
            category,
            deadline,
            priority,
            checklist,
            learnerType,
            assignment,
            disease,
            recommendation,
            healthMedicines,
            healthLogs
        });

        res.status(201).json(goal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateGoal = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        if (goal.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Validation for Education goals completion
        if (req.body.isCompleted && !goal.isCompleted && (req.body.category || goal.category) === 'Education') {
            const currentChecklist = req.body.checklist || goal.checklist;
            const currentLearnerType = req.body.learnerType || goal.learnerType;
            const hasUnfinishedTasks = currentChecklist.some(item => !item.isCompleted);

            if (hasUnfinishedTasks) {
                return res.status(400).json({ message: 'All checklist items must be completed first.' });
            }

            if (currentLearnerType === 'Slow' && !goal.solvedAssignment) {
                return res.status(400).json({ message: 'Slow learners must upload a solved assignment first.' });
            }
        }

        // Validation for Health goals completion
        if (req.body.isCompleted && !goal.isCompleted && (req.body.category || goal.category) === 'Health') {
            const currentProgress = req.body.progress !== undefined ? req.body.progress : goal.progress;
            const currentDeadline = req.body.deadline || goal.deadline;
            const today = new Date();
            const deadlineDate = new Date(currentDeadline);

            if (currentProgress < 100) {
                return res.status(400).json({ message: 'Health goals require 100% dose adherence to be completed.' });
            }

            if (today < deadlineDate) {
                return res.status(400).json({ message: 'Health goals can only be completed after the deadline passes.' });
            }
        }

        const updatedGoal = await Goal.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });

        res.status(200).json(updatedGoal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        if (goal.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await goal.deleteOne();
        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadSolvedAssignment = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a file' });
        }

        const goal = await Goal.findById(req.params.id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        if (goal.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        goal.solvedAssignment = req.file.filename;
        // Optionally mark progress as 100 or specific status
        // goal.progress = 100; 

        await goal.save();

        res.status(200).json(goal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal, uploadSolvedAssignment };
