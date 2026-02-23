import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const GoalForm = ({ goal, onClose, fetchGoals, config }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Personal',
        customCategory: '',
        priority: 'Medium',
        deadline: '',
        progress: 0
    });

    useEffect(() => {
        if (goal) {
            setFormData({
                title: goal.title || '',
                description: goal.description || '',
                category: goal.category || 'Personal',
                customCategory: goal.customCategory || '',
                priority: goal.priority || 'Medium',
                deadline: goal.deadline ? goal.deadline.split('T')[0] : '',
                progress: goal.progress || 0
            });
        }
    }, [goal]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (goal) {
                await axios.put(`/api/goals/${goal._id}`, formData, config);
                toast.success('Goal updated');
            } else {
                await axios.post('/api/goals', formData, config);
                toast.success('Goal created');
            }
            fetchGoals();
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-group">
                <label>Title</label>
                <input name="title" value={formData.title} onChange={handleChange} required />
            </div>
            <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="3"></textarea>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                    <label>Category</label>
                    <select name="category" value={formData.category} onChange={handleChange}>
                        <option value="Personal">Personal</option>
                        <option value="Career">Career</option>
                        <option value="Education">Education</option>
                        <option value="Health">Health</option>
                        <option value="Finance">Finance</option>
                        <option value="Custom">Custom</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Priority</label>
                    <select name="priority" value={formData.priority} onChange={handleChange}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>
            </div>

            {formData.category === 'Custom' && (
                <div className="form-group">
                    <label>Custom Category Name</label>
                    <input name="customCategory" value={formData.customCategory} onChange={handleChange} required />
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                    <label>Deadline</label>
                    <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} />
                </div>
                <div className="form-group">
                    <label>Progress (%)</label>
                    <input type="number" name="progress" min="0" max="100" value={formData.progress} onChange={handleChange} />
                </div>
            </div>

            <div className="btn-group">
                <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, marginTop: 0 }}>{goal ? 'Update' : 'Save'} Goal</button>
            </div>
        </form>
    );
};

export default GoalForm;
