import React from 'react';
import Header from './components/Header';
import SpecBuilder from './components/SpecBuilder';
import TaskManager from './components/TaskManager';
import './style.css';

function App() {
  let component;
  switch (window.location.pathname) {
    case '/spec-builder':
      component = <SpecBuilder />;
      break;
    case '/task-manager':
      component = <TaskManager />;
      break;
    default:
      component = <SpecBuilder />;
  }

  return (
    <div>
      <Header />
      {component}
    </div>
  );
}

export default App;