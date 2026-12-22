// Guided practice board on the "Sudoku nasıl oynanır?" page.
(function(){
    'use strict';
    const S=window.LearnSteps,L=window.LEARN,root=document.getElementById('play');
    if(!root||!S||!L)return;
    const $=q=>root.querySelector(q),given=[...L.p].map(Number),sol=[...L.s].map(Number),g=given.slice();
    let sel=-1,step=null,stage=0,done=false;
    const NAME={row:'satır',col:'sütun',box:'kutu'};
    const IN={row:'satırda',col:'sütunda',box:'kutuda'};
    const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    $('[data-do=hint]').innerHTML=icon('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z')+'<span>Koça sor</span>';
    $('[data-do=erase]').innerHTML=icon('M20 20H9L3.6 14.6a2 2 0 0 1 0-2.8L12.8 2.6a2 2 0 0 1 2.8 0l4.8 4.8a2 2 0 0 1 0 2.8L11 20M7.5 9.8l6.7 6.7')+'<span>Sil</span>';
    const board=$('.sboard');
    board.innerHTML=g.map((_,i)=>`<button type="button" class="sc" data-i="${i}" aria-label="${(i/9|0)+1}. satır, ${i%9+1}. sütun"></button>`).join('');
    $('.pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('');
    const say=(t,c)=>{const e=$('.coach');e.innerHTML='<b>Koç</b><p>'+t+'</p>';e.className='coach '+(c||'');};
    function paint(){
        const zone=new Set();
        if(step){if(step.u)step.u.c.forEach(i=>zone.add(i));else if(stage<2)zone.add(step.i);else S.of(step.i).forEach(u=>u.c.forEach(i=>zone.add(i)));}
        for(let i=0;i<81;i++){
            const c=board.children[i],v=g[i],wrong=v&&!given[i]&&v!==sol[i];
            c.className='sc'+(i%9%3===2&&i%9<8?' br':'')+((i/9|0)%3===2&&i<72?' bb':'')+(given[i]?' given':'')+(wrong?' bad':'')+
                (zone.has(i)?' zone':'')+(step&&stage>1&&i===step.i?' spot':'')+(i===sel?' sel':sel>=0&&g[sel]&&v===g[sel]?' same':'')+(done?' won':'');
            c.style.setProperty('--d',((i/9|0)+i%9)*28+'ms');
            c.textContent=v||'';
        }
        $('.status').textContent=done?'Tamamlandı':g.filter(v=>!v).length+' kare kaldı';
        for(const b of $('.pad').children){b.classList.toggle('full',g.filter((v,i)=>v===+b.dataset.n&&v===sol[i]).length>=9);b.disabled=done;}
        root.querySelectorAll('.tool').forEach(b=>b.disabled=done);
    }
    function hint(){
        const bad=g.findIndex((v,i)=>v&&!given[i]&&v!==sol[i]);
        if(bad>=0){step=null;stage=0;sel=bad;say('Kırmızı rakam burada olamaz. Önce onu sil, sonra devam edelim.','warn');return paint();}
        if(!step||g[step.i]){step=S.next(g);stage=1;}else stage=Math.min(2,stage+1);
        if(!step)return;
        sel=stage>1?step.i:-1;
        const k=step.kind,u=step.u&&step.u.t;
        if(stage===1)say(k==='last'?`Mavi ${NAME[u]} neredeyse dolu. Hangi rakam eksik?`:
            k==='place'?`Mavi ${IN[u]} <b>${step.n}</b> rakamını ara. Hangi boş kareye girebilir?`:
            'Mavi kareye bak. Satırında, sütununda ve kutusunda olmayan tek rakam hangisi?');
        else say(k==='last'?`<b>Son Boşluk:</b> Bu ${IN[u]} tek boş kare kaldı, işaretli kare. 1'den 9'a say, eksik rakam oraya gelir.`:
            k==='place'?`<b>Gizli Tek:</b> Bu ${IN[u]} diğer boş kareler <b>${step.n}</b> rakamını zaten satırında, sütununda ya da kutusunda görüyor. Geriye yalnızca işaretli kare kalıyor.`:
            '<b>Açık Tek:</b> Mavi alandaki rakamları ele. İşaretli kareye tek rakam kalıyor.');
        paint();
    }
    function put(n){
        if(done)return;
        if(sel<0)return say('Önce tahtadan boş bir kare seç.');
        if(given[sel])return say('Bu rakam bulmacanın parçası, değişmez. Boş bir kare seç.');
        g[sel]=g[sel]===n?0:n;
        if(g[sel]&&g[sel]!==sol[sel]){
            const u=S.of(sel).find(u=>u.c.some(i=>i!==sel&&g[i]===n));
            say(u?`Bu ${IN[u.t]} zaten bir <b>${n}</b> var. Aynı rakam iki kez olamaz.`:'Kurala uyuyor gibi ama burası değil. Emin olmadan yazma, koça sorabilirsin.','warn');
        }else if(g[sel]){step=null;stage=0;say('Doğru! Bu rakam başka kareleri de açtı.','ok');}
        if(g.every((v,i)=>v===sol[i])){
            done=true;sel=-1;step=null;say('Harika, bütün tahta doldu ve hiçbir rakam tekrar etmiyor!','ok');
            const w=document.getElementById('win');w.hidden=false;setTimeout(()=>w.scrollIntoView({behavior:'smooth',block:'center'}),1200);
        }
        paint();
    }
    const erase=()=>{if(!done&&sel>=0&&!given[sel]){g[sel]=0;paint();}};
    board.addEventListener('click',e=>{const c=e.target.closest('.sc');if(c&&!done){sel=+c.dataset.i;paint();}});
    $('.pad').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)put(+b.dataset.n);});
    $('.tools').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)b.dataset.do==='hint'?hint():erase();});
    root.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey)return;
        if(/^[1-9]$/.test(e.key))put(+e.key);
        else if(e.key==='Backspace'||e.key==='Delete')erase();
        else if(e.key.startsWith('Arrow')&&sel>=0){
            const r=sel/9|0,c=sel%9;
            sel=e.key==='ArrowUp'?(r+8)%9*9+c:e.key==='ArrowDown'?(r+1)%9*9+c:e.key==='ArrowLeft'?r*9+(c+8)%9:r*9+(c+1)%9;
            board.children[sel].focus();paint();
        }else return;
        e.preventDefault();
    });
    say('Hazırsan başlayalım. İlk hamleyi birlikte bulmak için <b>Koça sor</b> düğmesine dokun.');
    paint();
})();
