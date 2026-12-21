// One new board per calendar day, made in the browser from the date alone.
// Same algorithm as scripts/pati-levels.js, but seeded by the date, so every
// player in the world gets the same puzzle and the app's 250 levels stay apart.
(function(root){
    'use strict';
    const E=root.PatiEngine||(typeof require!=='undefined'?require('./pati-engine.js'):null);
    const START=Date.UTC(2026,11,21);
    // Sunday .. Saturday: board size and which extra rule joins in.
    // kind: 0 classic, 1 houses, 2 leaves, 3 ice, 4 all three
    const WEEK=[[8,4],[6,0],[6,1],[7,0],[7,2],[7,3],[8,1]];

    function rng(seed){
        let s=seed>>>0;
        return n=>Math.floor(((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)*n);
    }
    function make(rand,n,kind,attempt){
        const shuffle=list=>{
            for(let i=list.length-1;i>0;i--){const j=rand(i+1);[list[i],list[j]]=[list[j],list[i]];}
            return list;
        };
        const cells=Array.from({length:n*n},(_,i)=>i);
        let cols;
        do cols=shuffle(cells.slice(0,n));while(cols.some((v,i)=>i&&Math.abs(v-cols[i-1])<2));
        const answer=cols.map((c,r)=>n*r+c);
        const zones=Array(n*n).fill(-1),sizes=Array(n).fill(1);
        answer.forEach((p,i)=>zones[p]=i);
        for(let i=n;i<n*n;i++){
            const edges=[];
            for(const p of cells)if(zones[p]!==-1)
                for(const q of E.around(p,n))if(zones[q]===-1)edges.push([q,zones[p]]);
            const options=shuffle(edges).slice(0,2).sort((a,b)=>sizes[b[1]]-sizes[a[1]]);
            const [q,z]=options[0];zones[q]=z;sizes[z]++;
        }
        const other=shuffle(cells.filter(p=>!answer.includes(p)));
        const b={n,zones:zones.join(''),fixed:[],rock:[],reeds:[],huts:[],need:0};
        if(kind===1||kind===4)b.huts=other.filter(p=>E.around(p,n).filter(q=>answer.includes(q)).length===1).slice(0,Math.floor(n/2));
        const free=other.filter(i=>!b.huts.includes(i));
        if(kind===3||kind===4)b.rock=free.splice(0,n);
        if(kind===2||kind===4){
            b.need=1+rand(Math.floor(n/2));
            b.reeds=shuffle(free.slice(0,n).concat(shuffle(answer.slice()).slice(0,b.need)));
        }
        if(!E.valid(b,answer))return null;
        while(E.solve(b).length>1){
            if(attempt<15||b.fixed.length>=Math.floor(n/3))return null;
            const pool=E.solve(b,30);
            const count=i=>pool.filter(p=>p.includes(i)).length;
            b.fixed.push(answer.filter(i=>!b.fixed.includes(i)).sort((x,y)=>count(x)-count(y))[0]);
        }
        // Region letters must not reveal the answer's row order.
        const labels=shuffle(Array.from({length:n},(_,i)=>i));
        b.zones=Array.from(b.zones,x=>labels[x]).join('');
        return b;
    }
    // y, m (1-12), d of the player's own calendar day.
    function puzzle(y,m,d){
        const day=Math.round((Date.UTC(y,m-1,d)-START)/864e5);
        const [n,kind]=WEEK[new Date(Date.UTC(y,m-1,d)).getUTCDay()];
        const rand=rng(Math.imul(y*10000+m*100+d,2654435761)^0x5eed);
        let b=null,attempt=0;
        while(!b&&attempt<400)b=make(rand,n,kind,attempt++);
        return b&&{...b,number:day+1,kind};
    }
    const api={puzzle,WEEK,START};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.PatiDaily=api;
})(this);
