-- migrate:up
-- Modules beyond computing (#211, ADR 0120). The codes are made up in the APU style.
INSERT INTO "MODULE_T" (mod_code, mod_name, mod_programme) VALUES
    ('BM015-2-1', 'Principles of Management', 'BA (Hons) Business Management'),
    ('BM028-3-2', 'Marketing Management', 'BA (Hons) Marketing Management'),
    ('AF012-3-1', 'Financial Accounting', 'BA (Hons) Accounting and Finance'),
    ('AF034-3-2', 'Corporate Finance', 'BA (Hons) Accounting and Finance'),
    ('EE021-3-2', 'Circuit Analysis', 'BEng (Hons) Electrical and Electronic Engineering'),
    ('ME017-3-2', 'Engineering Mechanics', 'BEng (Hons) Mechatronic Engineering'),
    ('DS011-3-1', 'Design Principles', 'BA (Hons) Visual Communication Design'),
    ('PY014-3-1', 'Introduction to Psychology', 'BSc (Hons) Psychology'),
    ('LW022-3-2', 'Contract Law', 'LLB (Hons) Law'),
    ('MD019-3-2', 'Media and Communication Studies', 'BA (Hons) Media and Communication'),
    ('TH016-3-1', 'Tourism and Hospitality Management', 'BA (Hons) Tourism Management'),
    ('BT013-3-1', 'Cell Biology', 'BSc (Hons) Biotechnology')
ON CONFLICT (mod_code) DO NOTHING;

-- migrate:down
DELETE FROM "MODULE_T"
WHERE mod_code IN ('BM015-2-1', 'BM028-3-2', 'AF012-3-1', 'AF034-3-2', 'EE021-3-2', 'ME017-3-2', 'DS011-3-1',
                   'PY014-3-1', 'LW022-3-2', 'MD019-3-2', 'TH016-3-1', 'BT013-3-1');
