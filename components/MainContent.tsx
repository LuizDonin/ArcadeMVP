import React from 'react';
import { ArcadeState } from '../types';
import Header from './Header';
import TaskBox from './TaskBox';
import { TASK_CATEGORIES } from '../constants';

interface MainContentProps {
  arcade: ArcadeState;
  onUpdate: (updatedArcade: ArcadeState) => void;
  isReadOnly: boolean;
}

const MainContent: React.FC<MainContentProps> = ({ arcade, onUpdate, isReadOnly }) => {
  if (!arcade || !arcade.tasks) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Header arcade={arcade} onUpdate={onUpdate} isReadOnly={isReadOnly} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TASK_CATEGORIES.map(category => (
          <TaskBox
            key={category}
            category={category}
            items={arcade.tasks?.[category] ?? []}
            onUpdate={(updatedItems) => {
              const updatedTasks = { ...(arcade.tasks || {}), [category]: updatedItems };
              onUpdate({ ...arcade, tasks: updatedTasks });
            }}
            isReadOnly={isReadOnly}
          />
        ))}
      </div>
    </div>
  );
};

export default MainContent;