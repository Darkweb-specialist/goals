import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Pencil, Trash2, CheckCircle, Circle, BookOpen, Download, Upload, FileCheck, Activity, Pill, Sparkles } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

const GoalItem = ({ goal, fetchGoals, config, onEdit }) => {
    const [uploading, setUploading] = useState(false);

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
        if (!goal.isCompleted && goal.category === 'Education') {
            const pendingTasks = goal.checklist.filter(item => !item.isCompleted);
            if (pendingTasks.length > 0) {
                toast.warning(`Please complete all checklist items first. (${pendingTasks.length} pending)`);
                return;
            }
            if (goal.learnerType === 'Slow' && !goal.solvedAssignment) {
                toast.warning('Slow learners must upload the solved assignment before completing the goal.');
                return;
            }
        }

        if (!goal.isCompleted && goal.category === 'Health') {
            if (goal.progress < 100) {
                toast.error('Health goals require 100% dose adherence for the entire duration.');
                return;
            }
            const today = new Date().toISOString().split('T')[0];
            const deadline = new Date(goal.deadline).toISOString().split('T')[0];
            if (today < deadline) {
                toast.warning('You can only complete this health goal after reaching the deadline.');
                return;
            }
        }

        try {
            await axios.put(`/api/goals/${goal._id}`, { isCompleted: !goal.isCompleted }, config);
            if (!goal.isCompleted) {
                toast.success('Goal completed! Excellent work!');
            }
            fetchGoals();
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const toggleChecklistItem = async (index) => {
        const updatedChecklist = [...goal.checklist];
        updatedChecklist[index].isCompleted = !updatedChecklist[index].isCompleted;

        const completedItems = updatedChecklist.filter((item) => item.isCompleted).length;
        const totalItems = updatedChecklist.length;
        const newProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : goal.progress;

        try {
            await axios.put(
                `/api/goals/${goal._id}`,
                { checklist: updatedChecklist, progress: newProgress },
                config
            );
            fetchGoals();
        } catch (err) {
            toast.error('Failed to update checklist');
        }
    };

    const toggleHealthDose = async (medicineName, timing) => {
        const today = new Date().toISOString().split('T')[0];
        let newLogs = [...(goal.healthLogs || [])];
        let logIndex = newLogs.findIndex(l => l.date === today);

        if (logIndex === -1) {
            newLogs.push({ date: today, completedDoses: [{ medicineName, timing }] });
        } else {
            const doseIndex = newLogs[logIndex].completedDoses.findIndex(d => d.medicineName === medicineName && d.timing === timing);
            if (doseIndex === -1) {
                newLogs[logIndex].completedDoses.push({ medicineName, timing });
            } else {
                newLogs[logIndex].completedDoses.splice(doseIndex, 1);
            }
        }

        // Calculate progress
        const startDate = new Date(goal.createdAt);
        const deadlineDate = new Date(goal.deadline);
        const totalDays = Math.max(1, Math.ceil((deadlineDate - startDate) / (1000 * 60 * 60 * 24)));

        const dosesPerDay = goal.healthMedicines.reduce((acc, med) => acc + med.timings.length, 0);
        const totalExpectedDoses = dosesPerDay * totalDays;

        const totalDosesTaken = newLogs.reduce((acc, log) => acc + log.completedDoses.length, 0);
        const newProgress = totalExpectedDoses > 0 ? Math.min(100, Math.round((totalDosesTaken / totalExpectedDoses) * 100)) : 0;

        try {
            await axios.put(`/api/goals/${goal._id}`, { healthLogs: newLogs, progress: newProgress }, config);
            fetchGoals();
        } catch (err) {
            toast.error('Failed to update dose');
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('solvedAssignment', file);

        setUploading(true);
        try {
            const uploadConfig = {
                ...config,
                headers: {
                    ...config.headers,
                    'Content-Type': 'multipart/form-data',
                },
            };
            await axios.post(`/api/goals/${goal._id}/upload`, formData, uploadConfig);
            toast.success('Assignment uploaded successfully!');
            fetchGoals();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const priorityColors = {
        Low: '#10B981',
        Medium: '#F59E0B',
        High: '#EF4444',
    };

    const pieData = [
        { name: 'Completed', value: goal.progress },
        { name: 'Remaining', value: 100 - goal.progress },
    ];
    const PIE_COLORS = ['#FACC15', '#E5E7EB'];

    const subjectPDFs = ['OS', 'MCMP', 'DBMS', 'Maths', 'HRM'];
    const hasPDF = subjectPDFs.includes(goal.title) && goal.learnerType === 'Slow';

    const isEducation = goal.category === 'Education';
    const isHealth = goal.category === 'Health';
    const isSlowLearner = goal.learnerType === 'Slow';
    const allChecklistDone = goal.checklist && goal.checklist.every(item => item.isCompleted);
    const assignmentUploaded = !!goal.solvedAssignment;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayLog = goal.healthLogs?.find(l => l.date === todayStr);

    const canComplete = isEducation
        ? (allChecklistDone && (!isSlowLearner || assignmentUploaded))
        : isHealth
            ? (goal.progress === 100 && todayStr >= new Date(goal.deadline).toISOString().split('T')[0])
            : true;

    return (
        <div className="goal-card" style={{ opacity: goal.isCompleted ? 0.7 : 1 }}>
            <div className="goal-header">
                <span className="goal-badge">{goal.category}</span>
                <div className="action-btns">
                    <button
                        className={`action-btn ${!goal.isCompleted && !canComplete ? 'locked' : ''}`}
                        onClick={toggleComplete}
                        title={!goal.isCompleted && !canComplete ? "Complete all tasks to finish" : "Toggle Complete"}
                        style={{
                            color: goal.isCompleted ? 'var(--success)' : (!canComplete ? 'var(--text-light)' : 'inherit'),
                            opacity: !goal.isCompleted && !canComplete ? 0.5 : 1
                        }}
                    >
                        {goal.isCompleted ? <CheckCircle size={18} color="var(--success)" /> : <Circle size={18} />}
                    </button>
                    <button className="action-btn" onClick={onEdit} title="Edit">
                        <Pencil size={18} />
                    </button>
                    <button className="action-btn delete" onClick={deleteGoal} title="Delete">
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            <h3 style={{ textDecoration: goal.isCompleted ? 'line-through' : 'none', marginBottom: '8px' }}>
                {goal.title}
            </h3>

            {(isEducation || isHealth) && !goal.isCompleted && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                    {isEducation && (
                        <>
                            <span className={`requirement-tag ${allChecklistDone ? 'done' : 'pending'}`}>
                                {allChecklistDone ? <FileCheck size={12} /> : <Circle size={12} />} Checklist
                            </span>
                            {isSlowLearner && (
                                <span className={`requirement-tag ${assignmentUploaded ? 'done' : 'pending'}`}>
                                    {assignmentUploaded ? <FileCheck size={12} /> : <Circle size={12} />} Assignment
                                </span>
                            )}
                        </>
                    )}
                    {isHealth && (
                        <span className={`requirement-tag ${goal.progress === 100 ? 'done' : 'pending'}`}>
                            {goal.progress === 100 ? <FileCheck size={12} /> : <Circle size={12} />} Adherence
                        </span>
                    )}
                </div>
            )}

            {goal.description && (
                <p style={{ color: 'var(--text-light)', fontSize: '14px', marginBottom: '16px' }}>{goal.description}</p>
            )}

            {isEducation && (
                <div style={{ padding: '12px', background: 'var(--primary-subtle)', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--primary-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                        <BookOpen size={16} /> Education Track ({goal.learnerType} Learner)
                    </div>

                    {goal.assignment && (
                        <div style={{
                            fontSize: '13px',
                            color: 'var(--text-dark)',
                            marginBottom: '12px',
                            padding: '10px',
                            background: 'var(--bg-color)',
                            borderRadius: '4px',
                            borderLeft: '4px solid var(--primary-color)',
                            boxShadow: 'var(--shadow-sm)'
                        }}>
                            <strong>Task:</strong> {goal.assignment}
                        </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                        {hasPDF && (
                            <a
                                href={`http://localhost:5000/assignments/${goal.title}.pdf`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-secondary"
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '6px 12px', textDecoration: 'none' }}
                            >
                                <Download size={14} /> Download PDF
                            </a>
                        )}

                        {goal.learnerType === 'Slow' && (
                            <>
                                <div style={{ position: 'relative' }}>
                                    <label className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '6px 12px', cursor: 'pointer', margin: 0 }}>
                                        <Upload size={14} /> {goal.solvedAssignment ? 'Re-upload' : 'Upload Solution'}
                                        <input type="file" style={{ display: 'none' }} onChange={handleFileUpload} disabled={uploading} />
                                    </label>
                                </div>

                                {goal.solvedAssignment && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontSize: '12px', fontWeight: 'bold' }}>
                                        <FileCheck size={14} /> Solved
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {goal.checklist && goal.checklist.length > 0 && (
                        <div style={{ marginBottom: '12px' }}>
                            <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>Subject Checklist:</div>
                            {goal.checklist.map((item, index) => (
                                <div key={item._id || index} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                    <input
                                        type="checkbox"
                                        checked={item.isCompleted}
                                        onChange={() => toggleChecklistItem(index)}
                                        style={{ width: 'auto', padding: 0 }}
                                        disabled={goal.isCompleted}
                                    />
                                    <span style={{ fontSize: '14px', textDecoration: item.isCompleted ? 'line-through' : 'none' }}>
                                        {item.title}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {isHealth && (
                <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--success)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 'bold', color: 'var(--success)' }}>
                        <Activity size={16} /> Health Track ({goal.title})
                    </div>

                    {goal.recommendation && (
                        <div style={{
                            fontSize: '12px',
                            color: 'var(--text-dark)',
                            marginBottom: '12px',
                            padding: '10px',
                            background: 'var(--bg-color)',
                            borderRadius: '4px',
                            borderLeft: '4px solid var(--success)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px', color: 'var(--success)', fontWeight: 'bold' }}>
                                <Sparkles size={14} /> AI Recommendation
                            </div>
                            {goal.recommendation}
                        </div>
                    )}

                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Pill size={14} /> Daily Medicine Tracker:
                        </div>
                        {goal.healthMedicines?.map((med, mIdx) => (
                            <div key={mIdx} style={{ marginBottom: '12px', padding: '10px', background: 'var(--bg-color)', borderRadius: '6px', border: '1px solid var(--border)' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>{med.name}</div>
                                <div style={{ fontSize: '11px', color: 'var(--text-light)', marginBottom: '8px', fontStyle: 'italic' }}>({med.stomach})</div>
                                <div style={{ display: 'flex', gap: '15px' }}>
                                    {med.timings.map(t => {
                                        const isTaken = todayLog?.completedDoses.some(d => d.medicineName === med.name && d.timing === t);
                                        return (
                                            <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={isTaken}
                                                    onChange={() => toggleHealthDose(med.name, t)}
                                                    style={{ width: 'auto' }}
                                                    disabled={goal.isCompleted}
                                                /> {t}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                    {!goal.isCompleted && (
                        <div style={{ fontSize: '11px', color: 'var(--text-light)', textAlign: 'center' }}>
                            Update daily to maintain 100% adherence.
                        </div>
                    )}
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-light)', marginTop: 'auto' }}>
                <span>
                    Priority: <strong style={{ color: priorityColors[goal.priority] }}>{goal.priority}</strong>
                </span>
                {goal.deadline && (
                    <span>Due: {new Date(goal.deadline).toLocaleDateString()}</span>
                )}
            </div>

            {!goal.isCompleted && (
                <div className="goal-progress" style={{ marginTop: '16px' }}>
                    {(goal.category === 'Education' || goal.category === 'Health') ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '12px', color: 'var(--text-light)', marginBottom: '4px' }}>
                                    Overall Progress
                                </div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: goal.category === 'Health' ? 'var(--success)' : 'var(--primary-hover)' }}>
                                    {goal.progress}%
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                                <BarChart width={60} height={40} data={pieData}>
                                    <Bar dataKey="value" fill={goal.category === 'Health' ? 'var(--success)' : '#FACC15'} radius={[2, 2, 0, 0]} />
                                </BarChart>
                                <PieChart width={50} height={50}>
                                    <Pie
                                        data={pieData}
                                        cx={25}
                                        cy={25}
                                        innerRadius={15}
                                        outerRadius={22}
                                        fill={goal.category === 'Health' ? 'var(--success)' : '#FACC15'}
                                        paddingAngle={2}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? (goal.category === 'Health' ? 'var(--success)' : '#FACC15') : '#E5E7EB'} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-light)' }}>
                                <span>Progress</span>
                                <span>{goal.progress}%</span>
                            </div>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${goal.progress}%` }}></div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default GoalItem;
