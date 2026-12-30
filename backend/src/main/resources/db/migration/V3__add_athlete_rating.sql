ALTER TABLE athlete
    ADD COLUMN rating DECIMAL(3, 1),
    ADD CONSTRAINT ck_athlete_rating CHECK (rating BETWEEN 0 AND 10);
