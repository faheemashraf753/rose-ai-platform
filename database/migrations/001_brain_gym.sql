USE rose_db;

CREATE TABLE IF NOT EXISTS brain_gym_profiles (
    profile_key VARCHAR(50) PRIMARY KEY,
    total_xp INT UNSIGNED NOT NULL DEFAULT 0,
    total_points INT UNSIGNED NOT NULL DEFAULT 0,
    games_played INT UNSIGNED NOT NULL DEFAULT 0,
    correct_answers INT UNSIGNED NOT NULL DEFAULT 0,
    current_streak INT UNSIGNED NOT NULL DEFAULT 0,
    longest_streak INT UNSIGNED NOT NULL DEFAULT 0,
    last_played_date DATE NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO brain_gym_profiles (profile_key) VALUES ('local');

CREATE TABLE IF NOT EXISTS brain_gym_challenges (
    challenge_id CHAR(36) PRIMARY KEY,
    game_type VARCHAR(40) NOT NULL,
    difficulty VARCHAR(10) NOT NULL,
    challenge_data JSON NOT NULL,
    answer VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_brain_gym_game (game_type, difficulty)
);

CREATE TABLE IF NOT EXISTS brain_gym_attempts (
    attempt_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    profile_key VARCHAR(50) NOT NULL,
    challenge_id CHAR(36) NOT NULL,
    submitted_answer VARCHAR(255) NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    points_earned INT UNSIGNED NOT NULL DEFAULT 0,
    time_taken_seconds INT UNSIGNED NULL,
    attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_brain_gym_attempt_profile
        FOREIGN KEY (profile_key)
        REFERENCES brain_gym_profiles(profile_key),
    CONSTRAINT fk_brain_gym_attempt_challenge
        FOREIGN KEY (challenge_id)
        REFERENCES brain_gym_challenges(challenge_id),
    INDEX idx_brain_gym_attempt_profile (profile_key),
    INDEX idx_brain_gym_attempt_challenge (challenge_id)
);