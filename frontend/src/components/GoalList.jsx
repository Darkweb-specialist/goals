import React from 'react';
import GoalItem from './GoalItem';

const GoalList = ({ goals, fetchGoals, config, onEdit }) => {
    if (goals.length === 0) {
        return <div style={{ color: 'var(--text-light)', textAlign: 'center', marginTop: '40px' }}>No goals found.</div>;
    }

    return (
        <div className="goals-grid">
            {goals.map(goal => (
                <GoalItem
                    key={goal._id}
                    goal={goal}
                    fetchGoals={fetchGoals}
                    config={config}
                    onEdit={() => onEdit(goal)}
                />
            ))}
        </div>
    );
};

export default GoalList;
