// Daily classic sudoku, scoped to <section id="sudoku">.
(function(){
    'use strict';
    const C=window.Daily,S=window.SudokuDaily;
    const root=document.getElementById('sudoku'),$=s=>root.querySelector(s);
    const T={
        en:{title:'Daily Sudoku',solved:'Solved!',level:['Easy','Medium','Hard','Expert'],
            rule:'Fill every <b>row</b>, every <b>column</b> and every <b>3×3 box</b> with the digits 1 to 9.',
            how:'Pick a square, then a number. Turn on notes to pencil in candidates.',
            erase:'Erase',notes:'Notes',left:'{n} squares left',clash:'Two of the same digit clash.',
            cta:['Want more sudoku?','Sudoku Rush has 6 difficulty levels, Killer, Jigsaw, Thermo, Arrow and X-Sudoku, a coach that explains every step and live duels.'],
            other:'Now try today\'s Cat Puzzle 🐱',game:'sudoku'},
        tr:{title:'Günün Sudokusu',solved:'Çözdün!',level:['Kolay','Orta','Zor','Uzman'],
            rule:'Her <b>satırı</b>, her <b>sütunu</b> ve her <b>3×3 kutuyu</b> 1\'den 9\'a kadar rakamlarla doldur.',
            how:'Bir kare seç, sonra rakama dokun. Not modunu açıp aday rakamları yazabilirsin.',
            erase:'Sil',notes:'Not',left:'{n} kare kaldı',clash:'Aynı rakam iki kez var.',
            cta:['Daha fazla sudoku mu?','Sudoku Rush\'ta 6 zorluk seviyesi, Katil, Yapboz, Termo, Ok ve X-Sudoku, her adımı anlatan bir koç ve canlı düellolar var.'],
            other:'Şimdi günün kedi bulmacasını dene 🐱',game:'sudokuyu'}
    }[C.lang];
    const {ICON,fill,fmt,store}=C;
    const t=C.today,p=S.puzzle(t.y,t.m,t.d),num=p.number;
    const KEY='sudokuDaily:'+num;
    const saved=store.get(KEY)||{};
    const given=p.puzzle.map(v=>v>0);
    let vals=Array.isArray(saved.vals)&&saved.vals.length===81?saved.vals:p.puzzle.slice();
    let notes=Array.isArray(saved.notes)&&saved.notes.length===81?saved.notes:Array(81).fill(0);
    let hints=saved.hints|0,elapsed=saved.elapsed|0,done=!!saved.done,tick=null,history=[],sel=-1,noteMode=false;
    const total=()=>elapsed+hints*30;
    const rival=C.challenge('s',num);
    const row=i=>i/9|0,col=i=>i%9,box=i=>(row(i)/3|0)*3+(col(i)/3|0);
    const peer=(a,b)=>a!==b&&(row(a)===row(b)||col(a)===col(b)||box(a)===box(b));

    $('.tag').textContent='#'+num+' · '+T.level[p.level];
    $('.rules-text').innerHTML='<p>'+T.rule+'</p><p class="how">'+T.how+'</p>';
    if(rival!=null){const f=$('.friend');f.hidden=false;f.innerHTML=fill(C.T.friend,{g:T.game,t:fmt(rival)});}
    $('[data-do=undo]').innerHTML=ICON.undo+'<span>'+C.T.undo+'</span>';
    $('[data-do=erase]').innerHTML=ICON.erase+'<span>'+T.erase+'</span>';
    $('[data-do=notes]').innerHTML=ICON.pencil+'<span>'+T.notes+'</span><small class="sw"></small>';
    $('[data-do=hint]').innerHTML=ICON.hint+'<span>'+C.T.hint+'</span><small>'+C.T.penalty+'</small>';
    $('.again').textContent=C.T.again;

    const board=$('.sboard');
    board.innerHTML=Array.from({length:81},(_,i)=>{
        const cls=['sc'];
        if(col(i)%3===2&&col(i)<8)cls.push('br');
        if(row(i)%3===2&&row(i)<8)cls.push('bb');
        return `<button type="button" class="${cls.join(' ')}" data-i="${i}" aria-label="${row(i)+1}, ${col(i)+1}"></button>`;
    }).join('');
    $('.pad').innerHTML=Array.from({length:9},(_,k)=>`<button type="button" data-n="${k+1}">${k+1}</button>`).join('');

    function clashes(){
        const bad=new Set();
        for(let a=0;a<81;a++)if(vals[a])for(let b=a+1;b<81;b++)
            if(vals[b]===vals[a]&&peer(a,b)){bad.add(a);bad.add(b);}
        return bad;
    }
    function paint(){
        const bad=clashes(),focus=sel>=0?vals[sel]:0;
        for(let i=0;i<81;i++){
            const c=board.children[i],v=vals[i];
            c.className='sc'+(col(i)%3===2&&col(i)<8?' br':'')+(row(i)%3===2&&row(i)<8?' bb':'')+
                (given[i]?' given':v?' user':'')+(bad.has(i)&&!given[i]?' bad':bad.has(i)?' badg':'')+
                (i===sel?' sel':sel>=0&&peer(i,sel)?' peer':'')+(focus&&v===focus&&i!==sel?' same':'')+(done?' won':'');
            c.style.setProperty('--d',((row(i)+col(i))*28)+'ms');
            c.innerHTML=v?String(v):notes[i]?'<span class="nt">'+Array.from({length:9},(_,k)=>
                `<i>${notes[i]&(1<<(k+1))?k+1:''}</i>`).join('')+'</span>':'';
        }
        const left=vals.filter(v=>!v).length;
        const st=$('.status');
        st.textContent=bad.size&&!done?T.clash:fill(T.left,{n:left});
        st.classList.toggle('bad',!!bad.size&&!done);
        for(const b of $('.pad').children){
            const n=+b.dataset.n,full=vals.filter(v=>v===n).length>=9;
            b.classList.toggle('full',full);b.disabled=done;
        }
        $('[data-do=undo]').disabled=!history.length||done;
        for(const a of ['erase','notes','hint'])$('[data-do='+a+']').disabled=done;
        $('[data-do=notes]').classList.toggle('on',noteMode);
        $('.sw').textContent=noteMode?'ON':'OFF';
        $('.timer').textContent=fmt(total());
        if(!done&&vals.every((v,i)=>v===p.solution[i]))win();
    }
    const save=()=>store.set(KEY,{vals,notes,hints,elapsed,done,time:done?total():undefined});
    function start(){
        if(tick||done)return;
        tick=setInterval(()=>{
            if(document.hidden||root.hidden)return;
            elapsed++;$('.timer').textContent=fmt(total());if(elapsed%5===0)save();
        },1000);
    }
    const remember=()=>{history.push({vals:vals.slice(),notes:notes.slice()});if(history.length>300)history.shift();};
    function put(n){
        if(done||sel<0||given[sel])return;
        start();remember();
        if(noteMode&&!vals[sel]){notes[sel]^=1<<n;}
        else{
            vals[sel]=vals[sel]===n?0:n;notes[sel]=0;
            if(vals[sel])for(let i=0;i<81;i++)if(peer(i,sel))notes[i]&=~(1<<n);
        }
        save();paint();
    }
    function erase(){
        if(done||sel<0||given[sel]||(!vals[sel]&&!notes[sel]))return;
        remember();vals[sel]=0;notes[sel]=0;save();paint();
    }
    function hint(){
        if(done)return;
        let i=sel>=0&&!given[sel]&&vals[sel]!==p.solution[sel]?sel:-1;
        if(i<0)i=vals.findIndex((v,k)=>v&&v!==p.solution[k]);
        if(i<0)i=vals.findIndex(v=>!v);
        if(i<0)return;
        start();remember();
        vals[i]=p.solution[i];notes[i]=0;sel=i;hints++;
        for(let k=0;k<81;k++)if(peer(k,i))notes[k]&=~(1<<vals[i]);
        const tm=$('.timer');tm.classList.remove('bump');void tm.offsetWidth;tm.classList.add('bump');
        save();paint();
    }
    board.addEventListener('click',e=>{
        const c=e.target.closest('.sc');if(!c||done)return;
        sel=+c.dataset.i;paint();
    });
    $('.pad').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)put(+b.dataset.n);});
    $('.tools').addEventListener('click',e=>{
        const a=e.target.closest('[data-do]')?.dataset.do;
        if(!a||done)return;
        if(a==='undo'&&history.length){const h=history.pop();vals=h.vals;notes=h.notes;save();paint();}
        else if(a==='erase')erase();
        else if(a==='notes'){noteMode=!noteMode;paint();}
        else if(a==='hint')hint();
    });
    document.addEventListener('keydown',e=>{
        if(root.hidden||!document.getElementById('result').hidden||done||e.ctrlKey||e.metaKey||e.altKey)return;
        const k=e.key;
        if(/^[1-9]$/.test(k)){put(+k);e.preventDefault();}
        else if(k==='Backspace'||k==='Delete'||k==='0'){erase();e.preventDefault();}
        else if(k==='n'||k==='N'){noteMode=!noteMode;paint();}
        else if(k.startsWith('Arrow')){
            if(sel<0)sel=0;
            else{
                const r=row(sel),c=col(sel);
                sel=k==='ArrowUp'?((r+8)%9)*9+c:k==='ArrowDown'?((r+1)%9)*9+c:k==='ArrowLeft'?r*9+(c+8)%9:r*9+(c+1)%9;
            }
            e.preventDefault();paint();
        }
    });
    function win(){
        const first=!saved.done;
        done=true;clearInterval(tick);tick=null;saved.done=true;sel=-1;
        save();
        if(first)C.streak('sudokuDailyStreak',num);
        paint();
        $('.again').hidden=false;
        setTimeout(open,first?1400:0);
    }
    function open(){
        C.result({game:'s',tab:'sudoku',num,title:T.title,emoji:'🧩',solved:T.solved,art:null,
            time:total(),hints,streak:(store.get('sudokuDailyStreak')||{count:1}).count,rival,
            cta:T.cta,other:[T.other,'cat']});
    }
    $('.again').onclick=open;
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
    paint();
    if(done)$('.again').hidden=false;
    window.SudokuGame={open,done:()=>done};
})();
