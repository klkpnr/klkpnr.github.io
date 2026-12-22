// Finds the easiest next step on a sudoku: last empty square, only place, only digit.
(function(root){
    'use strict';
    const units=[];
    for(let r=0;r<9;r++)units.push({t:'row',c:[0,1,2,3,4,5,6,7,8].map(k=>r*9+k)});
    for(let c=0;c<9;c++)units.push({t:'col',c:[0,1,2,3,4,5,6,7,8].map(k=>k*9+c)});
    for(let b=0;b<9;b++)units.push({t:'box',c:[0,1,2,3,4,5,6,7,8].map(k=>((b/3|0)*3+(k/3|0))*9+(b%3)*3+k%3)});
    const of=i=>units.filter(u=>u.c.includes(i));
    const free=(g,i)=>{const s=new Set();for(const u of of(i))for(const c of u.c)if(g[c])s.add(g[c]);return [1,2,3,4,5,6,7,8,9].filter(n=>!s.has(n));};
    function next(g){
        for(const u of units){const e=u.c.filter(i=>!g[i]);if(e.length===1){const f=free(g,e[0]);if(f.length===1)return {kind:'last',i:e[0],n:f[0],u};}}
        for(const u of [...units].reverse())for(let n=1;n<=9;n++){
            if(u.c.some(i=>g[i]===n))continue;
            const e=u.c.filter(i=>!g[i]&&free(g,i).includes(n));
            if(e.length===1)return {kind:'place',i:e[0],n,u};
        }
        for(let i=0;i<81;i++)if(!g[i]){const f=free(g,i);if(f.length===1)return {kind:'digit',i,n:f[0],u:null};}
        return null;
    }
    const api={next,units,of};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LearnSteps=api;
})(this);
