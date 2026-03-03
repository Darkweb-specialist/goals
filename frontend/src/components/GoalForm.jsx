import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Plus, Trash2 } from 'lucide-react';

const GoalForm = ({ goal, onClose, fetchGoals, config }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Education',
        customCategory: '',
        priority: 'Medium',
        deadline: '',
        progress: 0,
        checklist: [],
        learnerType: 'Normal',
        assignment: '',
        disease: '',
        recommendation: '',
        healthMedicines: [], // Structured health data
    });

    useEffect(() => {
        if (goal) {
            setFormData({
                title: goal.title || '',
                description: goal.description || '',
                category: goal.category || 'Education',
                customCategory: goal.customCategory || '',
                priority: goal.priority || 'Medium',
                deadline: goal.deadline ? goal.deadline.split('T')[0] : '',
                progress: goal.progress || 0,
                checklist: goal.checklist || [],
                learnerType: goal.learnerType || 'Normal',
                assignment: goal.assignment || '',
                disease: goal.disease || '',
                recommendation: goal.recommendation || '',
                healthMedicines: goal.healthMedicines || [],
            });
        }
    }, [goal]);

    useEffect(() => {
        if (formData.category === 'Education') {
            const newChecklist = formData.checklist.length === 0 ? [{ title: '', isCompleted: false }] : formData.checklist;
            let newAssignment = formData.assignment;

            if (!goal || !goal.assignment || goal.assignment === formData.assignment) {
                if (formData.learnerType === 'Slow') {
                    switch (formData.title) {
                        case 'OS': newAssignment = 'OS Assignment (Slow Learner): Provide definition of Paging. Watch the MIT OS Lecture chapter 2 video twice before attempting exercises. Solve textbook questions 1-5 only.'; break;
                        case 'MCMP': newAssignment = 'MCMP Assignment (Slow Learner): Focus solely on understanding the 8085 Microprocessor architecture block diagram. Draw it out 3 times on paper. Do not move to coding yet.'; break;
                        case 'DBMS': newAssignment = 'DBMS Assignment (Slow Learner): Review Normalization (1NF to 3NF) using real-world spreadsheet examples. Write down 5 basic SQL JOIN queries and test them before taking the quiz.'; break;
                        case 'Maths': newAssignment = 'Maths Assignment (Slow Learner): Complete practice sheet 4A without a calculator. Write out every single step for integrals. Attend the Tuesday extra-help tutoring session.'; break;
                        case 'HRM': newAssignment = 'HRM Assignment (Slow Learner): Read Chapter 3 on Employee Retention. Write a short 200-word summary of the Maslow Motivation theory and how it applies to modern offices.'; break;
                        default: newAssignment = 'Paced Track: Review concepts carefully twice, use flashcards for memorization, and complete the basic level exercises.';
                    }
                } else if (formData.learnerType === 'Fast') {
                    newAssignment = 'Fast Track: Complete advanced exercises, skip introductory concepts, and teach a peer what you learned today.';
                } else {
                    newAssignment = 'Normal Pace: Review material and complete standard exercises.';
                }
            }

            setFormData((prev) => ({ ...prev, checklist: newChecklist, assignment: newAssignment }));
        } else if (formData.category === 'Health') {
            // AI Recommendations for Health
            let rec = '';
            switch (formData.title) {
                case 'Diabetes': rec = 'Monitor blood sugar levels regularly, maintain a diet low in refined sugars, and walk at least 30 minutes daily. Ensure you carry a sweet snack for emergency hypoglycemia.'; break;
                case 'Hypertension': rec = 'Limit salt intake to less than 2300mg/day, practice deep breathing exercises daily, and monitor blood pressure morning and night.'; break;
                case 'Migraine': rec = 'Identify triggers (light/sound), stay hydrated, and maintain a consistent sleep schedule. Avoid excessive screen time during the early symptoms.'; break;
                case 'Asthma': rec = 'Keep your rescue inhaler accessible, avoid known allergens like dust or pollen, and perform light lung capacity exercises.'; break;
                case 'Fever': rec = 'Rest completely, hydrate with electrolytes, and monitor temperature every 4 hours. Consult a doctor if temperature exceeds 103°F.'; break;
                default: rec = 'Maintain a balanced diet, prioritize 7-8 hours of sleep, and stay physically active for overall health recovery.';
            }
            if (rec !== formData.recommendation) {
                setFormData(prev => ({ ...prev, recommendation: rec }));
            }
        }
    }, [formData.learnerType, formData.category, formData.title]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addChecklistItem = () => {
        setFormData({
            ...formData,
            checklist: [...formData.checklist, { title: '', isCompleted: false }],
        });
    };

    const updateChecklistTitle = (index, value) => {
        const newList = [...formData.checklist];
        newList[index].title = value;
        setFormData({ ...formData, checklist: newList });
    };

    const removeChecklistItem = (index) => {
        const newList = formData.checklist.filter((_, i) => i !== index);
        setFormData({ ...formData, checklist: newList });
    };

    const addHealthMedicine = () => {
        setFormData({
            ...formData,
            healthMedicines: [...formData.healthMedicines, { name: '', timings: [], stomach: 'Full Stomach' }],
        });
    };

    const updateHealthMedicine = (index, field, value) => {
        const newList = [...formData.healthMedicines];
        if (field === 'timing') {
            const currentTimings = newList[index].timings;
            if (currentTimings.includes(value)) {
                newList[index].timings = currentTimings.filter(t => t !== value);
            } else {
                newList[index].timings = [...currentTimings, value];
            }
        } else {
            newList[index][field] = value;
        }
        setFormData({ ...formData, healthMedicines: newList });
    };

    const removeHealthMedicine = (index) => {
        const newList = formData.healthMedicines.filter((_, i) => i !== index);
        setFormData({ ...formData, healthMedicines: newList });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Calculate progress for Education checklist
            let submitData = { ...formData };
            if (submitData.category === 'Education' && submitData.checklist.length > 0) {
                const completed = submitData.checklist.filter((c) => c.isCompleted).length;
                submitData.progress = Math.round((completed / submitData.checklist.length) * 100);
            }

            if (goal) {
                await axios.put(`/api/goals/${goal._id}`, submitData, config);
                toast.success('Goal updated');
            } else {
                await axios.post('/api/goals', submitData, config);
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
            {formData.category === 'Education' ? (
                <div className="form-group">
                    <label>Select Subject</label>
                    <select name="title" value={formData.title} onChange={handleChange} required>
                        <option value="" disabled>-- Choose a Subject --</option>
                        <option value="OS">1) OS</option>
                        <option value="MCMP">2) MCMP</option>
                        <option value="DBMS">3) DBMS</option>
                        <option value="Maths">4) Maths</option>
                        <option value="HRM">5) HRM</option>
                    </select>
                </div>
            ) : formData.category === 'Health' ? (
                <div className="form-group">
                    <label>Select Disease/Health Issue</label>
                    <select name="title" value={formData.title} onChange={handleChange} required>
                        <option value="" disabled>-- Select Health Condition --</option>
                        <option value="Fever">Fever</option>
                        <option value="Diabetes">Diabetes</option>
                        <option value="Hypertension">Hypertension</option>
                        <option value="Migraine">Migraine</option>
                        <option value="Asthma">Asthma</option>
                        <option value="Custom">Other (Custom)</option>
                    </select>
                </div>
            ) : (
                <div className="form-group">
                    <label>Title</label>
                    <input name="title" value={formData.title} onChange={handleChange} required />
                </div>
            )}

            <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="3"></textarea>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                    <label>Category</label>
                    <select name="category" value={formData.category} onChange={handleChange}>
                        <option value="Education">Education</option>
                        <option value="Health">Health</option>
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

            {/* Education Specific Fields */}
            {formData.category === 'Education' && (
                <div style={{ padding: '16px', backgroundColor: 'rgba(250, 204, 21, 0.05)', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--border)' }}>
                    <h4 style={{ marginBottom: '12px' }}>Education Settings</h4>

                    <div className="form-group">
                        <label>Learning Style</label>
                        <select name="learnerType" value={formData.learnerType} onChange={handleChange}>
                            <option value="Normal">Normal Pace</option>
                            <option value="Fast">Fast Learner</option>
                            <option value="Slow">Slow Learner</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Recommended Assignment</label>
                        <textarea
                            name="assignment"
                            value={formData.assignment}
                            onChange={handleChange}
                            rows="2"
                            placeholder="Enter the specific assignment or instructions..."
                            style={{
                                width: '100%',
                                padding: '12px',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                fontFamily: 'inherit',
                                fontSize: '14px',
                                backgroundColor: 'var(--bg-color)',
                                color: 'var(--text-dark)'
                            }}
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Subject Checklist
                            <button type="button" onClick={addChecklistItem} style={{ color: 'var(--primary-hover)', fontSize: '12px', display: 'flex', alignItems: 'center' }}>
                                <Plus size={14} /> Add Subject
                            </button>
                        </label>
                        {formData.checklist.map((item, index) => (
                            <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                                <input
                                    type="text"
                                    placeholder="Subject or Topic Name"
                                    value={item.title}
                                    onChange={(e) => updateChecklistTitle(index, e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => removeChecklistItem(index)}
                                    style={{ color: 'var(--danger)', padding: '0 8px' }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Health Specific Fields */}
            {formData.category === 'Health' && (
                <div style={{ padding: '16px', backgroundColor: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--border)' }}>
                    <h4 style={{ marginBottom: '12px', color: 'var(--success)' }}>Health & Medicine Manager</h4>

                    <div className="form-group">
                        <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Medicines List
                            <button type="button" onClick={addHealthMedicine} style={{ color: 'var(--success)', fontSize: '12px', display: 'flex', alignItems: 'center' }}>
                                <Plus size={14} /> Add Medicine
                            </button>
                        </label>
                        {formData.healthMedicines.map((med, index) => (
                            <div key={index} style={{
                                padding: '12px',
                                background: 'var(--bg-color)',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                marginBottom: '12px',
                                position: 'relative'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => removeHealthMedicine(index)}
                                    style={{ position: 'absolute', top: '8px', right: '8px', color: 'var(--danger)' }}
                                >
                                    <Trash2 size={16} />
                                </button>

                                <div className="form-group" style={{ marginBottom: '8px' }}>
                                    <label style={{ fontSize: '12px' }}>Medicine Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Paracetamol"
                                        value={med.name}
                                        onChange={(e) => updateHealthMedicine(index, 'name', e.target.value)}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                    <label style={{ fontSize: '12px', width: '100%' }}>Timing</label>
                                    {['Morning', 'Evening', 'Night'].map(t => (
                                        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                style={{ width: 'auto' }}
                                                checked={med.timings.includes(t)}
                                                onChange={() => updateHealthMedicine(index, 'timing', t)}
                                            /> {t}
                                        </label>
                                    ))}
                                </div>

                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ fontSize: '12px' }}>Stomach Condition</label>
                                    <select
                                        value={med.stomach}
                                        onChange={(e) => updateHealthMedicine(index, 'stomach', e.target.value)}
                                        style={{ fontSize: '13px', padding: '4px 8px' }}
                                    >
                                        <option value="Full Stomach">Full Stomach</option>
                                        <option value="Empty Stomach">Empty Stomach</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="form-group">
                        <label>AI Health Recommendation</label>
                        <div style={{
                            padding: '12px',
                            background: 'var(--bg-color)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            fontSize: '13px',
                            lineHeight: '1.5',
                            color: 'var(--text-dark)',
                            borderLeft: '4px solid var(--success)'
                        }}>
                            {formData.recommendation || "Select a health condition to see customized AI advice."}
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                    <label>Deadline</label>
                    <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} />
                </div>

                {/* Only show manual progress input if not Education or if Education and NO checklist */}
                {!(formData.category === 'Education' && formData.checklist.length > 0) && (
                    <div className="form-group">
                        <label>Progress (%)</label>
                        <input type="number" name="progress" min="0" max="100" value={formData.progress} onChange={handleChange} />
                    </div>
                )}
            </div>

            <div className="btn-group">
                <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, marginTop: 0 }}>
                    {goal ? 'Update' : 'Save'} Goal
                </button>
            </div>
        </form>
    );
};

export default GoalForm;
