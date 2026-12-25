/* BrickSpeed offline. Only used on phones where somebody pressed PLAY OFFLINE.
   With internet everything stays fresh, like always. Without internet the saved copy opens. */
var PATH=new URL(self.registration.scope).pathname,C='bsoff'+PATH.replace(/\W+/g,'-'),down=0;
var LIB=/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|d8j0ntlcm91z4\.cloudfront\.net|d2ol7oe51mr4n9\.cloudfront\.net)$/;
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
/* work that may go on after the answer */
function bg(e,p){p=p.catch(function(){});try{e.waitUntil(p)}catch(x){}}
/* the web does not answer: do not wait forever */
function soon(f,ms){return new Promise(function(ok,no){var a=new AbortController(),t=setTimeout(function(){down=Date.now();no(new Error('slow'));a.abort()},ms);f(a.signal).then(function(r){clearTimeout(t);ok(r)},function(x){clearTimeout(t);no(x)})})}
/* save a page only when it arrived completely */
function keep(c,r){return r.text().then(function(t){var m=/name="bs-build" content="(\d+)"/.exec(t.slice(0,4000));if(!m||!/<\/html>\s*$/.test(t.slice(-60)))return;
 return c.put(PATH,new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}})).then(function(){return c.put(PATH+'__build',new Response(m[1]))})})}
/* the game itself: a few bytes tell if there is a newer version. No answer = the saved copy */
function page(e){return caches.open(C).then(function(c){return Promise.all([c.match(PATH),c.match(PATH+'__build').then(function(r){return r?r.text():'0'})]).then(function(q){var old=q[0],b=+q[1]||0;
 if(!old)return fetch(e.request);
 return soon(function(g){return fetch(PATH+'v.txt?'+Date.now(),{cache:'no-store',signal:g}).then(function(r){if(!r.ok)throw new Error('v');return r.text()})},3000).then(function(v){v=+v.trim()||0;if(v<=b)return old;
  var n=new URL(e.request.url);n.searchParams.set('v',v);return soon(function(g){return fetch(n.href,{cache:'no-store',signal:g})},9000).then(function(r){if(!r.ok)return old;bg(e,keep(c,r.clone()));return r})}).catch(function(){return old})})})}
/* pictures: fresh from the web, or the saved one. Libraries, fonts and models never change: the saved one first */
function file(e,u,mine){var k=mine?u.origin+u.pathname:u.href;return caches.open(C).then(function(c){return c.match(k).then(function(old){
 var get=function(g){return (mine?fetch(e.request,g?{signal:g}:{}):fetch(u.href,{mode:'cors',credentials:'omit'})).then(function(r){if(r.status===200&&r.type!=='opaque'&&(!old||old.headers.get('etag')!==r.headers.get('etag')))bg(e,c.put(k,r.clone()));return r})};
 if(!old)return get().catch(function(x){if(mine)throw x;return fetch(e.request)});
 if(!mine||Date.now()-down<2e4)return old;
 return soon(get,3500).then(function(r){return r.status===200?r:old},function(){return old})})})}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;var u=new URL(r.url),mine=u.origin===self.location.origin;
 if(mine?/[?&]off=/.test(u.search):r.cache==='force-cache'||r.cache==='reload')return; /* the game is saving a file itself */
 if(r.mode==='navigate'){if(mine&&(u.pathname===PATH||u.pathname===PATH+'index.html'))e.respondWith(page(e));return}
 if(mine){if(!/\/(v\.txt|relay\.json|off\.json|sw\.js)$/.test(u.pathname)&&r.cache!=='only-if-cached')e.respondWith(file(e,u,true))}
 else if(LIB.test(u.hostname))e.respondWith(file(e,u,false))});
