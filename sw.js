/* Works offline after the first visit. Always tries the network first, so an
   updated library.js shows up the next time the page opens with a connection. */
var CACHE='gi-guidelines-1';
var FILES=['./','index.html','app.css','app.js','tools.js','prompt.js','library.js','font.woff2','icon-192.png','icon-512.png','manifest.webmanifest','js-yaml.js'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(new Request(f,{cache:'reload'})).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE&&x.indexOf('gi-guidelines-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin) return;
  e.respondWith(new Promise(function(done){
    var settled=false;
    function fromCache(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('index.html'):undefined)})}
    var slow=setTimeout(function(){fromCache().then(function(m){if(m&&!settled){settled=true;done(m)}})},4000);
    fetch(r,{cache:'no-cache'}).then(function(x){
      clearTimeout(slow);
      if(x&&x.ok){var y=x.clone();caches.open(CACHE).then(function(c){c.put(r,y)})}
      if(!settled){settled=true;done(x)}
    }).catch(function(){
      clearTimeout(slow);
      fromCache().then(function(m){if(!settled){settled=true;done(m||new Response('Offline',{status:503,statusText:'Offline'}))}});
    });
  }));
});
