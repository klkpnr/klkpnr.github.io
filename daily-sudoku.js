// Daily classic sudoku made from the date alone: a full grid from a seeded
// shuffle, then clues are removed while the answer stays unique.
(function(root){
    'use strict';
    const START=Date.UTC(2026,11,21);
    // Sunday .. Saturday: clues left on the board (fewer = harder) and a label index.
    const WEEK=[[27,3],[40,0],[38,0],[35,1],[33,1],[31,2],[29,2]];
    const BOX=i=>Math.floor(Math.floor(i/9)/3)*3+Math.floor(i%9/3);
    function rng(seed){
        let s=seed>>>0;
        return n=>Math.floor(((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)*n);
    }
    // Bitmask solver: counts solutions up to `limit`, fills `out` with the first.
    function count(grid,limit,out,order){
        const g=grid.slice(),rows=Array(9).fill(0),cols=Array(9).fill(0),boxes=Array(9).fill(0);
        for(let i=0;i<81;i++)if(g[i]){const m=1<<g[i];rows[i/9|0]|=m;cols[i%9]|=m;boxes[BOX(i)]|=m;}
        let found=0;
        (function go(){
            let best=-1,bestMask=0,bestN=10;
            for(let i=0;i<81;i++)if(!g[i]){
                const free=~(rows[i/9|0]|cols[i%9]|boxes[BOX(i)])&0x3fe;
                let n=0;for(let m=free;m;m&=m-1)n++;
                if(n<bestN){best=i;bestMask=free;bestN=n;if(!n)return;}
            }
            if(best<0){found++;if(out&&found===1)out.splice(0,81,...g);return;}
            const digits=order?order.filter(d=>bestMask&(1<<d)):[1,2,3,4,5,6,7,8,9].filter(d=>bestMask&(1<<d));
            const r=best/9|0,c=best%9,bx=BOX(best);
            for(const d of digits){
                const m=1<<d;
                g[best]=d;rows[r]|=m;cols[c]|=m;boxes[bx]|=m;
                go();
                g[best]=0;rows[r]&=~m;cols[c]&=~m;boxes[bx]&=~m;
                if(found>=limit)return;
            }
        })();
        return found;
    }
    function puzzle(y,m,d){
        const day=Math.round((Date.UTC(y,m-1,d)-START)/864e5);
        const [clues,level]=WEEK[new Date(Date.UTC(y,m-1,d)).getUTCDay()];
        const rand=rng(Math.imul(y*10000+m*100+d,2246822519)^0xc1a55);
        const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
        const solution=Array(81).fill(0);
        count(Array(81).fill(0),1,solution,shuffle([1,2,3,4,5,6,7,8,9]));
        const grid=solution.slice();
        let left=81;
        // Remove symmetric pairs first, so the board looks hand made.
        for(const i of shuffle([...Array(41).keys()])){
            if(left<=clues)break;
            const j=80-i,keep=[grid[i],grid[j]];
            grid[i]=0;grid[j]=0;
            if(count(grid,2)===1)left-=i===j?1:2;
            else{grid[i]=keep[0];grid[j]=keep[1];}
        }
        return {number:day+1,level,clues:left,puzzle:grid,solution};
    }
    const api={puzzle,count,WEEK};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.SudokuDaily=api;
})(this);
