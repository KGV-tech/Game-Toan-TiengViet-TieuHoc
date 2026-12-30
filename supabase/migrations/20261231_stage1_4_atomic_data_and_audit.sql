-- Giai đoạn 1 & Giai đoạn 2 — Bản nâng cấp nguyên tử & kiểm toán Supabase:
-- 1. Hỗ trợ chấm điểm chuẩn cho dạng 'Hoàn thành Bảng' (tableRows = 4 ý) và 'Chọn nhiều Đúng/Sai' (selectionItems = 1 câu toàn vẹn) trong Thi đua nhóm.
-- 2. Lưu nguyên tử một giao dịch duy nhất (public.team_competition_save_atomic) kèm khóa dòng FOR UPDATE & kiểm tra p_expected_version (version_conflict).
-- 3. Hàm kiểm toán chỉ dành cho Admin (public.admin_list_unlinked_profiles) để rà soát các hồ sơ thiếu auth_user_id.

BEGIN;

-- 1. Mở rộng private.team_competition_answer_count cho 'Hoàn thành Bảng' và 'Chọn nhiều Đúng/Sai'
CREATE OR REPLACE FUNCTION private.team_competition_answer_count(question_item jsonb)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  statement_count integer;
  part_counts jsonb;
  raw_answer text;
  split_count integer;
BEGIN
  IF question_item IS NULL OR jsonb_typeof(question_item) <> 'object' THEN
    RAISE EXCEPTION 'invalid_question_payload';
  END IF;

  IF COALESCE(question_item->>'type', '') = 'Hoàn thành Bảng'
     OR (jsonb_typeof(question_item->'tableRows') = 'array' AND jsonb_array_length(question_item->'tableRows') = 4) THEN
    RETURN 4;
  END IF;

  IF COALESCE(question_item->>'type', '') = 'Chọn nhiều Đúng/Sai'
     OR jsonb_typeof(question_item->'selectionItems') = 'array' THEN
    RETURN 1;
  END IF;

  IF jsonb_typeof(question_item->'subquestions') = 'array' AND jsonb_array_length(question_item->'subquestions') IN (1, 2, 4) THEN
    RETURN jsonb_array_length(question_item->'subquestions');
  END IF;

  IF jsonb_typeof(question_item->'statements') = 'array' AND jsonb_array_length(question_item->'statements') > 0 THEN
    statement_count := jsonb_array_length(question_item->'statements');
    IF statement_count NOT IN (1, 2, 4) THEN
      RAISE EXCEPTION 'unsupported_question_answer_count';
    END IF;
    RETURN statement_count;
  END IF;

  part_counts := question_item->'partAnswerCounts';
  IF jsonb_typeof(part_counts) = 'array' AND jsonb_array_length(part_counts) > 0 THEN
    statement_count := jsonb_array_length(part_counts);
    IF statement_count NOT IN (1, 2, 4) THEN
      RAISE EXCEPTION 'unsupported_question_answer_count';
    END IF;
    RETURN statement_count;
  END IF;

  raw_answer := btrim(COALESCE(question_item->>'ans', ''));
  IF raw_answer = '' THEN
    RETURN 1;
  END IF;

  IF COALESCE(question_item->>'type', '') IN ('Điền khuyết', 'Đúng/Sai', 'So sánh', 'Chuỗi Quy luật', 'Kéo thả') AND position(',' IN raw_answer) > 0 THEN
    SELECT count(*) INTO split_count
    FROM regexp_split_to_table(raw_answer, '\s*,\s*') AS token
    WHERE btrim(token) <> '';
    IF split_count IN (1, 2, 4) THEN
      RETURN split_count;
    END IF;
  END IF;

  RETURN 1;
END;
$$;

-- 2. Lưu nguyên tử toàn bộ trận thi đua nhóm (header + đội + thành viên + câu hỏi + chuẩn bị) trong 1 transaction duy nhất
DROP FUNCTION IF EXISTS public.team_competition_save_atomic(jsonb, jsonb, jsonb, jsonb, boolean, integer);

CREATE OR REPLACE FUNCTION public.team_competition_save_atomic(
  p_payload jsonb,
  p_expected_version integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_id uuid;
  v_existing record;
  v_next_version integer := 1;
  v_team jsonb;
  v_member_username text;
  v_member_pos integer;
  v_team_id uuid;
  v_questions jsonb;
  v_prepare boolean;
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;

  IF p_payload IS NULL OR jsonb_typeof(p_payload) <> 'object' THEN
    RAISE EXCEPTION 'invalid_competition_payload' USING ERRCODE = '22023';
  END IF;

  v_id := COALESCE(NULLIF(p_payload->>'id', '')::uuid, gen_random_uuid());
  v_prepare := COALESCE((p_payload->>'prepare')::boolean, false);

  SELECT id, status, version
  INTO v_existing
  FROM public.team_competitions
  WHERE id = v_id
  FOR UPDATE;

  IF FOUND THEN
    IF v_existing.status IN ('active', 'ended') THEN
      RAISE EXCEPTION 'competition_locked_status' USING ERRCODE = 'P0001';
    END IF;
    IF p_expected_version IS NOT NULL AND v_existing.version IS DISTINCT FROM p_expected_version THEN
      RAISE EXCEPTION 'version_conflict' USING ERRCODE = 'P0001';
    END IF;
    v_next_version := COALESCE(v_existing.version, 1) + 1;
  END IF;

  INSERT INTO public.team_competitions (
    id,
    name,
    classlevel,
    class_name,
    participant_mode,
    question_mode,
    common_exam_id,
    presentation_theme,
    presentation_team_identity,
    time_limit_minutes,
    status,
    version
  ) VALUES (
    v_id,
    COALESCE(NULLIF(btrim(p_payload->>'name'), ''), 'Bản nháp thi đua nhóm'),
    COALESCE(NULLIF(btrim(p_payload->>'classlevel'), ''), '4'),
    NULLIF(btrim(COALESCE(p_payload->>'class_name', '')), ''),
    COALESCE(NULLIF(p_payload->>'participant_mode', ''), 'manual'),
    COALESCE(NULLIF(p_payload->>'question_mode', ''), 'same'),
    NULLIF(COALESCE(p_payload->>'common_exam_id', ''), '')::uuid,
    COALESCE(NULLIF(p_payload->>'presentation_theme', ''), 'speed-race'),
    COALESCE(p_payload->'presentation_team_identity', '{}'::jsonb),
    CASE
      WHEN p_payload->>'time_limit_minutes' IS NULL OR p_payload->>'time_limit_minutes' = '' THEN NULL
      ELSE (p_payload->>'time_limit_minutes')::integer
    END,
    'draft',
    v_next_version
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    classlevel = EXCLUDED.classlevel,
    class_name = EXCLUDED.class_name,
    participant_mode = EXCLUDED.participant_mode,
    question_mode = EXCLUDED.question_mode,
    common_exam_id = EXCLUDED.common_exam_id,
    presentation_theme = EXCLUDED.presentation_theme,
    presentation_team_identity = EXCLUDED.presentation_team_identity,
    time_limit_minutes = EXCLUDED.time_limit_minutes,
    status = 'draft',
    version = EXCLUDED.version,
    updated_at = timezone('utc', now());

  DELETE FROM public.team_competition_members WHERE competition_id = v_id;
  DELETE FROM public.team_competition_teams WHERE competition_id = v_id;

  IF jsonb_typeof(p_payload->'teams') = 'array' THEN
    FOR v_team IN SELECT value FROM jsonb_array_elements(p_payload->'teams')
    LOOP
      v_team_id := COALESCE(NULLIF(v_team->>'id', '')::uuid, gen_random_uuid());
      INSERT INTO public.team_competition_teams (
        id,
        competition_id,
        name,
        position,
        target_member_count,
        leader_username,
        exam_id,
        status
      ) VALUES (
        v_team_id,
        v_id,
        COALESCE(NULLIF(btrim(v_team->>'name'), ''), 'Đội ' || COALESCE(v_team->>'position', '1')),
        COALESCE((v_team->>'position')::integer, 1),
        CASE
          WHEN v_team->>'target_member_count' IS NULL OR v_team->>'target_member_count' = '' THEN NULL
          ELSE (v_team->>'target_member_count')::integer
        END,
        COALESCE(NULLIF(btrim(v_team->>'leader_username'), ''), '__draft__' || v_team_id::text),
        NULLIF(COALESCE(v_team->>'exam_id', ''), '')::uuid,
        'pending'
      );

      IF jsonb_typeof(v_team->'member_usernames') = 'array' THEN
        v_member_pos := 0;
        FOR v_member_username IN SELECT value #>> '{}' FROM jsonb_array_elements(v_team->'member_usernames')
        LOOP
          IF btrim(COALESCE(v_member_username, '')) <> '' THEN
            v_member_pos := v_member_pos + 1;
            INSERT INTO public.team_competition_members (
              competition_id,
              team_id,
              username,
              position
            ) VALUES (
              v_id,
              v_team_id,
              btrim(v_member_username),
              v_member_pos
            );
          END IF;
        END LOOP;
      END IF;

      v_questions := v_team->'questions';
      IF jsonb_typeof(v_questions) = 'array' AND jsonb_array_length(v_questions) > 0 THEN
        PERFORM public.team_competition_save_questions(v_team_id, v_questions);
      END IF;
    END LOOP;
  END IF;

  IF v_prepare THEN
    PERFORM public.team_competition_prepare(v_id);
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'atomic', true,
    'id', v_id,
    'status', CASE WHEN v_prepare THEN 'prepared' ELSE 'draft' END,
    'version', v_next_version
  );
END;
$$;

REVOKE ALL ON FUNCTION public.team_competition_save_atomic(jsonb, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.team_competition_save_atomic(jsonb, integer) TO authenticated;

-- 3. Hàm kiểm toán chỉ dành cho Admin để rà soát các hồ sơ chưa liên kết auth_user_id
CREATE OR REPLACE FUNCTION public.admin_list_unlinked_profiles()
RETURNS TABLE (
  id bigint,
  username text,
  fullname text,
  role text,
  classlevel text,
  class_name text,
  approved boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'admin_only' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT
    u.id,
    u.username,
    u.fullname,
    u.role,
    u.classlevel,
    u.class_name,
    u.approved
  FROM public.game_users AS u
  WHERE u.auth_user_id IS NULL
  ORDER BY u.role ASC, u.username ASC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_unlinked_profiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_unlinked_profiles() TO authenticated;

COMMIT;
