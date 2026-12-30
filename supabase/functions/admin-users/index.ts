import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const responseHeaders = (origin: string | null) => {
  const allowedOrigin = Deno.env.get('APP_ORIGIN') || ''
  return origin && origin === allowedOrigin
    ? { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': allowedOrigin, 'Vary': 'Origin' }
    : { 'Content-Type': 'application/json' }
}

const json = (body: unknown, status = 200, origin: string | null = null) => new Response(JSON.stringify(body), {
  status, headers: responseHeaders(origin),
})

const internalEmail = (username: string) => `${username.toLowerCase()}@game.local`
const normalizeUsername = (username: unknown) => typeof username === 'string' ? username.trim().toLowerCase() : ''
const validUsername = (username: string) => /^[a-z0-9._-]{3,32}$/.test(username)
const validFullname = (fullname: unknown) => typeof fullname === 'string' && fullname.trim().length >= 1 && fullname.trim().length <= 120
const validClasslevel = (classlevel: unknown) => ['1', '2', '3', '4', '5'].includes(String(classlevel))
const normalizeClassLevel = (classlevel: unknown) => String(classlevel ?? '').trim().replace(/^Lớp\s*/i, '').trim()
const normalizeClassName = (className: unknown) => typeof className === 'string' ? className.trim().replace(/^Lớp\s*/i, '').trim() : ''
const validClassName = (className: unknown) => className === undefined || className === null || (typeof className === 'string' && className.trim().length <= 64)
const validGender = (gender: unknown) => gender === undefined || gender === null || gender === '' || ['male', 'female'].includes(String(gender))
const studentAvatarKeys = new Set([
  'boy-short', 'boy-side', 'boy-curly', 'boy-bowl', 'boy-spiky',
  'girl-long', 'girl-bob', 'girl-twins', 'girl-braid', 'girl-doll',
  'boy-reader', 'boy-athlete', 'boy-artist', 'boy-explorer', 'boy-visor',
  'girl-captain', 'girl-artist', 'girl-reader', 'girl-athlete', 'girl-inventor',
  'boy-hoodie', 'boy-cap', 'boy-vest', 'boy-redhair', 'boy-goggles',
  'girl-ponytail', 'girl-curly', 'girl-pink-glasses', 'girl-buns', 'girl-sunhat',
  'boy-wavy', 'boy-fade', 'boy-dino', 'boy-headphones', 'boy-wink',
  'girl-flower', 'girl-bow', 'girl-star', 'girl-bunny', 'girl-streak',
  'cartoon-robot-cat', 'cartoon-lightning-squirrel', 'cartoon-rescue-pup', 'cartoon-dragon', 'cartoon-garden-alien',
  'cartoon-mini-robot', 'cartoon-cloud-fox', 'cartoon-otter', 'cartoon-red-panda', 'cartoon-pilot-bird',
])
const normalizeAvatarKey = (avatarKey: unknown) => typeof avatarKey === 'string' ? avatarKey.trim() : ''
const validAvatarKey = (avatarKey: unknown) => avatarKey === undefined || avatarKey === null || (typeof avatarKey === 'string' && studentAvatarKeys.has(normalizeAvatarKey(avatarKey)))

const classNameForLevelExists = async (admin: ReturnType<typeof createClient>, classlevel: unknown, className: string) => {
  if (!className) return true
  const { data, error } = await admin.from('game_users').select('role,classlevel,class_name')
  if (error) return null
  const targetLevel = normalizeClassLevel(classlevel)
  return (data || []).some((profile) => String(profile.role || '').toLowerCase() !== 'admin'
    && normalizeClassLevel(profile.classlevel) === targetLevel
    && normalizeClassName(profile.class_name) === className)
}

const findAuthUserByEmail = async (admin: ReturnType<typeof createClient>, targetEmail: string) => {
  const wanted = targetEmail.toLowerCase()
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) return { user: null, error }
    const users = Array.isArray(data?.users) ? data.users : []
    const found = users.find((user) => user.email?.toLowerCase() === wanted)
    if (found) return { user: found, error: null }
    if (!data?.nextPage || !users.length) break
  }
  return { user: null, error: null }
}

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin')
  const allowedOrigin = Deno.env.get('APP_ORIGIN') || ''
  if (origin && origin !== allowedOrigin) return json({ error: 'origin_not_allowed' }, 403, origin)
  if (request.method === 'OPTIONS') return new Response(null, {
    status: 204,
    headers: { ...responseHeaders(origin), 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' },
  })
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin)
  const authorization = request.headers.get('Authorization')
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'unauthenticated' }, 401, origin)

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(url, serviceKey)
  const token = authorization.slice('Bearer '.length)
  const { data: authData, error: authError } = await admin.auth.getUser(token)
  if (authError || !authData.user) return json({ error: 'unauthenticated' }, 401, origin)

  const { data: caller } = await admin.from('game_users')
    .select('role').eq('auth_user_id', authData.user.id).maybeSingle()
  if (caller?.role?.toLowerCase() !== 'admin') return json({ error: 'forbidden' }, 403, origin)

  const body = await request.json().catch(() => null)
  const { action, fullname, classlevel, password, class_name: rawClassName, gender: rawGender, avatar_key: rawAvatarKey } = body || {}
  const className = normalizeClassName(rawClassName)
  const gender = rawGender || null
  const avatarKey = normalizeAvatarKey(rawAvatarKey) || 'boy-short'
  // Keep game_users.username stable: assignments and competitions refer to it.
  if (action === 'list_logins') {
    const logins: Record<string,string> = {}
    for (let page = 1; ; page++) {
      const { data, error } = await admin.auth.admin.listUsers({page, perPage: 500})
      if (error) return json({error:'auth_lookup_failed'}, 500, origin)
      for (const user of data.users) {
        if (user.email?.endsWith('@game.local')) logins[user.id] = user.email.split('@')[0]
      }
      if (!data.nextPage || !data.users.length) break
    }
    return json({logins}, 200, origin)
  }

  if (action === 'list_unlinked') {
    const { data, error } = await admin.from('game_users')
      .select('id, username, fullname, role, classlevel, class_name, approved, auth_user_id')
      .is('auth_user_id', null)
    if (error) return json({ error: 'profile_lookup_failed' }, 500, origin)
    return json({ unlinked: data || [] }, 200, origin)
  }

  const username = normalizeUsername(body?.username)
  if (!validUsername(username)) return json({ error: 'invalid_username' }, 422, origin)

  if (action === 'create') {
    if (username === 'admin') return json({error:'invalid_username'},422,origin)
    const {data: reserved, error: lookup} = await admin.from('game_users').select('id').eq('username',username).maybeSingle()
    if (lookup || reserved) return json({error:'auth_account_exists'},409,origin)
    if (!validFullname(fullname) || !validClasslevel(classlevel) || typeof password !== 'string' || password.length < 8 || !validClassName(rawClassName) || !validGender(rawGender) || !validAvatarKey(rawAvatarKey)) {
      return json({ error: 'invalid_student_data' }, 422, origin)
    }
    const knownClassName = await classNameForLevelExists(admin, classlevel, className)
    if (knownClassName === null) return json({ error: 'class_lookup_failed' }, 500, origin)
    if (!knownClassName) return json({ error: 'invalid_student_data' }, 422, origin)
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: internalEmail(username), password, email_confirm: true,
    })
    if (createError || !created.user) return json({ error: 'auth_account_exists' }, 409, origin)
    const { data: profile, error: profileError } = await admin.from('game_users').insert({
      auth_user_id: created.user.id, username, fullname: fullname.trim(), password: null,
      classlevel: String(classlevel), class_name: className || null, gender, avatar_key: avatarKey, role: 'student', approved: true, history: [], totalscore: 0, stars: 0, total_stars_earned: 0,
    }).select().single()
    if (profileError) {
      const {error: cleanupError} = await admin.auth.admin.deleteUser(created.user.id)
      if (cleanupError) return json({error:'profile_cleanup_failed'},500,origin)
      return json({ error: 'profile_failed' }, 500, origin)
    }
    return json({ profile }, 200, origin)
  }

  if (action === 'update_profile' || action === 'approve') {
    const { data: profile, error: profileLookupError } = await admin.from('game_users')
      .select('id, auth_user_id, username, role').eq('username', username).maybeSingle()
    if (profileLookupError || !profile) return json({ error: 'student_not_found' }, 404, origin)
    if (String(profile.role || '').toLowerCase() === 'admin') return json({ error: 'invalid_student_data' }, 422, origin)

    if (action === 'approve') {
      // Preserve existing history, totalscore, stars, and total_stars_earned on approval!
      const { data: approvedProfile, error: approveError } = await admin.from('game_users')
        .update({ approved: true })
        .eq('id', profile.id).select().single()
      return approveError ? json({ error: 'profile_update_failed' }, 500, origin) : json({ profile: approvedProfile }, 200, origin)
    }

    if (!validFullname(fullname) || !validClasslevel(classlevel) || !validClassName(rawClassName) || !validGender(rawGender) || !validAvatarKey(rawAvatarKey)) {
      return json({ error: 'invalid_student_data' }, 422, origin)
    }
    const knownClassName = await classNameForLevelExists(admin, classlevel, className)
    if (knownClassName === null) return json({ error: 'class_lookup_failed' }, 500, origin)
    if (!knownClassName) return json({ error: 'invalid_student_data' }, 422, origin)
    const profileUpdate: Record<string, string | null> = {
      fullname: fullname.trim(), classlevel: String(classlevel), class_name: className || null, gender,
    }
    if (rawAvatarKey !== undefined) profileUpdate.avatar_key = avatarKey
    const { data: updatedProfile, error: updateError } = await admin.from('game_users')
      .update(profileUpdate)
      .eq('id', profile.id).select().single()
    return updateError ? json({ error: 'profile_update_failed' }, 500, origin) : json({ profile: updatedProfile }, 200, origin)
  }

  if (action === 'update_login') {
    const login = normalizeUsername(body.login)
    if (!validUsername(login) || login === 'admin') return json({error:'invalid_username'},422,origin)
    if (password !== undefined && (typeof password !== 'string' || password.length < 8))
      return json({error:'invalid_password'},422,origin)
    const {data: student,error: lookup} = await admin.from('game_users')
      .select('id,role,auth_user_id').eq('username',username).eq('id',body.student_id).maybeSingle()
    if (lookup || student?.role?.toLowerCase() !== 'student' || !student.auth_user_id)
      return json({error:'student_not_linked'},409,origin)
    const {data: taken,error: check} = await admin.from('game_users').select('id').eq('username',login).neq('id',student.id).maybeSingle()
    if (check || taken) return json({error:'auth_account_exists'},409,origin)
    const {data: current,error: read} = await admin.auth.admin.getUserById(student.auth_user_id)
    if (read || current.user?.email !== internalEmail(normalizeUsername(body.previous_login)))
      return json({error:'login_changed'},409,origin)
    const {data: saved,error} = await admin.auth.admin.updateUserById(student.auth_user_id,{
      email:internalEmail(login),email_confirm:true,...(password === undefined ? {} : {password})
    })
    if (error || saved.user?.email !== internalEmail(login))
      return json({error:error?.code==='email_exists' ? 'auth_account_exists':'login_update_failed'},409,origin)
    return json({ok:true,login},200,origin)
  }

  if (action === 'reset_password' || action === 'relink_profile') {
    if (typeof password !== 'string' || password.length < 8) return json({ error: 'invalid_password' }, 422, origin)
    const { data: profile } = await admin.from('game_users').select('auth_user_id,role').eq('username', username).maybeSingle()
    if (profile?.role?.toLowerCase() !== 'student') return json({ error: 'student_not_found' }, 404, origin)

    // Legacy profiles existed before Supabase Auth. The first teacher password reset (or explicit relink)
    // safely creates or reconnects that student's Auth account across paginated user lists.
    if (!profile.auth_user_id) {
      const email = internalEmail(username)
      const { user: existingAuth, error: listError } = await findAuthUserByEmail(admin, email)
      if (listError) return json({ error: 'auth_lookup_failed' }, 500, origin)
      let authUserId = existingAuth?.id
      if (authUserId) {
        const { data: owner, error: check } = await admin.from('game_users')
          .select('id').eq('auth_user_id', authUserId).maybeSingle()
        if (check || owner) return json({error:'profile_link_failed'},409,origin)
        const { error } = await admin.auth.admin.updateUserById(authUserId, { password })
        if (error) return json({ error: 'reset_failed' }, 500, origin)
      } else {
        const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
        if (error || !created.user) return json({ error: 'create_failed' }, 500, origin)
        authUserId = created.user.id
      }
      const { error: linkError } = await admin.from('game_users')
        .update({ auth_user_id: authUserId, password: null }).eq('username', username)
      return linkError ? json({ error: 'profile_link_failed' }, 500, origin) : json({ ok: true, legacy_profile_linked: true }, 200, origin)
    }

    const { error } = await admin.auth.admin.updateUserById(profile.auth_user_id, { password })
    return error ? json({ error: 'reset_failed' }, 500, origin) : json({ ok: true }, 200, origin)
  }

  if (action === 'delete') {
    const { data: profile, error: lookupError } = await admin.from('game_users').select('auth_user_id,role').eq('username', username).maybeSingle()
    if (lookupError || !profile) return json({ error: 'student_not_found' }, 404, origin)
    if (String(profile.role || '').toLowerCase() === 'admin') return json({ error: 'forbidden' }, 403, origin)
    if (profile.auth_user_id) {
      const { error: authDelError } = await admin.auth.admin.deleteUser(profile.auth_user_id)
      if (authDelError && authDelError.code !== 'user_not_found') {
        return json({ error: 'auth_delete_failed' }, 500, origin)
      }
    }
    const { error: dbDelError } = await admin.from('game_users').delete().eq('username', username)
    if (dbDelError) return json({ error: 'profile_delete_failed' }, 500, origin)
    return json({ ok: true }, 200, origin)
  }

  return json({ error: 'invalid_action' }, 422, origin)
})
