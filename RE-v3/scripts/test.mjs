import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
const db=new DatabaseSync(':memory:');
const DB={prepare(sql){
 const st={get:(...x)=>db.prepare(sql).get(...x),run:(...x)=>db.prepare(sql).run(...x),all:(...x)=>db.prepare(sql).all(...x)};let params=[];
 return {bind(...args){params=args;return this},first(){return st.get(...params)},run(){return st.run(...params)},all(){return {results:st.all(...params)}}}
},batch(list){db.exec('BEGIN');const data=list.map(x=>x.all());db.exec('COMMIT');return data}};
export const fetchRE=(path,opts={})=>worker.fetch(new Request('https://example.org'+path,opts),{DB});
async function api(path,user,body,status=200){
 const res=await fetchRE('/api/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+user?.token},body:JSON.stringify(body)});
 const data=await res.json();assert.equal(res.status,status,path+' '+data.error);return data;
}
const [a,b,c]=await Promise.all(['One','Two','Three'].map(username=>api('register',null,{username,password:'testing1'})));
await api('login',null,{username:'One',password:'testing1'});
await api('friends/request',a,{friendId:String(b.user.id)});
assert.equal((await api('friends',b)).requests[0].is_incoming,true);
const {chat_id:chatId}=await api('friends/accept',b,{friendId:String(a.user.id)});
assert.equal((await api('chats',a)).chats[0].title,'Two');
const path='messages?chatId='+chatId;
await api('event',a,{chatId,type:'chat',text:'Привет'});
const m=(await api(path,b)).messages[0];assert.equal(m.text,'Привет');
await api('event',b,{chatId,type:'chat',text:'Ответ'});
assert.equal((await api(path,a)).messages[1].text,'Ответ');
await api(path,c,undefined,403);
await api('event',c,{chatId,type:'chat',text:'x'},403);
await api('event',a,{chatId,type:'delete_message',messageId:m.id});
assert.equal((await api(path,b)).messages.length,1);
await api('messages/restore',a,{chatId,messageId:m.id});
assert.equal((await api(path,b)).messages.length,2);
const group=await api('chats',a,{title:'Test'});
await api('add-member',a,{chatId:group.id,userId:b.user.id});
assert.equal((await api('members?chatId='+group.id,b)).members.length,2);
await api('friends/block',a,{friendId:b.user.id});
await api(path,b,undefined,403);
console.log('PASS login, friends, private chat, reply, isolation, delete/restore, group, block');
