import React, { useState, useEffect } from "react";

function TaskManager() {
  const [milestones, setMilestones] = useState([]);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newMilestone, setNewMilestone] = useState({
    name: "",
    description: "",
    order_index: 0,
  });
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium",
    assigned_to: "",
    due_date: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [pullRequestUrl, setPullRequestUrl] = useState("");

  // Load milestones on component mount (using default spec ID 1)
  useEffect(() => {
    loadMilestones(1);
  }, []);

  // Load tasks when a milestone is selected
  useEffect(() => {
    if (selectedMilestone) {
      loadTasks(selectedMilestone.id);
    }
  }, [selectedMilestone]);

  const loadMilestones = async (specId) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/specs/${specId}/milestones`
      );
      if (response.ok) {
        const data = await response.json();
        setMilestones(data);
      }
    } catch (error) {
      console.error("Error loading milestones:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTasks = async (milestoneId) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/specs/1/tasks`);
      if (response.ok) {
        const data = await response.json();
        // Filter tasks for the selected milestone
        const milestoneTasks = data.filter(
          (task) => task.milestone_id === milestoneId
        );
        setTasks(milestoneTasks);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createMilestone = async () => {
    if (!newMilestone.name) {
      alert("Please enter a milestone name");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/specs/1/milestones`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...newMilestone,
            order_index: milestones.length + 1,
          }),
        }
      );

      if (response.ok) {
        const milestone = await response.json();
        setMilestones((prev) => [...prev, milestone]);
        setNewMilestone({
          name: "",
          description: "",
          order_index: 0,
        });
      }
    } catch (error) {
      console.error("Error creating milestone:", error);
      alert("Failed to create milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const createTask = async () => {
    if (!selectedMilestone || !newTask.title) {
      alert("Please select a milestone and enter a task title");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/specs/1/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newTask,
          milestone_id: selectedMilestone.id,
        }),
      });

      if (response.ok) {
        const task = await response.json();
        setTasks((prev) => [...prev, task]);
        setNewTask({
          title: "",
          description: "",
          priority: "medium",
          assigned_to: "",
          due_date: "",
        });
      }
    } catch (error) {
      console.error("Error creating task:", error);
      alert("Failed to create task");
    } finally {
      setIsLoading(false);
    }
  };

  const updateTask = async (taskId, updates) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/tasks/${taskId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updates),
        }
      );

      if (response.ok) {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === taskId ? { ...task, ...updates } : task
          )
        );
      }
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Failed to update task");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/tasks/${taskId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setTasks((prev) => prev.filter((task) => task.id !== taskId));
      }
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Failed to delete task");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMilestone = async (milestoneId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this milestone? This will also delete all associated tasks."
      )
    )
      return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/milestones/${milestoneId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setMilestones((prev) =>
          prev.filter((milestone) => milestone.id !== milestoneId)
        );
        // If the deleted milestone was selected, clear the selection
        if (selectedMilestone?.id === milestoneId) {
          setSelectedMilestone(null);
          setTasks([]);
        }
      }
    } catch (error) {
      console.error("Error deleting milestone:", error);
      alert("Failed to delete milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const openCompletionModal = (task) => {
    setSelectedTask(task);
    setPullRequestUrl(task.pull_request || "");
    setShowCompletionModal(true);
  };

  const closeCompletionModal = () => {
    setShowCompletionModal(false);
    setSelectedTask(null);
    setPullRequestUrl("");
  };

  const completeTask = async () => {
    if (!selectedTask) return;

    setIsLoading(true);
    try {
      await updateTask(selectedTask.id, {
        status: "completed",
        pull_request: pullRequestUrl,
      });
      closeCompletionModal();
    } catch (error) {
      console.error("Error completing task:", error);
      alert("Failed to complete task");
    } finally {
      setIsLoading(false);
    }
  };

  const getMilestoneProgress = (milestoneId) => {
    const milestoneTasks = tasks.filter(
      (task) => task.milestone_id === milestoneId
    );
    if (milestoneTasks.length === 0) return 0;

    const completedTasks = milestoneTasks.filter(
      (task) => task.status === "completed"
    );
    return Math.round((completedTasks.length / milestoneTasks.length) * 100);
  };

  const isMilestoneComplete = (milestoneId) => {
    const milestoneTasks = tasks.filter(
      (task) => task.milestone_id === milestoneId
    );
    return (
      milestoneTasks.length > 0 &&
      milestoneTasks.every((task) => task.status === "completed")
    );
  };

  return (
    <div className="task-manager">
      <div className="task-header">
        <h1>Task Manager - Milestones</h1>
        <button onClick={() => loadMilestones(1)} disabled={isLoading}>
          {isLoading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="task-content">
        <div className="milestones-panel">
          <div className="milestones-header">
            <h2>Milestones</h2>
            <div className="new-milestone-form">
              <input
                type="text"
                placeholder="Milestone name (e.g., MVP, Beta Release)"
                value={newMilestone.name}
                onChange={(e) =>
                  setNewMilestone((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />
              <textarea
                placeholder="Milestone description"
                value={newMilestone.description}
                onChange={(e) =>
                  setNewMilestone((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
              <button onClick={createMilestone} disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Milestone"}
              </button>
            </div>
          </div>

          <div className="milestones-list">
            {milestones.map((milestone) => {
              const progress = getMilestoneProgress(milestone.id);
              const isComplete = isMilestoneComplete(milestone.id);

              return (
                <div
                  key={milestone.id}
                  className={`milestone-item ${
                    selectedMilestone?.id === milestone.id ? "selected" : ""
                  } ${isComplete ? "complete" : ""}`}
                >
                  <div
                    className="milestone-content"
                    onClick={() => setSelectedMilestone(milestone)}
                  >
                    <div className="milestone-header">
                      <h3>{milestone.name}</h3>
                      <div className="milestone-status">
                        <span
                          className={`status-badge ${
                            isComplete ? "complete" : "in-progress"
                          }`}
                        >
                          {isComplete ? "Complete" : `${progress}%`}
                        </span>
                      </div>
                    </div>
                    <p className="milestone-description">
                      {milestone.description}
                    </p>
                  </div>
                  <div className="milestone-actions">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMilestone(milestone.id);
                      }}
                      className="delete-milestone-btn"
                      title="Delete milestone and all its tasks"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="tasks-panel">
          {selectedMilestone ? (
            <>
              <div className="tasks-header">
                <h2>Tasks for {selectedMilestone.name}</h2>
                <p className="milestone-description">
                  {selectedMilestone.description}
                </p>
                <div className="new-task-form">
                  <input
                    type="text"
                    placeholder="Task title"
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                  />
                  <textarea
                    placeholder="Task description"
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                  <select
                    value={newTask.priority}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Assigned to"
                    value={newTask.assigned_to}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        assigned_to: e.target.value,
                      }))
                    }
                  />
                  <input
                    type="date"
                    value={newTask.due_date}
                    onChange={(e) =>
                      setNewTask((prev) => ({
                        ...prev,
                        due_date: e.target.value,
                      }))
                    }
                  />
                  <button onClick={createTask} disabled={isLoading}>
                    {isLoading ? "Creating..." : "Add Task"}
                  </button>
                </div>
              </div>

              <div className="tasks-list">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`task-item priority-${task.priority}`}
                  >
                    <div className="task-header">
                      <h3>{task.title}</h3>
                      <div className="task-actions">
                        <select
                          value={task.status}
                          onChange={(e) => {
                            const newStatus = e.target.value;
                            if (newStatus === "completed") {
                              openCompletionModal(task);
                            } else {
                              updateTask(task.id, { status: newStatus });
                            }
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p>{task.description}</p>
                    <div className="task-meta">
                      <span className={`priority priority-${task.priority}`}>
                        {task.priority} Priority
                      </span>
                      {task.assigned_to && (
                        <span>Assigned to: {task.assigned_to}</span>
                      )}
                      {task.due_date && (
                        <span>
                          Due: {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                      {task.pull_request && (
                        <span className="pull-request">
                          <a
                            href={task.pull_request}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Pull Request
                          </a>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="no-milestone-selected">
              <p>Select a milestone to view and manage tasks</p>
            </div>
          )}
        </div>
      </div>

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Complete Task: {selectedTask?.title}</h3>
              <button onClick={closeCompletionModal} className="close-btn">
                ×
              </button>
            </div>
            <div className="modal-content">
              <p>
                Please provide the pull request URL for this completed task:
              </p>
              <input
                type="url"
                placeholder="https://github.com/username/repo/pull/123"
                value={pullRequestUrl}
                onChange={(e) => setPullRequestUrl(e.target.value)}
                className="pull-request-input"
              />
              <div className="modal-actions">
                <button onClick={closeCompletionModal}>Cancel</button>
                <button
                  onClick={completeTask}
                  disabled={isLoading}
                  className="complete-btn"
                >
                  {isLoading ? "Completing..." : "Complete Task"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskManager;
