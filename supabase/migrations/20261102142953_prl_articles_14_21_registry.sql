-- Register only reviewed original practice; preserve retired IDs and access controls.
insert into private.learning_concepts (concept_id, active)
select concept_id, true from (values
  ('prl-art14-proteccion'), ('prl-art17-equipment-protection'),
  ('prl-art18-information-consultation'), ('prl-art21-serious-imminent-risk')
) as entry(concept_id)
on conflict (concept_id) do nothing;

insert into private.learning_questions (question_id, correct_answer, concept_ids, simulation_id, active)
select entry.question_id, entry.correct_answer, array[entry.concept_id],
       'practice:original:general-knowledge',
       exists (select 1 from private.learning_concepts where concept_id = entry.concept_id and active)
from (values
  ('orig-gen-prl-14-21-001', 'A', 'prl-art14-proteccion'),
  ('orig-gen-prl-14-21-002', 'B', 'prl-art17-equipment-protection'),
  ('orig-gen-prl-14-21-003', 'C', 'prl-art18-information-consultation'),
  ('orig-gen-prl-14-21-004', 'D', 'prl-art21-serious-imminent-risk')
) as entry(question_id, correct_answer, concept_id)
on conflict (question_id) do update
set correct_answer = excluded.correct_answer,
    concept_ids = excluded.concept_ids,
    simulation_id = excluded.simulation_id,
    active = private.learning_questions.active and excluded.active;
