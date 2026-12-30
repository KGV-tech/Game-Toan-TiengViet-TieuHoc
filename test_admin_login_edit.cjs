const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const nodeModule = require('node:module');

function transpileTypeScript(tsSource) {
  if (typeof nodeModule.stripTypeScriptTypes === 'function') {
    return nodeModule.stripTypeScriptTypes(tsSource);
  }
  try {
    const esbuild = require('esbuild');
    return esbuild.transformSync(tsSource, { loader: 'ts', format: 'cjs' }).code;
  } catch (_) {
    // Zero-dependency fallback for offline Node 18 environments without node_modules
    return tsSource
      .replace(/:\s*ReturnType<typeof\s+createClient>/g, '')
      .replace(/:\s*Record<[^>=]+>/g, '')
      .replace(/:\s*string\s*\|\s*null/g, '')
      .replace(/:\s*(?:string|unknown|number|boolean)\b/g, '')
      .replace(/(Deno\.env\.get\([^)]+\))!/g, '$1');
  }
}

const source = fs.readFileSync('supabase/functions/admin-users/index.ts', 'utf8').replace(/^import .*$/m, '');
let handler, caller = 'admin', taken = false, saved, lastProfilePatch = null;
const admin = {
  from() {
    let key;
    return {
      select() { return this; },
      eq(k) { key = k; return this; },
      neq() { key = 'taken'; return this; },
      update(patch) {
        lastProfilePatch = patch;
        return {
          eq() {
            return {
              select() {
                return {
                  async single() {
                    return { data: { id: 1, username: 'hs01', stars: 15, totalscore: 90, ...patch }, error: null };
                  }
                };
              }
            };
          }
        };
      },
      async maybeSingle() {
        return {
          data: key === 'auth_user_id'
            ? { role: caller }
            : key === 'taken'
              ? (taken ? { id: 2 } : null)
              : { id: 1, username: 'hs01', role: 'student', auth_user_id: 's1' }
        };
      }
    };
  },
  auth: {
    getUser: async () => ({ data: { user: { id: 'teacher' } } }),
    admin: {
      getUserById: async () => ({ data: { user: { email: 'hs01@game.local' } } }),
      updateUserById: async (id, fields) => {
        assert.equal(id, 's1');
        saved = fields;
        return { data: { user: { email: fields.email } } };
      }
    }
  }
};

vm.runInNewContext(transpileTypeScript(source), {
  Response,
  Request,
  createClient: () => admin,
  Deno: { env: { get: () => '' }, serve: fn => (handler = fn) }
});

const send = async extra => handler(new Request('https://example.invalid', {
  method: 'POST',
  headers: { Authorization: 'Bearer test' },
  body: JSON.stringify({ action: 'update_login', username: 'hs01', previous_login: 'hs01', student_id: 1, login: 'hs02', ...extra })
}));

(async () => {
  caller = 'student';
  assert.equal((await send({})).status, 403);
  caller = 'admin';
  assert.equal((await send({ login: 'Bad Space' })).status, 422);
  taken = true;
  assert.equal((await send({})).status, 409);
  taken = false;
  assert.equal((await send({ password: 'short' })).status, 422);
  const ok = await send({ password: 'newpassword123' });
  assert.equal(ok.status, 200);
  assert.deepEqual({ ...saved }, { email: 'hs02@game.local', email_confirm: true, password: 'newpassword123' });

  // Verify non-destructive approve preserves existing student stars & history
  const approveRes = await handler(new Request('https://example.invalid', {
    method: 'POST',
    headers: { Authorization: 'Bearer test' },
    body: JSON.stringify({ action: 'approve', username: 'hs01' })
  }));
  assert.equal(approveRes.status, 200);
  assert.deepEqual({ ...lastProfilePatch }, { approved: true }, 'Approve must not wipe existing student stars, score, or history.');
  console.log('Admin login edit & non-destructive approve contract verified.');
})();
