-- Demo data for Dev Works - Pokemon Card Binder Project
-- This script inserts milestones and tasks for a demo of the product

-- First, ensure we have a spec (using default spec ID 1)
INSERT OR IGNORE INTO specs (id, login_id, created_at, updated_at)
VALUES (1, 'demo_user', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Milestone 1: Project Setup & Core Frontend Foundation
INSERT INTO milestones (spec_id, name, description, order_index, created_at)
VALUES (1, 'Project Setup & Core Frontend Foundation', 'Initialize the project, set up the basic frontend structure, and implement user authentication.', 1, CURRENT_TIMESTAMP);

-- Get the milestone ID for Milestone 1
SELECT last_insert_rowid() as milestone1_id;

-- Tasks for Milestone 1
INSERT INTO tasks (spec_id, milestone_id, title, description, status, priority, assigned_to, due_date, created_at, updated_at) VALUES
(1, (SELECT last_insert_rowid()), 'Project Initialization', 'Set up a new Vite project with React and TypeScript. Initialize a Git repository. Install necessary dependencies: react, react-dom, tailwindcss, lucide-react.', 'pending', 'high', 'Frontend Team', '2024-01-15', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Supabase Project Setup', 'Create a new Supabase project. Define the database schema for profiles, pokemon_cards, card_varieties, user_cards, and card_photos. Create the necessary tables and relationships.', 'pending', 'high', 'Backend Team', '2024-01-16', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Frontend Setup & Basic UI', 'Configure Tailwind CSS. Create the main App.tsx component and a basic layout. Implement a simple header and footer.', 'pending', 'medium', 'Frontend Team', '2024-01-17', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Authentication', 'Create the AuthModal component for user sign-up and sign-in. Implement the useAuth hook to handle user authentication with Supabase Auth. Implement protected routes or conditional rendering based on authentication state.', 'pending', 'high', 'Frontend Team', '2024-01-18', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'User Profile', 'Create the UserProfile component to display user information. Allow users to update their profile information (e.g., name, avatar).', 'pending', 'medium', 'Frontend Team', '2024-01-19', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Milestone 2: Core Binder Functionality
INSERT INTO milestones (spec_id, name, description, order_index, created_at)
VALUES (1, 'Core Binder Functionality', 'Implement the core features of the Pokémon card binder, allowing users to add, view, and manage their cards.', 2, CURRENT_TIMESTAMP);

-- Tasks for Milestone 2
INSERT INTO tasks (spec_id, milestone_id, title, description, status, priority, assigned_to, due_date, created_at, updated_at) VALUES
(1, (SELECT last_insert_rowid()), 'Displaying Cards', 'Create the PokemonBinder component to display a user''s card collection. Implement the useCards hook to fetch a user''s cards from the Supabase database. Create a Card component to display individual card information.', 'pending', 'high', 'Frontend Team', '2024-01-25', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Adding Cards', 'Create the AddCardModal component to allow users to add new cards to their collection. Implement a search functionality to find Pokémon cards from the Pokemon TCG API. Allow users to select a card, specify its variety, and add it to their collection.', 'pending', 'high', 'Frontend Team', '2024-01-26', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Card Details', 'Create the CardDetailsModal component to display detailed information about a specific card. Allow users to edit card details, such as quantity, condition, and notes. Allow users to upload photos of their cards.', 'pending', 'medium', 'Frontend Team', '2024-01-27', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Deleting Cards', 'Implement the ability for users to remove cards from their collection.', 'pending', 'low', 'Frontend Team', '2024-01-28', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Milestone 3: Price Updates & Backend Logic
INSERT INTO milestones (spec_id, name, description, order_index, created_at)
VALUES (1, 'Price Updates & Backend Logic', 'Implement the backend logic for automatically updating card prices.', 3, CURRENT_TIMESTAMP);

-- Tasks for Milestone 3
INSERT INTO tasks (spec_id, milestone_id, title, description, status, priority, assigned_to, due_date, created_at, updated_at) VALUES
(1, (SELECT last_insert_rowid()), 'Price Update Function', 'Create the update-card-prices Supabase function. Implement the logic to fetch card prices from the Pokemon TCG API. Implement the logic to match the API data with the cards in the database and update their market values.', 'pending', 'high', 'Backend Team', '2024-02-05', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Price Update Scheduling', 'Create the schedule-price-updates Supabase function. Implement the logic to trigger the update-card-prices function. Set up a cron job or a scheduled task to call the schedule-price-updates function periodically.', 'pending', 'medium', 'Backend Team', '2024-02-06', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Price Update Status', 'Create the PriceUpdateStatus component to display the status of the last price update. Fetch the price update logs from the Supabase database and display them to the user.', 'pending', 'low', 'Frontend Team', '2024-02-07', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Milestone 4: Administration & Advanced Features
INSERT INTO milestones (spec_id, name, description, order_index, created_at)
VALUES (1, 'Administration & Advanced Features', 'Implement an admin dashboard and other advanced features.', 4, CURRENT_TIMESTAMP);

-- Tasks for Milestone 4
INSERT INTO tasks (spec_id, milestone_id, title, description, status, priority, assigned_to, due_date, created_at, updated_at) VALUES
(1, (SELECT last_insert_rowid()), 'Admin Dashboard', 'Create the AdminDashboard component. Implement role-based access control to restrict access to the admin dashboard. Allow administrators to view all users and their collections. Allow administrators to manually trigger the price update function.', 'pending', 'medium', 'Full Stack Team', '2024-02-15', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Demo Mode', 'Implement the "demo mode" functionality. Create a mock Supabase client to provide sample data for users who are not logged in.', 'pending', 'medium', 'Frontend Team', '2024-02-16', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Search and Filtering', 'Implement advanced search and filtering options for the PokemonBinder component. Allow users to search for cards by name, set, type, etc. Allow users to sort their collection by different criteria (e.g., name, price, date acquired).', 'pending', 'medium', 'Frontend Team', '2024-02-17', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Milestone 5: Deployment & Final Touches
INSERT INTO milestones (spec_id, name, description, order_index, created_at)
VALUES (1, 'Deployment & Final Touches', 'Deploy the application and add any final touches.', 5, CURRENT_TIMESTAMP);

-- Tasks for Milestone 5
INSERT INTO tasks (spec_id, milestone_id, title, description, status, priority, assigned_to, due_date, created_at, updated_at) VALUES
(1, (SELECT last_insert_rowid()), 'Deployment', 'Deploy the frontend to a static hosting provider like Vercel or Netlify. Deploy the Supabase functions.', 'pending', 'high', 'DevOps Team', '2024-02-25', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Testing', 'Write unit tests for the custom hooks and components. Write integration tests for the core application flows.', 'pending', 'medium', 'QA Team', '2024-02-26', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Documentation', 'Create a README.md file with instructions on how to set up and run the project locally. Add comments to the code where necessary.', 'pending', 'low', 'Documentation Team', '2024-02-27', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(1, (SELECT last_insert_rowid()), 'Final Touches', 'Polish the UI and UX. Optimize the application for performance. Fix any remaining bugs.', 'pending', 'medium', 'Full Stack Team', '2024-02-28', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
