const express = require('express');
const {
    getTasks,
    createTask,
    updateTask,
    deleteTask
} = require('../controllers/taskController');

const { verifyToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// All task routes require authentication
router.use(verifyToken);

router
    .route('/')
    .get(getTasks)
    .post(createTask);

router
    .route('/:id')
    .put(updateTask)
    .delete(deleteTask);

module.exports = router;
