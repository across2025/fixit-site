(function(){
  if (window.hxAuth) return;
  var API = (window.HX_API || 'https://api.across2025.de5.net').replace(/\/$/,'');
  var K = 'hx_token', KU = 'hx_user';
  function tok(){ try{return localStorage.getItem(K);}catch(e){return null;} }
  function call(path, opt){
    opt = opt || {}; var h = {'Content-Type':'application/json'}; var t = tok(); if (t) h.Authorization = 'Bearer ' + t;
    return fetch(API + path, {method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined})
      .then(function(r){ return r.json().then(function(d){ if(!r.ok){ if(r.status===401&&path!=='/login'){localStorage.removeItem(K);localStorage.removeItem(KU);} throw new Error(d.error||('HTTP '+r.status)); } return d; }); });
  }
  (function(){ var h=location.hash||''; if(h.indexOf('hx_token=')<0&&h.indexOf('hx_error=')<0) return; var q=new URLSearchParams(h.slice(1));
    if(q.get('hx_token')){ try{ localStorage.setItem(K,q.get('hx_token')); localStorage.setItem(KU,q.get('hx_user')||'{}'); }catch(e){} }
    if(q.get('hx_error')) window.HX_AUTH_ERROR=q.get('hx_error');
    history.replaceState(null,'',location.pathname+location.search); })();
  function keep(d){ localStorage.setItem(K, d.token); localStorage.setItem(KU, JSON.stringify(d.user)); return d.user; }
  window.hxAuth = {
    user: function(){ try{ return tok() ? JSON.parse(localStorage.getItem(KU)) : null; }catch(e){ return null; } },
    register: function(email, password, name){ return call('/register', {method:'POST', body:{email:email,password:password,name:name}}).then(keep); },
    login: function(email, password){ return call('/login', {method:'POST', body:{email:email,password:password}}).then(keep); },
    logout: function(){ return call('/logout', {method:'POST'}).catch(function(){}).then(function(){ localStorage.removeItem(K); localStorage.removeItem(KU); }); },
    linkedin: function(){ location.href = API + '/auth/linkedin?return=' + encodeURIComponent(location.href.split('#')[0]); },
    me: function(){ return call('/me'); },
    attempts: function(){ return call('/attempts'); },
    leaderboard: function(){ return call('/leaderboard'); },
    saveAttempt: function(a){ return call('/attempts', {method:'POST', body:a}); }
  };
})();
