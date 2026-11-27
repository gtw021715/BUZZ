const express=require('express'),http=require('http'),{Server}=require('socket.io'),QR=require('qrcode'),crypto=require('crypto');
const app=express(),server=http.createServer(app),io=new Server(server),rooms=new Map();app.use(express.static('public'));
function publish(r){io.to(r.code).emit('state',{players:[...r.players.values()].map(p=>p.name),hits:r.hits,locked:[...r.players].filter(([id,p])=>p.hit).map(([id])=>id),active:r.active,round:r.round});}
io.on('connection',s=>{s.on('create',async()=>{if(s.data.code)return;let code;do{code=String(crypto.randomInt(100000,1000000))}while(rooms.has(code));let r={code,host:s.id,players:new Map(),hits:[],active:false,round:0,start:0};rooms.set(code,r);s.data.code=code;s.join(code);s.emit('created',code);publish(r);});
s.on('qr',async(url,cb)=>{try{cb(await QR.toDataURL(url,{width:320,margin:2}))}catch{cb(null)}});
s.on('join',({code,name},cb)=>{let r=rooms.get(String(code));name=String(name||'').trim().slice(0,30);if(s.data.code||!r||!name||r.players.size>=50)return cb({error:'無法加入：請確認房號、姓名及人數上限'});r.players.set(s.id,{name,hit:false});s.data.code=r.code;s.join(r.code);cb({ok:true});publish(r)});
s.on('start',()=>{let r=rooms.get(s.data.code);if(!r||r.host!==s.id)return;r.hits=[];r.round++;r.active=true;r.start=process.hrtime.bigint();for(let p of r.players.values())p.hit=false;publish(r)});
s.on('unlock',id=>{let r=rooms.get(s.data.code);if(!r||r.host!==s.id)return;if(id===null){for(let p of r.players.values())p.hit=false}else{let p=r.players.get(id);if(p)p.hit=false}publish(r)});
s.on('stop',()=>{let r=rooms.get(s.data.code);if(r&&r.host===s.id){r.active=false;publish(r)}});
s.on('hit',(round)=>{let r=rooms.get(s.data.code),p=r?.players.get(s.id);if(!r?.active||!p||p.hit||round!==r.round)return;p.hit=true;r.hits.push({id:s.id,name:p.name,ms:Number(process.hrtime.bigint()-r.start)/1e6});s.emit('accepted',r.round);publish(r)});
s.on('disconnect',()=>{let r=rooms.get(s.data.code);if(!r)return;if(r.host===s.id){io.to(r.code).emit('closed');rooms.delete(r.code)}else{r.players.delete(s.id);publish(r)}});});server.listen(process.env.PORT||3000);
