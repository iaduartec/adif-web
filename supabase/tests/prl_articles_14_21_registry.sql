begin;
do $$
begin
  if (select count(*) from private.active_learning_questions q
      join (values
        ('orig-gen-prl-14-21-001', 'A', 'prl-art14-proteccion'),
        ('orig-gen-prl-14-21-002', 'B', 'prl-art17-equipment-protection'),
        ('orig-gen-prl-14-21-003', 'C', 'prl-art18-information-consultation'),
        ('orig-gen-prl-14-21-004', 'D', 'prl-art21-serious-imminent-risk')
      ) as expected(id, answer, concept) on q.question_id = expected.id
      where q.correct_answer = expected.answer and q.concept_ids = array[expected.concept]
        and q.simulation_id = 'practice:original:general-knowledge') <> 4 then
    raise exception 'PRL 14–21 registry does not match the reviewed original questions';
  end if;
end;
$$;
rollback;
