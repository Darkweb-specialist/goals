import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Pencil, Trash2, CheckCircle, Circle } from 'lucide-react';

const GoalItem = ({ goal, fetchGoals, config, onEdit }) => {

    const deleteGoal = async () => {
        if (window.confirm('Are you sure you want to delete this goal?')) {
            try {
                await axios.delete(`/api/goals/${goal._id}`, config);
                toast.success('Goal deleted');
                fetchGoals();
            } catch (err) {
                toast.error('Failed to delete goal');
            }
        }
    };

    const toggleComplete = async () => {
        try {
            await axios.put(`/api/goals/${goal._id}`, { isCompleted: !goal.isCompleted }, config);
            fetchGoals();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const priorityColors = {
        Low: '#10B981',
        Medium: '#F59E0B',
        High: '#EF4444'
    };

    return (
        <div className="goal-card" style={{ opacity: goal.isCompleted ? 0.7 : 1 }}>
            <div className="goal-header">
                <span className="goal-badge">{goal.category}</span>
                <div className="action-btns">
                    <button className="action-btn" onClick={toggleComplete} title="Toggle Complete">
                        {goal.isCompleted ? <CheckCircle size={18} color="var(--success)" /> : <Circle size={18} />}
                    </button>
                    <button className="action-btn" onClick={onEdit} title="Edit"><Pencil size={18} /></button>
                    <button className="action-btn delete" onClick={deleteGoal} title="Delete"><Trash2 size={18} /></button>
                </div>
            </div>
            <h3 style={{ textDecoration: goal.isCompleted ? 'line-through' : 'none', marginBottom: '8px' }}>{goal.title}</h3>
            {goal.description && <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '16px' }}>{goal.description}</p>}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-light)', marginTop: 'auto' }}>
                <span>Priority: <strong style={{ color: priorityColors[goal.priority] }}>{goal.priority}</strong></span>
                {goal.deadline && <span>Due: {new Date(goal.deadline).toLocaleDateString()}</span>}
            </div>

            {!goal.isCompleted && (
                <div className="goal-progress">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-light)' }}>
                        <span>Progress</span>
                        <span>{goal.progress}%</span>
                    </div>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${goal.progress}%` }}></div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GoalItem;
