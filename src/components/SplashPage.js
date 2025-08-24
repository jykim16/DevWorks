
import React from 'react';

const SplashPage = () => {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>Welcome to Vibe</h1>
      <p>The ultimate tool for streamlining your development workflow.</p>
      <p>Vibe helps you build specifications and manage tasks with ease, so you can focus on what matters most: building great software.</p>
      <div>
        <a href="/spec-builder" style={{ margin: '0 10px', textDecoration: 'none', color: 'blue' }}>Spec Builder</a>
        <a href="/task-manager" style={{ margin: '0 10px', textDecoration: 'none', color: 'blue' }}>Task Manager</a>
      </div>
    </div>
  );
};

export default SplashPage;
