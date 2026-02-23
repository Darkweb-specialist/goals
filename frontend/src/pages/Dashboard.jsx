import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import GoalList from '../components/GoalList';
import GoalForm from '../components/GoalForm';
import { toast } from 'react-toastify';
import { Plus } from 'lucide-react';

const Dashboard = ({ theme, toggleTheme }) => {
    const { user } = useContext(AuthContext);
    const [goals, setGoals] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const config = {
        headers: { Authorization: `Bearer ${user.token}` }
    };

    const fetchGoals = async () => {
        try {
            const { data } = await axios.get('/api/goals', config);
            setGoals(data);
        } catch (error) {
            toast.error('Failed to fetch goals');
        }
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.isCompleted).length;
    const pendingGoals = totalGoals - completedGoals;

    const filteredGoals = goals.filter(goal => {
        const matchCategory = activeCategory === 'All' || goal.category === activeCategory;
        const matchSearch = goal.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
    });

    return (
        <div className="app-layout">
            <Sidebar
                theme={theme}
                toggleTheme={toggleTheme}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
            />

            <div className="main-content">
                <div className="dashboard-header">
                    <div>
                        <h1>Hello, {user?.name} 👋</h1>
                        <p style={{ color: 'var(--text-light)', marginTop: '4px' }}>Let's achieve your goals today.</p>
                    </div>
                    <button className="btn-primary" style={{ width: 'auto', marginTop: 0 }} onClick={() => { setEditingGoal(null); setIsModalOpen(true); }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Plus size={20} /> New Goal</span>
                    </button>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <span>Total Goals</span>
                        <h3>{totalGoals}</h3>
                    </div>
                    <div className="stat-card">
                        <span>Completed</span>
                        <h3>{completedGoals}</h3>
                    </div>
                    <div className="stat-card">
                        <span>Pending</span>
                        <h3>{pendingGoals}</h3>
                    </div>
                </div>

                <div className="controls-bar">
                    <input
                        type="text"
                        placeholder="Search goals..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <GoalList
                    goals={filteredGoals}
                    fetchGoals={fetchGoals}
                    config={config}
                    onEdit={(goal) => { setEditingGoal(goal); setIsModalOpen(true); }}
                />

                {isModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h2>{editingGoal ? 'Edit Goal' : 'Create New Goal'}</h2>
                            <GoalForm
                                goal={editingGoal}
                                onClose={() => setIsModalOpen(false)}
                                fetchGoals={fetchGoals}
                                config={config}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
