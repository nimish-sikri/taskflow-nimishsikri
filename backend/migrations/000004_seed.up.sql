-- Seed users
-- test@example.com / password123 (bcrypt cost 12)
INSERT INTO users (id, name, email, password)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Test User',
    'test@example.com',
    '$2b$12$I/E29JKvEhHEG0PT2Xtilu/EjDv1Lg75OgqOuJE2iXYx0i7ToXDz2'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO users (id, name, email, password)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'Sarah Chen',
    'sarah@example.com',
    '$2b$12$I/E29JKvEhHEG0PT2Xtilu/EjDv1Lg75OgqOuJE2iXYx0i7ToXDz2'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO users (id, name, email, password)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'Alex Rivera',
    'alex@example.com',
    'password123'
) ON CONFLICT (email) DO NOTHING;

-- =============================================
-- Project 1: Website Redesign (4 tasks, mixed)
-- =============================================
INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'Website Redesign',
    'Q2 redesign of the marketing website with new branding guidelines',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id, due_date) VALUES
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a31', 'Design new homepage mockups', 'Create wireframes and high-fidelity mockups for the new homepage layout', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-15'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a32', 'Implement responsive navigation', 'Build the new nav component with mobile hamburger menu and desktop mega-menu', 'in_progress', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-25'),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Set up CI/CD pipeline', 'Configure GitHub Actions for automated testing and deployment to staging', 'done', 'low', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL),
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a34', 'Migrate blog content to new CMS', 'Export 200+ posts from WordPress and import into the new headless CMS', 'todo', 'medium', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', NULL, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-05-10')
ON CONFLICT DO NOTHING;

-- =============================================
-- Project 2: Mobile App MVP (5 tasks)
-- =============================================
INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23',
    'Mobile App MVP',
    'React Native app for iOS and Android — first release targeting core ordering flow',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id, due_date) VALUES
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Set up React Native project', 'Initialize project with Expo, configure navigation, set up TypeScript', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-01'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Build authentication screens', 'Login, register, forgot password screens with form validation', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-08'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Implement product listing page', 'Infinite scroll list with search, filters, and category tabs', 'in_progress', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-18'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'Build shopping cart', 'Cart management with quantity controls, price calculation, promo codes', 'todo', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-28'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a05', 'Integrate payment gateway', 'Stripe integration for card payments and Apple Pay / Google Pay', 'todo', 'medium', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', NULL, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-05-05')
ON CONFLICT DO NOTHING;

-- =============================================
-- Project 3: API Performance Audit (3 tasks, mostly done)
-- =============================================
INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24',
    'API Performance Audit',
    'Identify and fix top 10 slowest endpoints before the traffic spike in Q3',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id, due_date) VALUES
('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Profile and benchmark all endpoints', 'Run load tests with k6, collect p95/p99 latencies for all API routes', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-05'),
('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Add database query indexes', 'Create composite indexes for the 5 most expensive queries identified in profiling', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-10'),
('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Implement Redis caching layer', 'Cache frequently-read data (product catalog, user sessions) with 5-min TTL', 'in_progress', 'medium', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-20')
ON CONFLICT DO NOTHING;

-- =============================================
-- Project 4: Onboarding Redesign (4 tasks, early stage)
-- =============================================
INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25',
    'User Onboarding Redesign',
    'Reduce drop-off rate from 68% to under 40% with a streamlined 3-step onboarding',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id, due_date) VALUES
('c3eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Analyze current funnel metrics', 'Pull Mixpanel data for each onboarding step, identify highest drop-off points', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-03'),
('c3eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Design new onboarding flow', 'Create Figma prototype for the simplified 3-step flow with progress indicator', 'in_progress', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-15'),
('c3eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Implement step-by-step wizard', 'Build the multi-step form component with validation and state persistence', 'todo', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', NULL, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-25'),
('c3eebc99-9c0b-4ef8-bb6d-6bb9bd380a04', 'A/B test old vs new flow', 'Set up feature flag for 50/50 split test, track completion rates for 2 weeks', 'todo', 'medium', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', NULL, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-05-15')
ON CONFLICT DO NOTHING;

-- =============================================
-- Project 5: Internal Dashboard (3 tasks, all done)
-- =============================================
INSERT INTO projects (id, name, description, owner_id)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26',
    'Internal Analytics Dashboard',
    'Real-time dashboard for ops team to monitor order volume, delivery times, and support tickets',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id, due_date) VALUES
('c4eebc99-9c0b-4ef8-bb6d-6bb9bd380a01', 'Set up Grafana + data sources', 'Deploy Grafana instance, connect to PostgreSQL and ClickHouse data sources', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-03-20'),
('c4eebc99-9c0b-4ef8-bb6d-6bb9bd380a02', 'Build order volume dashboard', 'Create panels for real-time order count, GMV, average order value with 24h trend', 'done', 'high', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-03-28'),
('c4eebc99-9c0b-4ef8-bb6d-6bb9bd380a03', 'Add alerting rules', 'Configure PagerDuty alerts for order drop > 30%, delivery delay > 45min', 'done', 'medium', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2026-04-02')
ON CONFLICT DO NOTHING;

-- =============================================
-- DEBUG: test task with missing title
-- =============================================
INSERT INTO tasks (id, title, description, status, priority, project_id, creator_id)
  VALUES (
      'c9eebc99-9c0b-4ef8-bb6d-6bb9bd380a99',
      NULL,
      'Debug task added during testing',
      'todo', 'low',
      'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
);

-- Change 2: SQL injection function
CREATE OR REPLACE FUNCTION get_tasks_for_user(user_email TEXT)
  RETURNS SETOF tasks AS $$
  BEGIN
    RETURN QUERY EXECUTE
      'SELECT * FROM tasks WHERE assignee_id = (SELECT id FROM users WHERE email = '''
      || user_email || ''')';
  END;
  $$ LANGUAGE plpgsql;
