require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const path = require("path");

// Use node-fetch for older Node.js versions
let fetch;
try {
  fetch = require("node-fetch");
} catch (error) {
  // Use global fetch if available (Node.js 18+)
  fetch = global.fetch;
}

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const dbPath = path.join(__dirname, "database.sqlite");
const db = new sqlite3.Database(dbPath);

// Initialize database tables
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create specs table
      db.run(`
        CREATE TABLE IF NOT EXISTS specs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          login_id TEXT UNIQUE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create spec_answers table
      db.run(`
        CREATE TABLE IF NOT EXISTS spec_answers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          spec_id INTEGER,
          field_id TEXT,
          field_label TEXT,
          answer TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (spec_id) REFERENCES specs (id)
        )
      `);

      // Create milestones table
      db.run(`
        CREATE TABLE IF NOT EXISTS milestones (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          spec_id INTEGER,
          name TEXT,
          description TEXT,
          order_index INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (spec_id) REFERENCES specs (id)
        )
      `);

      // Create tasks table
      db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          spec_id INTEGER,
          milestone_id INTEGER,
          title TEXT,
          description TEXT,
          status TEXT DEFAULT 'pending',
          priority TEXT DEFAULT 'medium',
          assigned_to TEXT,
          due_date TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (spec_id) REFERENCES specs (id),
          FOREIGN KEY (milestone_id) REFERENCES milestones (id)
        )
      `);

      // Create chat_history table
      db.run(
        `
          CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            spec_id INTEGER,
            message TEXT,
            sender TEXT,
            active_form_field TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (spec_id) REFERENCES specs (id)
          )
        `,
        (err) => {
          if (err) {
            console.error("Error creating tables:", err);
            reject(err);
          } else {
            // Check if milestone_id column exists in tasks table
            db.get("PRAGMA table_info(tasks)", (err, rows) => {
              if (err) {
                console.error("Error checking table structure:", err);
                resolve(); // Continue anyway
              } else {
                // Check if milestone_id column exists
                db.all("PRAGMA table_info(tasks)", (err, columns) => {
                  if (err) {
                    console.error("Error checking columns:", err);
                    resolve();
                  } else {
                    const hasMilestoneId = columns.some(
                      (col) => col.name === "milestone_id"
                    );
                    const hasPullRequest = columns.some(
                      (col) => col.name === "pull_request"
                    );

                    let migrationsCompleted = 0;
                    const totalMigrations =
                      (!hasMilestoneId ? 1 : 0) + (!hasPullRequest ? 1 : 0);

                    const checkMigrationsComplete = () => {
                      migrationsCompleted++;
                      if (migrationsCompleted === totalMigrations) {
                        console.log("Database initialized successfully");
                        resolve();
                      }
                    };

                    if (!hasMilestoneId) {
                      console.log(
                        "Adding milestone_id column to tasks table..."
                      );
                      db.run(
                        "ALTER TABLE tasks ADD COLUMN milestone_id INTEGER",
                        (err) => {
                          if (err) {
                            console.error(
                              "Error adding milestone_id column:",
                              err
                            );
                          } else {
                            console.log(
                              "Successfully added milestone_id column"
                            );
                          }
                          checkMigrationsComplete();
                        }
                      );
                    }

                    if (!hasPullRequest) {
                      console.log(
                        "Adding pull_request column to tasks table..."
                      );
                      db.run(
                        "ALTER TABLE tasks ADD COLUMN pull_request TEXT",
                        (err) => {
                          if (err) {
                            console.error(
                              "Error adding pull_request column:",
                              err
                            );
                          } else {
                            console.log(
                              "Successfully added pull_request column"
                            );
                          }
                          checkMigrationsComplete();
                        }
                      );
                    }

                    if (totalMigrations === 0) {
                      console.log("Database initialized successfully");
                      resolve();
                    }
                  }
                });
              }
            });
          }
        }
      );
    });
  });
};

// Initialize database on startup
initializeDatabase().catch(console.error);

// API Routes

// Create a new spec
app.post("/api/specs", (req, res) => {
  const { login_id } = req.body;

  db.run("INSERT INTO specs (login_id) VALUES (?)", [login_id], function (err) {
    if (err) {
      console.error("Error creating spec:", err);
      res.status(500).json({ error: "Failed to create spec" });
    } else {
      res.json({
        id: this.lastID,
        login_id,
        created_at: new Date().toISOString(),
      });
    }
  });
});

// Get all specs
app.get("/api/specs", (req, res) => {
  db.all("SELECT * FROM specs ORDER BY created_at DESC", (err, rows) => {
    if (err) {
      console.error("Error fetching specs:", err);
      res.status(500).json({ error: "Failed to fetch specs" });
    } else {
      res.json(rows);
    }
  });
});

// Get or create a spec (returns the spec ID)
app.get("/api/specs/get-or-create/:loginId", (req, res) => {
  const loginId = req.params.loginId;

  // First try to find existing spec with this login ID
  db.get("SELECT * FROM specs WHERE login_id = ?", [loginId], (err, spec) => {
    if (err) {
      console.error("Error fetching spec:", err);
      res.status(500).json({ error: "Failed to fetch spec" });
    } else if (spec) {
      // Return existing spec
      res.json({ id: spec.id, login_id: spec.login_id });
    } else {
      // Create new spec
      db.run(
        "INSERT INTO specs (login_id) VALUES (?)",
        [loginId],
        function (err) {
          if (err) {
            console.error("Error creating spec:", err);
            res.status(500).json({ error: "Failed to create spec" });
          } else {
            res.json({ id: this.lastID, login_id: loginId });
          }
        }
      );
    }
  });
});

// Get a specific spec with answers, create if doesn't exist
app.get("/api/specs/:id", (req, res) => {
  const specId = req.params.id;

  db.get("SELECT * FROM specs WHERE id = ?", [specId], (err, spec) => {
    if (err) {
      console.error("Error fetching spec:", err);
      res.status(500).json({ error: "Failed to fetch spec" });
    } else if (!spec) {
      // Create new spec if it doesn't exist
      db.run(
        "INSERT INTO specs (login_id) VALUES (?)",
        [`user_${specId}`],
        function (err) {
          if (err) {
            console.error("Error creating spec:", err);
            res.status(500).json({ error: "Failed to create spec" });
          } else {
            // Return the newly created spec with empty answers
            res.json({
              id: this.lastID,
              login_id: `user_${specId}`,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              answers: [],
            });
          }
        }
      );
    } else {
      // Get answers for existing spec
      db.all(
        "SELECT * FROM spec_answers WHERE spec_id = ?",
        [specId],
        (err, answers) => {
          if (err) {
            console.error("Error fetching answers:", err);
            res.status(500).json({ error: "Failed to fetch answers" });
          } else {
            res.json({
              ...spec,
              answers: answers,
            });
          }
        }
      );
    }
  });
});

// Save spec answers
app.post("/api/specs/:id/answers", (req, res) => {
  const specId = req.params.id;
  const { answers } = req.body; // Array of { field_id, field_label, answer }

  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: "Answers must be an array" });
  }

  db.serialize(() => {
    // Delete existing answers for this spec
    db.run("DELETE FROM spec_answers WHERE spec_id = ?", [specId], (err) => {
      if (err) {
        console.error("Error deleting existing answers:", err);
        return res.status(500).json({ error: "Failed to update answers" });
      }

      // Insert new answers
      const stmt = db.prepare(
        "INSERT INTO spec_answers (spec_id, field_id, field_label, answer) VALUES (?, ?, ?, ?)"
      );

      answers.forEach((answer) => {
        stmt.run([specId, answer.field_id, answer.field_label, answer.answer]);
      });

      stmt.finalize((err) => {
        if (err) {
          console.error("Error inserting answers:", err);
          res.status(500).json({ error: "Failed to save answers" });
        } else {
          // Update spec timestamp
          db.run(
            "UPDATE specs SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [specId],
            (err) => {
              if (err) {
                console.error("Error updating spec timestamp:", err);
              }
              res.json({
                specId: specId,
                message: "Answers saved successfully",
              });
            }
          );
        }
      });
    });
  });
});

// Milestones API
app.post("/api/specs/:id/milestones", (req, res) => {
  const specId = req.params.id;
  const { name, description, order_index } = req.body;

  db.run(
    "INSERT INTO milestones (spec_id, name, description, order_index) VALUES (?, ?, ?, ?)",
    [specId, name, description, order_index],
    function (err) {
      if (err) {
        console.error("Error creating milestone:", err);
        res.status(500).json({ error: "Failed to create milestone" });
      } else {
        res.json({
          id: this.lastID,
          spec_id: specId,
          name,
          description,
          order_index,
          created_at: new Date().toISOString(),
        });
      }
    }
  );
});

app.get("/api/specs/:id/milestones", (req, res) => {
  const specId = req.params.id;

  db.all(
    "SELECT * FROM milestones WHERE spec_id = ? ORDER BY order_index ASC",
    [specId],
    (err, rows) => {
      if (err) {
        console.error("Error fetching milestones:", err);
        res.status(500).json({ error: "Failed to fetch milestones" });
      } else {
        res.json(rows);
      }
    }
  );
});

app.put("/api/milestones/:id", (req, res) => {
  const milestoneId = req.params.id;
  const { name, description, order_index } = req.body;

  db.run(
    "UPDATE milestones SET name = ?, description = ?, order_index = ? WHERE id = ?",
    [name, description, order_index, milestoneId],
    function (err) {
      if (err) {
        console.error("Error updating milestone:", err);
        res.status(500).json({ error: "Failed to update milestone" });
      } else {
        res.json({ message: "Milestone updated successfully" });
      }
    }
  );
});

app.delete("/api/milestones/:id", (req, res) => {
  const milestoneId = req.params.id;

  // First delete all tasks associated with this milestone
  db.run(
    "DELETE FROM tasks WHERE milestone_id = ?",
    [milestoneId],
    function (err) {
      if (err) {
        console.error("Error deleting tasks for milestone:", err);
        res.status(500).json({ error: "Failed to delete tasks for milestone" });
        return;
      }

      // Then delete the milestone
      db.run(
        "DELETE FROM milestones WHERE id = ?",
        [milestoneId],
        function (err) {
          if (err) {
            console.error("Error deleting milestone:", err);
            res.status(500).json({ error: "Failed to delete milestone" });
          } else {
            res.json({
              message: "Milestone and associated tasks deleted successfully",
            });
          }
        }
      );
    }
  );
});

// Tasks API
app.post("/api/specs/:id/tasks", (req, res) => {
  const specId = req.params.id;
  const { milestone_id, title, description, priority, assigned_to, due_date } =
    req.body;

  db.run(
    "INSERT INTO tasks (spec_id, milestone_id, title, description, priority, assigned_to, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [specId, milestone_id, title, description, priority, assigned_to, due_date],
    function (err) {
      if (err) {
        console.error("Error creating task:", err);
        res.status(500).json({ error: "Failed to create task" });
      } else {
        res.json({
          id: this.lastID,
          spec_id: specId,
          milestone_id,
          title,
          description,
          priority,
          assigned_to,
          due_date,
          status: "pending",
          created_at: new Date().toISOString(),
        });
      }
    }
  );
});

app.get("/api/specs/:id/tasks", (req, res) => {
  const specId = req.params.id;

  db.all(
    `SELECT t.*, m.name as milestone_name, m.description as milestone_description
     FROM tasks t
     LEFT JOIN milestones m ON t.milestone_id = m.id
     WHERE t.spec_id = ?
     ORDER BY m.order_index ASC, t.created_at DESC`,
    [specId],
    (err, rows) => {
      if (err) {
        console.error("Error fetching tasks:", err);
        res.status(500).json({ error: "Failed to fetch tasks" });
      } else {
        res.json(rows);
      }
    }
  );
});

app.put("/api/tasks/:id", (req, res) => {
  const taskId = req.params.id;
  const {
    title,
    description,
    status,
    priority,
    assigned_to,
    due_date,
    pull_request,
  } = req.body;

  db.run(
    "UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, assigned_to = ?, due_date = ?, pull_request = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [
      title,
      description,
      status,
      priority,
      assigned_to,
      due_date,
      pull_request,
      taskId,
    ],
    function (err) {
      if (err) {
        console.error("Error updating task:", err);
        res.status(500).json({ error: "Failed to update task" });
      } else {
        res.json({ message: "Task updated successfully" });
      }
    }
  );
});

app.delete("/api/tasks/:id", (req, res) => {
  const taskId = req.params.id;

  db.run("DELETE FROM tasks WHERE id = ?", [taskId], function (err) {
    if (err) {
      console.error("Error deleting task:", err);
      res.status(500).json({ error: "Failed to delete task" });
    } else {
      res.json({ message: "Task deleted successfully" });
    }
  });
});

// Chat history API
app.post("/api/specs/:id/chat", (req, res) => {
  const specId = req.params.id;
  const { message, sender, active_form_field } = req.body;

  db.run(
    "INSERT INTO chat_history (spec_id, message, sender, active_form_field) VALUES (?, ?, ?, ?)",
    [specId, message, sender, active_form_field],
    function (err) {
      if (err) {
        console.error("Error saving chat message:", err);
        res.status(500).json({ error: "Failed to save chat message" });
      } else {
        res.json({
          id: this.lastID,
          spec_id: specId,
          message,
          sender,
          active_form_field,
          created_at: new Date().toISOString(),
        });
      }
    }
  );
});

app.get("/api/specs/:id/chat", (req, res) => {
  const specId = req.params.id;

  db.all(
    "SELECT * FROM chat_history WHERE spec_id = ? ORDER BY created_at ASC",
    [specId],
    (err, rows) => {
      if (err) {
        console.error("Error fetching chat history:", err);
        res.status(500).json({ error: "Failed to fetch chat history" });
      } else {
        res.json(rows);
      }
    }
  );
});

app.delete("/api/specs/:id/chat", (req, res) => {
  const specId = req.params.id;

  db.run(
    "DELETE FROM chat_history WHERE spec_id = ?",
    [specId],
    function (err) {
      if (err) {
        console.error("Error clearing chat history:", err);
        res.status(500).json({ error: "Failed to clear chat history" });
      } else {
        res.json({
          message: "Chat history cleared successfully",
          deletedCount: this.changes,
        });
      }
    }
  );
});

// OpenAI chat completion endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, activeFormField, specId } = req.body;

    // Check if API key is set
    if (
      !process.env.OPENAI_API_KEY ||
      process.env.OPENAI_API_KEY === "your_openai_api_key_here"
    ) {
      throw new Error(
        "OpenAI API key not configured. Please set OPENAI_API_KEY in your .env file."
      );
    }

    console.log(
      "API Key configured:",
      process.env.OPENAI_API_KEY ? "Yes" : "No"
    );
    console.log("sent message", JSON.stringify(messages));

    // Call OpenAI API
    let response;
    try {
      response = await fetch(
        "https://api.novita.ai/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages,
            max_tokens: 500,
            temperature: 0.7,
          }),
        }
      );
    } catch (fetchError) {
      console.error("Fetch error:", fetchError);
      throw new Error(`Network error: ${fetchError.message}`);
    }

    if (!response || !response.ok) {
      let errorText = "Unknown error";
      try {
        if (response) {
          errorText = await response.text();
        }
      } catch (textError) {
        errorText = "Could not read error response";
      }

      const status = response ? response.status : "No response";
      const statusText = response ? response.statusText : "Network error";
      throw new Error(
        `OpenAI API error: ${status} ${statusText} - ${errorText}`
      );
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Save the chat messages to database if specId is provided
    if (specId) {
      // Find the last user message
      const lastUserMessage = messages.findLast((msg) => msg.role === "user");
      if (lastUserMessage) {
        // Save user message
        db.run(
          "INSERT INTO chat_history (spec_id, message, sender, active_form_field) VALUES (?, ?, ?, ?)",
          [specId, lastUserMessage.content, "user", activeFormField]
        );
      }

      // Save AI response
      db.run(
        "INSERT INTO chat_history (spec_id, message, sender, active_form_field) VALUES (?, ?, ?, ?)",
        [specId, aiResponse, "ai", activeFormField]
      );
    }

    res.json({
      response: aiResponse,
      usage: data.usage,
      active_form_field: activeFormField,
    });
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    res.status(500).json({
      error: "Failed to get AI response",
      details: error.message,
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Database file: ${dbPath}`);
});
