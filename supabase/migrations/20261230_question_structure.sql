ALTER TABLE public.game_questions ADD COLUMN IF NOT EXISTS question_structure jsonb;
NOTIFY pgrst, 'reload schema';
