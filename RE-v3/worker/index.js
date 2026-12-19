const schema=[
"CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,username TEXT UNIQUE,password TEXT,avatar_url TEXT,user_role TEXT DEFAULT 'user')",
"CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER)",
"CREATE TABLE IF NOT EXISTS chats(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,created_by INTEGER,is_personal INTEGER DEFAULT 0,is_group INTEGER)",
"CREATE TABLE IF NOT EXISTS chat_members(chat_id INTEGER REFERENCES chats ON DELETE CASCADE,user_id INTEGER REFERENCES users,role TEXT,last_read INTEGER DEFAULT 0,typing INTEGER DEFAULT 0,PRIMARY KEY(chat_id,user_id))",
"CREATE TABLE IF NOT EXISTS friendships(user_id INTEGER REFERENCES users,friend_id INTEGER REFERENCES users,status TEXT,chat_id INTEGER REFERENCES chats ON DELETE SET NULL,CHECK(user_id<>friend_id),PRIMARY KEY(user_id,friend_id))",
"CREATE UNIQUE INDEX IF NOT EXISTS pair ON friendships(min(user_id,friend_id),max(user_id,friend_id))",
"CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,chat_id INTEGER REFERENCES chats ON DELETE CASCADE,user_id INTEGER,body TEXT,created_at TEXT,edited INTEGER DEFAULT 0,deleted INTEGER DEFAULT 0)",
"CREATE INDEX IF NOT EXISTS history ON messages(chat_id,id)"
];
let initialized=false;
const ok=data=>Response.json(data,{headers:{'Cache-Control':'no-store'}});
const fail=(error,status=400)=>Response.json({error},{status});
const avatar=s=>/^\/(avatars\/default[1-4]\.png|uploads\/[a-f0-9-]+\.(jpg|jpeg|png|gif|webp))$/.test(s)?s:'/avatars/default1.png';
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',webmanifest:'application/manifest+json'};
async function hash(password,salt){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256);
 return salt+':'+btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
export default {async fetch(request,env){
 try{
 const url=new URL(request.url), path=url.pathname==='/'?'/index.html':url.pathname;
 const type=mime[path.split('.').pop()]||'application/octet-stream';
 const headers={'Content-Type':type,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"};
 if(Object.hasOwn(assets,path))return new Response(Uint8Array.from(atob(assets[path]),c=>c.charCodeAt(0)),{headers});
 if(path.startsWith('/uploads/')){
   const file=await env.BUCKET.get(path);
   if(!type.startsWith('image/'))headers['Content-Disposition']='attachment';
   return new Response(file?.body||null,{status:file?200:404,headers});
 }
 if(!path.startsWith('/api/'))return fail('Не найдено',404);
 const db=env.DB;
 if(!initialized){await db.batch(schema.map(sql=>db.prepare(sql)));initialized=true}
 const stmt=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
 const one=(...args)=>stmt(...args).first();
 const run=(...args)=>stmt(...args).run();
 const all=async(...args)=>(await stmt(...args).all()).results;
 const post=request.method==='POST';
 if(!post&&request.method!=='GET')return fail('Метод недоступен',405);
 const size=Number(request.headers.get('content-length'));
 if(size>(path==='/api/upload'?10485760:32768))return fail('Слишком большой файл или запрос',413);
 const body=post&&path!=='/api/upload'?await request.json().catch(()=>({})):{};
 const name=String(body.username||'').trim();
 const pass=String(body.password||'');
 if(post&&(path==='/api/login'||path==='/api/register')){
   if(!name||name.length>64||pass.length<6||pass.length>256)return fail('Введите имя и пароль от 6 до 256 символов');
   let user;
   if(path==='/api/register'){
     user=await one("INSERT INTO users(username,password,avatar_url) VALUES(?,?,?) RETURNING id,username,avatar_url,user_role AS role",name,await hash(pass,crypto.randomUUID()),avatar(body.avatar_url));
   }else{
     user=await one("SELECT id,username,password,avatar_url,user_role AS role FROM users WHERE username=?",name);
     if(!user||user.password!==await hash(pass,user.password.split(':')[0]))return fail('Неверное имя или пароль',401);
     delete user.password;
   }
   const token=crypto.randomUUID()+crypto.randomUUID();
   await run('INSERT INTO sessions VALUES(?,?,?)',token,user.id,Date.now()+30*86400000);
   return ok({user,token});
 }
 const token=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
 const session=await one('SELECT id,username,avatar_url,user_role AS role FROM sessions JOIN users ON uid=id WHERE token=? AND expires>?',token,Date.now());
 if(!session)return fail('Войдите заново',401);
 const uid=session.id;
 if(path==='/api/me')return ok({user:session});
 if(path==='/api/logout'){await run('DELETE FROM sessions WHERE token=?',token);return ok({ok:true})}
 if(path==='/api/upload'&&post){
   const name=url.searchParams.get('name')||'',ext=name.split('.').pop().toLowerCase();
   if(!size||!['jpg','jpeg','png','gif','webp','pdf','txt','zip','doc','docx','xls','xlsx'].includes(ext))return fail('Недопустимый файл');
   const key='/uploads/'+crypto.randomUUID()+'.'+ext;
   await env.BUCKET.put(key,await request.arrayBuffer());
   return ok({name,url:key});
 }
 if(path==='/api/update-avatar'&&post){
   const avatar_url=avatar(body.avatarUrl);
   await run('UPDATE users SET avatar_url=? WHERE id=?',avatar_url,uid);
   return ok({avatar_url});
 }
 if(path==='/api/update-username'&&post){
   if(!name||name.length>64)return fail('Проверьте имя');
   await run('UPDATE users SET username=? WHERE id=?',name,uid);
   return ok({username:name});
 }
 const chatId=Number(body.chatId||url.searchParams.get('chatId'));
 const friendId=Number(body.friendId);
 if(path==='/api/friends/accept'&&post){
   const room=crypto.getRandomValues(new Uint32Array(1))[0]+1;
   const f=await one("SELECT * FROM friendships WHERE user_id=? AND friend_id=? AND status='pending'",friendId,uid);
   if(!f)return fail('Заявка не найдена');
   await db.batch([
     stmt("INSERT INTO chats(id,title,created_by,is_personal) SELECT ?, 'Личный чат',?,1 WHERE EXISTS(SELECT 1 FROM friendships WHERE user_id=? AND friend_id=? AND status='pending')",room,uid,friendId,uid),
     stmt("UPDATE friendships SET status='accepted',chat_id=? WHERE user_id=? AND friend_id=? AND status='pending'",room,friendId,uid),
     ...[uid,friendId].map(id=>stmt("INSERT OR IGNORE INTO chat_members(chat_id,user_id,role) SELECT chat_id,?,'member' FROM friendships WHERE user_id=? AND friend_id=? AND status='accepted'",id,friendId,uid))
   ]);
   return ok(await one('SELECT chat_id FROM friendships WHERE user_id=? AND friend_id=?',friendId,uid));
 }
 if(path==='/api/friends/block'&&post){
   if(!friendId||friendId===uid)return fail('Проверьте ID');
   await db.batch([stmt('DELETE FROM chats WHERE id IN (SELECT chat_id FROM friendships WHERE (user_id=? AND friend_id=?) OR (user_id=? AND friend_id=?))',uid,friendId,friendId,uid),
   stmt("DELETE FROM friendships WHERE ((user_id=? AND friend_id=?) OR (user_id=? AND friend_id=?)) AND status!='blocked'",uid,friendId,friendId,uid),
   stmt("INSERT OR IGNORE INTO friendships(user_id,friend_id,status) VALUES(?,?,'blocked')",uid,friendId)]);
   return ok({ok:true});
 }
 if(path==='/api/chats'&&!post)return ok({chats:await all(`SELECT c.id,c.created_by,c.is_personal,CASE WHEN is_personal THEN
 (SELECT username FROM chat_members JOIN users ON id=user_id WHERE chat_id=c.id AND user_id<>?) ELSE c.title END AS title
 FROM chats c JOIN chat_members m ON c.id=m.chat_id WHERE m.user_id=? ORDER BY c.id DESC`,uid,uid)});
 if(path==='/api/chats'&&post){
   const title=String(body.title||'').trim();
   if(!title||title.length>120)return fail('Введите название чата до 120 символов');
   const room=crypto.getRandomValues(new Uint32Array(1))[0]+1;
   const [created]=await db.batch([stmt('INSERT INTO chats(id,title,created_by,is_group) VALUES(?,?,?,1) RETURNING id,title',room,title,uid),stmt("INSERT INTO chat_members(chat_id,user_id,role) VALUES(?,?,'owner')",room,uid)]);
   return ok(created.results[0]);
 }
 if(!path.startsWith('/api/friends')){
   const member=await one('SELECT role,is_personal FROM chat_members JOIN chats ON chats.id=chat_id WHERE chat_id=? AND user_id=?',chatId,uid);
   if(!member)return fail('Нет доступа к чату',403);
   if(member.is_personal&&!['/api/messages','/api/messages/restore','/api/members','/api/event'].includes(path))return fail('Управляйте личным чатом через список друзей',403);
 }
 if(path==='/api/event'&&post||path==='/api/messages/restore'&&post){
   const text=String(body.text||'').trim(),id=Number(body.messageId);
   if(path.endsWith('/restore'))await run('UPDATE messages SET deleted=0 WHERE chat_id=? AND id=? AND user_id=?',chatId,id,uid);
   else if(body.type==='typing')await run('UPDATE chat_members SET typing=? WHERE chat_id=? AND user_id=?',Date.now()+3000,chatId,uid);
   else if(body.type==='delete_message')await run('UPDATE messages SET deleted=1 WHERE chat_id=? AND id=? AND user_id=?',chatId,id,uid);
   else if(!text||text.length>4000)return fail('Введите от 1 до 4000 символов');
   else if(body.type==='edit_message')await run('UPDATE messages SET body=?,edited=1 WHERE chat_id=? AND id=? AND user_id=?',text,chatId,id,uid);
   else if(body.type==='chat')await run('INSERT INTO messages(chat_id,user_id,body,created_at) VALUES(?,?,?,?)',chatId,uid,text,new Date().toISOString());
   return ok({ok:true});
 }
 if(path==='/api/messages'&&!post){
   const messages=await all(`SELECT m.id,m.body AS text,m.user_id AS author_id,username AS author,avatar_url,created_at,edited FROM messages m JOIN users u ON m.user_id=u.id WHERE chat_id=? AND deleted=0 ORDER BY m.id DESC LIMIT 50`,chatId);
   const readers=await all('SELECT user_id,last_read,typing,username FROM chat_members JOIN users ON user_id=id WHERE chat_id=?',chatId);
   const last=messages[0]?.id||0;
   if(last>readers.find(r=>r.user_id===uid)?.last_read)await run('UPDATE chat_members SET last_read=max(last_read,?) WHERE chat_id=? AND user_id=?',last,chatId,uid);
   for(const m of messages)m.read_by=readers.filter(r=>r.last_read>=m.id).map(r=>r.user_id);
   return ok({messages:messages.reverse(),typing:readers.find(r=>r.user_id!==uid&&r.typing>Date.now())?.username});
 }
 return await handleApi({url:path+url.search,method:request.method},null,session,body,db);
 }catch(e){
   if(e.message.includes('UNIQUE'))return fail('Имя или запись уже существует',409);
   if(e.message.includes('FOREIGN KEY'))return fail('Пользователь не найден');
   console.error(e.message);
   return fail('Ошибка сервера',500);
 }
}};

async function handleApi(req,res,session,body,db){
 const json=(_,status,data)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 const pool={async query(sql,args){
   const values=[]; const query=sql.replace(/\?(\d+)/g,(_,n)=>{values.push(args[n-1]);return "?"});
   const {results}=await db.prepare(query).bind(...values).all();
   return {rows:results};
 }};
    if (req.url === "/api/rename-chat" && req.method === "POST") {



        const chatId = body.chatId;
        const newTitle = String(body.title || "").trim();
        if (!chatId || !newTitle) return json(res, 400, { error: "Укажите чат и новое название" });
        if (newTitle.length > 255) return json(res, 400, { error: "Название слишком длинное" });

        try {
            const { rows } = await pool.query(
                `SELECT cm.role, u.user_role 
                   FROM chat_members cm 
                   JOIN users u ON u.id = cm.user_id 
                  WHERE cm.chat_id = ?1 AND cm.user_id = ?2`,
                [chatId, session.id]
            );
            if (!rows.length) return json(res, 403, { error: "Вы не состоите в этом чате" });

            const isOwner = rows[0].role === 'owner';
            const isAdmin = rows[0].role === 'admin';
            const isSuperAdmin = rows[0].user_role === 'all_owner';

            if (!isOwner && !isAdmin && !isSuperAdmin) {
                return json(res, 403, { error: "Только владелец или администратор чата может менять название" });
            }

            await pool.query("UPDATE chats SET title = ?1 WHERE id = ?2", [newTitle, chatId]);
            return json(res, 200, { ok: true, title: newTitle });
        } catch (err) {
            throw err;
        }
    }

    if (req.url.startsWith("/api/members")) {
        if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });


        const urlObj = new URL(req.url, "http://localhost");
        const chatId = urlObj.searchParams.get("chatId");
        if (!chatId) return json(res, 400, { error: "Не указан chatId" });

        try {
            const { rows } = await pool.query(
                `SELECT u.id, u.username, u.avatar_url, u.user_role AS role, cm.role AS chat_role
                   FROM chat_members cm
                   JOIN users u ON u.id = cm.user_id
                  WHERE cm.chat_id = ?1
                  ORDER BY cm.role DESC, u.username`,
                [chatId]
            );
            return json(res, 200, { members: rows });
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/add-member" && req.method === "POST") {



        const chatId = body.chatId;
        const userId = body.userId;

        if (!chatId || !userId) return json(res, 400, { error: "Укажите чат и пользователя" });

        try {
            const { rows: ownerRows } = await pool.query(
                "SELECT cm.role, u.user_role FROM chat_members cm JOIN users u ON u.id = cm.user_id WHERE cm.chat_id = ?1 AND cm.user_id = ?2",
                [chatId, session.id]
            );
            if (!ownerRows.length || (!['owner', 'admin'].includes(ownerRows[0].role) && ownerRows[0].user_role !== 'all_owner')) {
                return json(res, 403, { error: "Только владелец или админ чата может добавлять участников" });
            }

            await pool.query(
                "INSERT INTO chat_members (chat_id, user_id, role) VALUES (?1, ?2, 'member') ON CONFLICT DO NOTHING",
                [chatId, userId]
            );

            return json(res, 200, { ok: true });
        } catch (err) {
            if (err.code === "23503") return json(res, 400, { error: "Пользователь с таким ID не найден" });
            throw err;
        }
    }

    if (req.url === "/api/remove-member" && req.method === "POST") {



        const chatId = body.chatId;
        const userId = body.userId;

        if (!chatId || !userId) return json(res, 400, { error: "Укажите чат и пользователя" });

        try {
            const { rows: reqRows } = await pool.query(
                "SELECT cm.role, u.user_role FROM chat_members cm JOIN users u ON u.id = cm.user_id WHERE cm.chat_id = ?1 AND cm.user_id = ?2",
                [chatId, session.id]
            );
            if (!reqRows.length || (!['owner', 'admin'].includes(reqRows[0].role) && reqRows[0].user_role !== 'all_owner')) {
                return json(res, 403, { error: "Недостаточно прав для удаления" });
            }

            const { rows: targetRows } = await pool.query(
                "SELECT user_role FROM users WHERE id = ?1", [userId]
            );
            if (targetRows.length && targetRows[0].user_role === 'all_owner') {
                return json(res, 403, { error: "Нельзя удалить главного администратора" });
            }
            
            const { rows: ownerCheck } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2", [chatId, userId]
            );
            if (ownerCheck.length && ownerCheck[0].role === 'owner') {
                return json(res, 403, { error: "Нельзя удалить владельца чата" });
            }

            await pool.query(
                "DELETE FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, userId]
            );

            return json(res, 200, { ok: true });
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/make-admin" && req.method === "POST") {



        const chatId = body.chatId;
        const userId = body.userId;

        if (!chatId || !userId) return json(res, 400, { error: "Укажите чат и пользователя" });

        try {
            const { rows: ownerRows } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, session.id]
            );
            if (!ownerRows.length || ownerRows[0].role !== 'owner') {
                return json(res, 403, { error: "Только владелец чата может назначать администраторов" });
            }

            const { rows: targetRows } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, userId]
            );
            if (!targetRows.length) return json(res, 400, { error: "Этот пользователь не состоит в чате" });
            if (targetRows[0].role === 'owner' || targetRows[0].role === 'admin') {
                return json(res, 400, { error: "Пользователь уже имеет эту роль или выше" });
            }

            await pool.query(
                "UPDATE chat_members SET role = 'admin' WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, userId]
            );

            return json(res, 200, { ok: true });
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/remove-admin" && req.method === "POST") {



        const chatId = body.chatId;
        const userId = body.userId;

        if (!chatId || !userId) return json(res, 400, { error: "Укажите чат и пользователя" });

        try {
            const { rows: ownerRows } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, session.id]
            );
            if (!ownerRows.length || ownerRows[0].role !== 'owner') {
                return json(res, 403, { error: "Только владелец чата может снимать права администратора" });
            }

            const { rows: targetRows } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, userId]
            );
            if (!targetRows.length) return json(res, 400, { error: "Этот пользователь не состоит в чате" });
            if (targetRows[0].role !== 'admin') {
                return json(res, 400, { error: "Пользователь не является администратором" });
            }

            await pool.query(
                "UPDATE chat_members SET role = 'member' WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, userId]
            );

            return json(res, 200, { ok: true });
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/leave-chat" && req.method === "POST") {



        const chatId = body.chatId;
        if (!chatId) return json(res, 400, { error: "Не указан chatId" });

        try {
            const { rows } = await pool.query(
                "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                [chatId, session.id]
            );
            if (!rows.length) return json(res, 404, { error: "Вы не состоите в этом чате" });

            if (rows[0].role === 'owner') {
                await pool.query("DELETE FROM chats WHERE id = ?1", [chatId]);
                return json(res, 200, { ok: true, deleted: true });
            } else {
                await pool.query(
                    "DELETE FROM chat_members WHERE chat_id = ?1 AND user_id = ?2",
                    [chatId, session.id]
                );
                return json(res, 200, { ok: true, deleted: false });
            }
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/friends" && req.method === "GET") {


        try {
            const { rows } = await pool.query(
                `SELECT f.*, 
                        CASE WHEN f.user_id = ?1 THEN f.friend_id ELSE f.user_id END AS other_id,
                        u.username AS other_username, u.avatar_url AS other_avatar
                   FROM friendships f
                   JOIN users u ON u.id = CASE WHEN f.user_id = ?1 THEN f.friend_id ELSE f.user_id END
                  WHERE f.user_id = ?1 OR f.friend_id = ?1`,
                [session.id]
            );

            const friends = [];
            const requests = [];
            const blocked = [];

            rows.forEach(r => {
                const item = {
                    id: r.other_id,
                    username: r.other_username,
                    avatar_url: r.other_avatar,
                    status: r.status,
                    chat_id: r.chat_id,
                    is_incoming: String(r.friend_id) === String(session.id) && r.status === 'pending'
                };

                if (r.status === 'accepted') friends.push(item);
                else if (r.status === 'pending') requests.push(item);
                else if (r.status === 'blocked' && r.user_id===session.id) blocked.push(item);
            });

            return json(res, 200, { friends, requests, blocked });
        } catch (err) {
            throw err;
        }
    }

    if (req.url === "/api/friends/request" && req.method === "POST") {



        const friendId = body.friendId;
        if (!friendId || String(friendId) === String(session.id)) {
            return json(res, 400, { error: "Некорректный ID пользователя" });
        }

        try {
            const { rows: existing } = await pool.query(
                "SELECT * FROM friendships WHERE (user_id = ?1 AND friend_id = ?2) OR (user_id = ?2 AND friend_id = ?1)",
                [session.id, friendId]
            );

            if (existing.length) {
                return json(res, 400, { error: "Заявка уже отправлена или вы уже друзья" });
            }

            await pool.query(
                "INSERT INTO friendships (user_id, friend_id, status) VALUES (?1, ?2, 'pending')",
                [session.id, friendId]
            );

            return json(res, 200, { ok: true });
        } catch (err) {
            if (err.code === "23503") return json(res, 400, { error: "Пользователь не найден" });
            throw err;
        }
    }

    if (req.url === "/api/friends/unblock" && req.method === "POST") {



        const friendId = body.friendId;
        if (!friendId) return json(res, 400, { error: "Укажите ID" });

        try {
            await pool.query(
                "DELETE FROM friendships WHERE user_id = ?1 AND friend_id = ?2 AND status = 'blocked'",
                [session.id, friendId]
            );
            return json(res, 200, { ok: true });
        } catch (err) {
            throw err;
        }
    }
 return fail('Не найдено',404);
}
