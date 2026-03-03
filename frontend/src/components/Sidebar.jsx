import React, { useContext } from 'react';
import { Target, LayoutDashboard, User, Settings, LogOut, Sun, Moon } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ theme, toggleTheme, activeCategory, setActiveCategory }) => {
    const { logout } = useContext(AuthContext);

    const categories = ['All', 'Education', 'Health'];

    return (
        <div className="sidebar">
            <div className="sidebar-brand">
                <img src="/logo.png" alt="GoalTracker Logo" className="sidebar-logo" />
                GoalTracker
            </div>

            <ul className="nav-links">
                <li className={activeCategory === 'All' ? 'active' : ''} onClick={() => setActiveCategory('All')}>
                    <LayoutDashboard size={20} /> All Goals
                </li>
                {categories.slice(1).map(cat => (
                    <li key={cat} className={activeCategory === cat ? 'active' : ''} onClick={() => setActiveCategory(cat)}>
                        <Target size={20} /> {cat}
                    </li>
                ))}
            </ul>

            <div className="sidebar-footer">
                <div className="theme-toggle" onClick={toggleTheme}>
                    {theme === 'light' ? <><Moon size={20} /> Dark Mode</> : <><Sun size={20} /> Light Mode</>}
                </div>
                <div className="theme-toggle" onClick={logout}>
                    <LogOut size={20} /> Logout
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
