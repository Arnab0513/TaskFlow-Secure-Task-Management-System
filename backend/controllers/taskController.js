const Task = require('../models/Task');

// @desc    Get all tasks
exports.getTasks = async (req, res, next) => {
    try {
        const userId = req.user.id || req.user._id;
        const tasks = await Task.find({ user_id: userId }).sort({ createdAt: -1 }); // Newest first
        res.json({ success: true, tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new task
exports.createTask = async (req, res, next) => {
    try {
        const userId = req.user.id || req.user._id;

        const newTask = new Task({
            title: req.body.title,
            description: req.body.description,
            completed: req.body.completed || false, // Capture completion status
            user_id: userId
        });

        await newTask.save();

        res.json({ success: true, task: newTask });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update task (used for toggling completion)
exports.updateTask = async (req, res, next) => {
    try {
        const userId = req.user.id || req.user._id;
        
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user_id: userId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        res.json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete task
exports.deleteTask = async (req, res, next) => {
    try {
        const userId = req.user.id || req.user._id;
        await Task.deleteOne({ _id: req.params.id, user_id: userId });
        res.json({ success: true, message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
