-- Sample data for testing EcoQuest platform

-- Insert sample schools
INSERT INTO schools (name, type, address, city, state, country) VALUES
('Green Valley High School', 'school', '123 Eco Street', 'Mumbai', 'Maharashtra', 'India'),
('Eco Warriors College', 'college', '456 Nature Avenue', 'Delhi', 'Delhi', 'India'),
('Sustainable University', 'university', '789 Green Campus', 'Bangalore', 'Karnataka', 'India');

-- Insert sample learning modules
INSERT INTO learning_modules (title, description, content, category, difficulty_level, estimated_duration, points_reward, created_by) VALUES
('Introduction to Climate Change', 'Learn the basics of climate change and its impact on our planet.', 'Climate change refers to long-term shifts in global temperatures and weather patterns...', 'climate', 'beginner', 15, 20, (SELECT id FROM users LIMIT 1)),
('Waste Management 101', 'Understanding how to properly manage and reduce waste.', 'Waste management is the process of handling waste materials...', 'waste', 'beginner', 20, 25, (SELECT id FROM users LIMIT 1)),
('Renewable Energy Sources', 'Explore different types of renewable energy and their benefits.', 'Renewable energy comes from natural sources that are constantly replenished...', 'energy', 'intermediate', 25, 30, (SELECT id FROM users LIMIT 1));

-- Insert sample eco challenges
INSERT INTO eco_challenges (title, description, category, difficulty, points_reward, co2_saved, duration_days, requires_verification, verification_type) VALUES
('Use Public Transport', 'Use public transportation instead of private vehicles for one week', 'transport', 'easy', 50, 2.5, 7, true, 'photo'),
('Plant a Tree', 'Plant a tree in your community and document the process', 'nature', 'medium', 100, 5.0, 1, true, 'photo'),
('Reduce Plastic Usage', 'Avoid single-use plastics for one week', 'waste', 'easy', 30, 1.0, 7, true, 'photo'),
('Energy Conservation', 'Reduce electricity usage by 20% for one month', 'energy', 'hard', 200, 10.0, 30, true, 'photo');

-- Insert sample badges
INSERT INTO badges (name, description, category, criteria, points_reward, icon_url) VALUES
('First Steps', 'Complete your first learning module', 'achievement', '{"modules_completed": 1}', 10, 'https://example.com/badge1.png'),
('Eco Warrior', 'Complete 10 eco challenges', 'milestone', '{"challenges_completed": 10}', 50, 'https://example.com/badge2.png'),
('Tree Guardian', 'Plant your first tree', 'special', '{"trees_planted": 1}', 25, 'https://example.com/badge3.png'),
('Plastic Free', 'Complete plastic reduction challenge', 'achievement', '{"plastic_challenge": true}', 30, 'https://example.com/badge4.png');
