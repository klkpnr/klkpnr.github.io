// Shared parts of the daily page: language, icons, storage, timer text,
// sharing, the result card and the two tabs.
(function(){
    'use strict';
    const lang=document.documentElement.lang==='tr'?'tr':'en';
    const play=src=>'https://play.google.com/store/apps/details?id=com.yskinteractive.sudokurush&referrer='+
        encodeURIComponent('utm_source=daily_'+src+'&utm_medium=web&utm_campaign='+lang);
    const T={
        en:{time:'Time',hints:'Hints',streak:'Streak',share:'Share result',challenge:'Challenge a friend',copied:'Copied',
            next:'Next puzzle in',cta_b:'Free on Google Play',
            old:'This challenge was from another day, so the puzzle has changed. Solve today\'s and send your own time back!',
            friend:'A friend solved today\'s {g} in <b>{t}</b>. Can you beat it?',
            beat:'You beat your friend by {d}!',lost:'Your friend was {d} faster.',tie:'Exactly your friend\'s time!',
            noHints:'no hints',hintN:'{n} hints',hint1:'1 hint',again:'See result',penalty:'+30 s',close:'Close',
            undo:'Undo',hint:'Hint'},
        tr:{time:'Süre',hints:'İpucu',streak:'Seri',share:'Sonucu paylaş',challenge:'Arkadaşına meydan oku',copied:'Kopyalandı',
            next:'Yeni bulmacaya',cta_b:'Google Play\'de ücretsiz',
            old:'Bu meydan okuma başka bir güne aitti, bulmaca değişti. Bugünküyü çöz, bu kez sen meydan oku!',
            friend:'Bir arkadaşın bugünkü {g} <b>{t}</b> sürede çözdü. Geçebilir misin?',
            beat:'Arkadaşını {d} farkla geçtin!',lost:'Arkadaşın {d} daha hızlıydı.',tie:'Arkadaşınla tam aynı süre!',
            noHints:'ipucusuz',hintN:'{n} ipucu',hint1:'1 ipucu',again:'Sonucu gör',penalty:'+30 sn',close:'Kapat',
            undo:'Geri al',hint:'İpucu'}
    }[lang];
    const fill=(s,v={})=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'');
    const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const stroke=d=>svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`);
    const ICON={
        house:svg('<path d="M3 11.2 12 3.5l9 7.7V21H15v-6H9v6H3z" fill="#e0682a"/><path d="M9 21v-6h6v6" fill="#ffd9a8"/><path d="M1.6 11.6 12 2.6l10.4 9" fill="none" stroke="#8f2f1b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
        ice:svg('<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.6 12 6l3-2.4M9 20.4 12 18l3 2.4M3.2 10.6 6.8 12l-3.6 1.4M20.8 10.6 17.2 12l3.6 1.4" fill="none" stroke="#2a86c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
        leaf:svg('<path d="M4 20C4 9 10 4 21 3c0 10-5 17-15 17" fill="#2fb36b"/><path d="M4 20 15 9" stroke="#13603a" stroke-width="1.8" stroke-linecap="round"/>'),
        lock:svg('<rect x="5" y="10" width="14" height="11" rx="2.5" fill="#1a2740"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#1a2740" stroke-width="2.4"/>'),
        undo:stroke('M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11'),
        clear:stroke('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'),
        erase:stroke('M20 20H9L3.6 14.6a2 2 0 0 1 0-2.8L12.8 2.6a2 2 0 0 1 2.8 0l4.8 4.8a2 2 0 0 1 0 2.8L11 20M7.5 9.8l6.7 6.7'),
        pencil:stroke('M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4'),
        hint:stroke('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z'),
        share:stroke('M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'),
        sword:stroke('M14.5 3.5H20.5V9.5L9 21l-6-6zM6 12l6 6M3 21l3-3'),
        arrow:stroke('M5 12h14M13 6l6 6-6 6'),
        grid:svg('<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18" stroke="currentColor" stroke-width="1.4"/>'),
        paw:svg('<ellipse cx="12" cy="16" rx="5" ry="4.2" fill="currentColor"/><ellipse cx="5.6" cy="10.4" rx="2.1" ry="2.7" fill="currentColor"/><ellipse cx="9.4" cy="6.4" rx="2.1" ry="2.8" fill="currentColor"/><ellipse cx="14.6" cy="6.4" rx="2.1" ry="2.8" fill="currentColor"/><ellipse cx="18.4" cy="10.4" rx="2.1" ry="2.7" fill="currentColor"/>'),
        play:svg('<path d="M4.6 2.4 14 12l-9.4 9.6a1.6 1.6 0 0 1-.9-1.4V3.8c0-.6.4-1.2.9-1.4z" fill="#00d7fe"/><path d="m14 12 3-3 3.9 2.2c.9.5.9 1.4 0 1.9L17 15.2z" fill="#ffce00"/><path d="M4.6 2.4c.4-.2 1-.2 1.4.1L17 9l-3 3z" fill="#00f076"/><path d="m14 12 3 3.2-11 6.3c-.4.3-1 .3-1.4.1z" fill="#ff3a44"/>')
    };
    const now=new Date();
    const today={y:now.getFullYear(),m:now.getMonth()+1,d:now.getDate(),date:now};
    const store={
        get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
        set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
    };
    const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
    const params=new URLSearchParams(location.search);
    // Friend challenge links: ?c=s12.95 (sudoku #12 in 95 s) or ?c=p12.95 (cat puzzle)
    function challenge(game,num){
        const m=/^([sp])(\d+)\.(\d+)$/.exec(params.get('c')||'');
        return m&&m[1]===game&&+m[2]===num?+m[3]:null;
    }
    // Banner over the board: today's challenge, or a note when the link is from another day.
    function banner(el,game,num,name,rival){
        const m=/^([sp])\d+\.\d+$/.exec(params.get('c')||'');
        if(rival==null&&!(m&&m[1]===game))return;
        el.hidden=false;el.innerHTML=rival!=null?fill(T.friend,{g:name,t:fmt(rival)}):T.old;
    }
    function streak(key,num){
        const s=store.get(key)||{last:0,count:0};
        if(s.last===num)return s.count;
        const next={last:num,count:s.last===num-1?s.count+1:1};
        store.set(key,next);return next.count;
    }
    const page=()=>location.origin+location.pathname;
    async function send(text,url,btn){
        const all=text+'\n'+url;
        try{
            if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text:all});return;}
        }catch(e){if(e.name==='AbortError')return;}
        try{await navigator.clipboard.writeText(all);}catch(e){
            const ta=document.createElement('textarea');ta.value=all;document.body.appendChild(ta);ta.select();
            try{document.execCommand('copy')}catch(_){}ta.remove();
        }
        const old=btn.innerHTML;btn.innerHTML='✓ '+T.copied;setTimeout(()=>btn.innerHTML=old,1600);
    }
    const hintText=h=>h?(h===1?T.hint1:fill(T.hintN,{n:h})):T.noHints+' ✅';
    const shareText=(title,num,time,h)=>`${title} #${num}\n⏱ ${fmt(time)} · ${hintText(h)}`;

    const modal=document.getElementById('result');
    // o: {game, num, title, emoji, art, time, hints, streak, rival, cta:[title,sub], other:[label,tab]}
    function result(o){
        let vs='';
        if(o.rival!=null){
            const d=o.rival-o.time;
            vs=`<p class="vs ${d>=0?'up':'down'}">${d===0?T.tie:fill(d>0?T.beat:T.lost,{d:fmt(Math.abs(d))})}</p>`;
        }
        
        modal.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-labelledby="rt">
            <button class="close" type="button" aria-label="${T.close}">×</button>
            <div class="buddy ${o.art?'live':'trophy'}" data-mood="dance">${o.art||o.emoji}</div>
            <h2 id="rt">${o.solved}</h2>
            <div class="stats">
                <div><b>${fmt(o.time)}</b><span>${T.time}</span></div>
                <div><b>${o.hints}</b><span>${T.hints}</span></div>
                <div><b>${o.streak}</b><span>${T.streak}</span></div>
            </div>${vs}
            <div class="row">
                <button type="button" class="btn primary" data-act="share">${ICON.share}<span>${T.share}</span></button>
                <button type="button" class="btn" data-act="duel">${ICON.sword}<span>${T.challenge}</span></button>
            </div>
            <button type="button" class="other" data-act="other">${o.other[0]} ${ICON.arrow}</button>
            <a class="cta" href="${play(o.game)}" target="_blank" rel="noopener">
                <img src="/icon.png" alt="" width="54" height="54">
                <span><b>${o.cta[0]}</b><small>${o.cta[1]}</small><em>${ICON.play}${T.cta_b}</em></span>
            </a>
            <p class="next">${T.next} <b class="countdown"></b></p>
        </div>`;
        modal.hidden=false;
        requestAnimationFrame(()=>modal.classList.add('open'));
        const close=()=>{modal.classList.remove('open');setTimeout(()=>modal.hidden=true,220);};
        modal.onclick=e=>{
            const a=e.target.closest('[data-act]')?.dataset.act;
            if(e.target===modal||e.target.closest('.close'))close();
            else if(a==='share')send(o.emoji+' '+shareText(o.title,o.num,o.time,o.hints),page()+'#'+o.tab,e.target.closest('button'));
            else if(a==='duel')send(o.emoji+' '+shareText(o.title,o.num,o.time,o.hints),page()+'?c='+o.game+o.num+'.'+o.time+'#'+o.tab,e.target.closest('button'));
            else if(a==='other'){close();show(o.other[1]);scrollTo({top:0,behavior:'smooth'});}
        };
        const tick=()=>{
            const t=new Date(),mid=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);
            const s=Math.max(0,Math.floor((mid-t)/1000));
            const el=modal.querySelector('.countdown');if(!el)return clearInterval(window.__cd);
            el.textContent=Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
            if(s===0)location.reload();
        };
        clearInterval(window.__cd);tick();window.__cd=setInterval(tick,1000);
    }
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)modal.querySelector('.close')?.click();});

    // Tabs: #sudoku and #cat. A friend's challenge link opens its own game.
    const listeners=[];
    function show(tab){
        if(tab!=='cat')tab='sudoku';
        for(const b of document.querySelectorAll('[data-tab]')){
            const on=b.dataset.tab===tab;
            b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
        }
        for(const s of document.querySelectorAll('.game'))s.hidden=s.id!==tab;
        if(location.hash!=='#'+tab)history.replaceState(null,'','#'+tab+'');
        store.set('dailyTab',tab);
        listeners.forEach(f=>f(tab));
    }
    document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)show(b.dataset.tab);});
    const meta=document.getElementById('meta');
    if(meta)meta.textContent=new Intl.DateTimeFormat(lang==='tr'?'tr-TR':'en-US',{weekday:'long',day:'numeric',month:'long'}).format(now);
    const first=()=>{
        const c=(params.get('c')||'')[0];
        return location.hash==='#cat'||c==='p'?'cat':location.hash==='#sudoku'||c==='s'?'sudoku':store.get('dailyTab')||'sudoku';
    };
    addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='cat'||h==='sudoku')show(h);});
    window.Daily={lang,T,fill,ICON,today,store,fmt,challenge,banner,streak,result,show,first,onTab:f=>listeners.push(f)};
})();
