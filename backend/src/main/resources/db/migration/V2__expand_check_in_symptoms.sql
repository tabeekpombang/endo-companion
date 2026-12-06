DO $$
DECLARE
    constraint_name text;
BEGIN
    SELECT conname
      INTO constraint_name
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_attribute a ON a.attrelid = t.oid
                          AND a.attnum = ANY(c.conkey)
     WHERE t.relname = 'check_in_symptoms'
       AND a.attname = 'symptom_code'
       AND c.contype = 'c'
     LIMIT 1;

    IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE check_in_symptoms DROP CONSTRAINT %I', constraint_name);
    END IF;
END $$;

ALTER TABLE check_in_symptoms
    ADD CONSTRAINT check_in_symptoms_symptom_code_check
    CHECK (symptom_code IN (
        'PELVIC_PAIN',
        'BLOATING',
        'FATIGUE',
        'BACK_PAIN',
        'NAUSEA',
        'HEADACHE',
        'CONSTIPATION',
        'DIARRHEA',
        'BLADDER_PAIN',
        'PAINFUL_INTERCOURSE',
        'PAINFUL_PERIODS',
        'OTHER'
    ));
