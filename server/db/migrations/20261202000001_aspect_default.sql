-- migrate:up
-- New notes are landscape by default (ADR 0113); existing rows keep their aspect.
ALTER TABLE "POST_T" ALTER COLUMN pst_aspect SET DEFAULT '16:9';

-- migrate:down
ALTER TABLE "POST_T" ALTER COLUMN pst_aspect SET DEFAULT '4:5';
