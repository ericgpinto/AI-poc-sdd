CREATE TABLE athlete
(
    id         UUID                     NOT NULL,
    name       VARCHAR(100)             NOT NULL,
    position   VARCHAR(20)              NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT ck_athlete_position CHECK (position IN
        ('GOALKEEPER', 'DEFENDER', 'WINGER', 'MIDFIELDER', 'FORWARD', 'PIVOT'))
);

CREATE INDEX ix_athlete_created_at_id ON athlete (created_at DESC, id DESC);
