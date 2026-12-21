// Daily Cat Puzzle (PawRush rules), scoped to <section id="cat">.
(function(){
    'use strict';
    const C=window.Daily,E=window.PatiEngine,A=window.PatiArt;
    const root=document.getElementById('cat'),$=s=>root.querySelector(s);
    const T={
        en:{name:'Cat Puzzle',title:'Daily Cat Puzzle',solved:'Solved!',
            base:'One cat in every <b>row</b>, every <b>column</b> and every <b>color</b>. Cats can\'t touch, not even diagonally.',
            huts:'Each {i} house needs exactly one cat right beside it: above, below, left or right.',
            rock:'Cats can\'t stand on {i} ice.',reeds:'Exactly <b>{n}</b> cats sit on {i} leaves.',
            how:'Tap once for a cat, twice for ✕, a third time to clear.',
            clear:'Clear',count:'{a} of {n} cats',wrong:'Something is off. Look again.',confirm:'Clear the whole board?',
            kind:['Classic','Houses','Leaves','Ice','Houses, leaves and ice'],
            cta:['250 more cat levels are waiting','In the Sudoku Rush app, together with classic sudoku, Killer, Jigsaw, Thermo, Arrow, X-Sudoku and live duels.'],
            other:'Now try today\'s Sudoku',game:'cat puzzle'},
        tr:{name:'Kedi Bulmacası',title:'Günün Kedi Bulmacası',solved:'Çözdün!',
            base:'Her <b>satıra</b>, her <b>sütuna</b> ve her <b>renge</b> bir kedi. Kediler birbirine değemez, çapraz da olsa.',
            huts:'Her {i} evin hemen yanında, yani üstünde, altında, sağında ya da solunda tam bir kedi olmalı.',
            rock:'Kediler {i} buza basamaz.',reeds:'Tam <b>{n}</b> kedi {i} yaprakta oturmalı.',
            how:'Bir dokun: kedi. İki dokun: ✕. Üçüncüde silinir.',
            clear:'Temizle',count:'{a}/{n} kedi',wrong:'Bir yerde hata var, tekrar bak.',confirm:'Bütün tahta temizlensin mi?',
            kind:['Klasik','Evler','Yapraklar','Buz','Ev, yaprak ve buz'],
            cta:['250 kedi bölümü daha seni bekliyor','Sudoku Rush uygulamasında; klasik sudoku, Katil, Yapboz, Termo, Ok, X-Sudoku ve canlı düellolarla birlikte.'],
            other:'Şimdi günün sudokusunu dene',game:'kedi bulmacasını'}
    }[C.lang];
    const {ICON,fill,fmt,store}=C;
    const t=C.today, b=window.PatiDaily.puzzle(t.y,t.m,t.d), n=b.n, num=b.number;
    const answer=E.solve(b,1)[0];
    const KEY='pawDaily:'+num;
    const saved=store.get(KEY)||{};
    let cells=Array.isArray(saved.cells)&&saved.cells.length===n*n?saved.cells:Array(n*n).fill(0);
    b.fixed.forEach(i=>cells[i]=1);
    let history=[],hints=saved.hints|0,elapsed=saved.elapsed|0,done=!!saved.done,tick=null;
    const total=()=>elapsed+hints*30;
    const rival=C.challenge('p',num);

    $('.tag').textContent='#'+num+' · '+n+'×'+n+' · '+T.kind[b.kind];
    const rules=[T.base];
    if(b.huts.length)rules.push(fill(T.huts,{i:'<i class="ic">'+ICON.house+'</i>'}));
    if(b.rock.length)rules.push(fill(T.rock,{i:'<i class="ic">'+ICON.ice+'</i>'}));
    if(b.need)rules.push(fill(T.reeds,{n:b.need,i:'<i class="ic">'+ICON.leaf+'</i>'}));
    $('.rules-text').innerHTML=rules.map(r=>'<p>'+r+'</p>').join('')+'<p class="how">'+T.how+'</p>';
    if(rival!=null){const f=$('.friend');f.hidden=false;f.innerHTML=fill(C.T.friend,{g:T.game,t:fmt(rival)});}
    $('[data-do=undo]').innerHTML=ICON.undo+'<span>'+C.T.undo+'</span>';
    $('[data-do=clear]').innerHTML=ICON.clear+'<span>'+T.clear+'</span>';
    $('[data-do=hint]').innerHTML=ICON.hint+'<span>'+C.T.hint+'</span><small>'+C.T.penalty+'</small>';
    $('.again').textContent=C.T.again;

    const blocked=i=>b.huts.includes(i)||b.rock.includes(i)||b.fixed.includes(i);
    const board=$('.board');
    board.style.setProperty('--size',n);
    board.innerHTML=Array.from(b.zones,(z,i)=>{
        const w=[i-n,i+1,i+n,i-1].map((j,k)=>
            (k===0&&i<n)||(k===1&&i%n===n-1)||(k===2&&i>=n*n-n)||(k===3&&i%n===0)?'0':
            z!==b.zones[j]?'2.5px':'.5px').join(' ');
        return `<button type="button" class="cell" data-i="${i}" style="--z:${z};border-width:${w}" ${blocked(i)?'disabled':''} aria-label="${1+Math.floor(i/n)}, ${i%n+1}"></button>`;
    }).join('');
    const painted=[];
    function paint(){
        const chosen=[];
        cells.forEach((v,i)=>{
            if(v===1)chosen.push(i);
            const key=v+(done?'d':'');
            if(painted[i]===key)return;
            painted[i]=key;
            let art=b.huts.includes(i)?ICON.house:b.rock.includes(i)?ICON.ice:v===1?A.draw(0):v===2?'<span class="x">✕</span>':'';
            if(b.reeds.includes(i))art+='<small>'+ICON.leaf+'</small>';
            if(b.fixed.includes(i))art+='<small>'+ICON.lock+'</small>';
            const c=board.children[i];
            c.innerHTML=`<sup>${String.fromCharCode(65+Number(b.zones[i]))}</sup>${art}`;
            c.classList.toggle('live',v===1&&done);
            if(v===1&&done)c.dataset.mood='dance';
        });
        const st=$('.status'),bad=chosen.length>=n&&!done;
        st.textContent=bad?T.wrong:fill(T.count,{a:chosen.length,n});
        st.classList.toggle('bad',bad);
        $('[data-do=undo]').disabled=!history.length||done;
        $('[data-do=clear]').disabled=done;
        $('[data-do=hint]').disabled=done;
        $('.timer').textContent=fmt(total());
        if(!done&&E.valid(b,chosen))win();
    }
    const save=()=>store.set(KEY,{cells,hints,elapsed,done,time:done?total():undefined});
    function start(){
        if(tick||done)return;
        tick=setInterval(()=>{
            if(document.hidden||root.hidden)return;
            elapsed++;$('.timer').textContent=fmt(total());if(elapsed%5===0)save();
        },1000);
    }
    board.addEventListener('click',e=>{
        const c=e.target.closest('.cell');
        if(!c||c.disabled||done)return;
        start();
        history.push(cells.slice());if(history.length>200)history.shift();
        const i=+c.dataset.i;cells[i]=(cells[i]+1)%3;
        save();paint();
    });
    root.querySelector('.tools').addEventListener('click',e=>{
        const a=e.target.closest('[data-do]')?.dataset.do;
        if(!a||done)return;
        if(a==='undo'){if(history.length)cells=history.pop();}
        else if(a==='clear'){
            if(!cells.some((v,i)=>v&&!b.fixed.includes(i))||!confirm(T.confirm))return;
            history.push(cells.slice());cells=cells.map((_,i)=>b.fixed.includes(i)?1:0);
        }else if(a==='hint'){
            start();history.push(cells.slice());
            const bad=cells.findIndex((v,i)=>v===1&&!answer.includes(i));
            if(bad!==-1)cells[bad]=2;
            else{const k=answer.find(i=>cells[i]!==1);if(k==null)return;cells[k]=1;}
            hints++;
            const tm=$('.timer');tm.classList.remove('bump');void tm.offsetWidth;tm.classList.add('bump');
        }
        save();paint();
    });
    function win(){
        const first=!done&&!saved.done;
        done=true;clearInterval(tick);tick=null;saved.done=true;
        save();
        if(first)C.streak('pawDailyStreak',num);
        paint();
        $('.again').hidden=false;
        setTimeout(open,first?1300:0);
    }
    function open(){
        C.result({game:'p',tab:'cat',num,title:T.title,emoji:'🐱',solved:T.solved,art:A.draw(0,2,-1,true),
            time:total(),hints,streak:(store.get('pawDailyStreak')||{count:1}).count,rival,
            cta:T.cta,other:[T.other,'sudoku']});
    }
    $('.again').onclick=open;
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
    paint();
    if(done)$('.again').hidden=false;
    window.CatDaily={open,done:()=>done};
})();
