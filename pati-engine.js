// A layout is a permutation of columns. Exactly one animal per row, column
// and connected territory. The same validator powers generation and play.
(function (root) {
    'use strict';
    const around = (p, n) => [p-n,p+n,p-1,p+1].filter(q => q>=0 && q<n*n &&
        Math.abs(p%n-q%n) + Math.abs(Math.floor(p/n)-Math.floor(q/n)) === 1);
    function valid(b, cells) {
        const {n, zones, fixed, rock, huts, reeds, need} = b;
        if (cells.length !== n || !fixed.every(i=>cells.includes(i))) return false;
        let rows=0, cols=0, regions=0, bamboo=0;
        for (const p of cells) {
            if (!Number.isInteger(p) || p<0 || p>=n*n || rock.includes(p) || huts.includes(p)) return false;
            const col=p%n, x=1<<col, y=1<<Math.floor(p/n), z=1<<zones[p];
            if ((x&cols) || (y&rows) || (z&regions)) return false;
            rows|=y; cols|=x; regions|=z;
            if ((col && cells.includes(p+n-1)) || (col<n-1 && cells.includes(p+n+1))) return false;
            if (reeds.includes(p)) bamboo++;
        }
        return bamboo===need && huts.every(i=>around(i,n).filter(j=>cells.includes(j)).length===1);
    }

    function solve(b,limit=2) {
        const {n,zones,fixed,huts,rock}=b, out=[], path=[];
        const allowed=Array.from({length:n},(_,r)=>{
            const pin=fixed.find(i=>Math.floor(i/n)===r);
            return Array.from({length:n},(_,c)=>r*n+c).filter(i=>
                (pin==null || pin===i) && !huts.includes(i) && !rock.includes(i));
        });
        function visit(row,cols,regions,prev) {
            if (row===n) {
                if (valid(b,path)) out.push(path.slice());
                return;
            }
            for (const p of allowed[row]) {
                const c=p%n, x=1<<c, z=1<<zones[p];
                if (Math.abs(c-prev)<2 || (cols&x) || (regions&z)) continue;
                path.push(p);
                visit(row+1,cols|x,regions|z,c);
                path.pop();
                if (out.length>=limit) return;
            }
        }
        visit(0,0,0,-2);
        return out;
    }

    // Permanent numbers keep old saves stable even when artwork or names change.
    // Universal names, the same in every language. Players can still rename a pet.
    const names=['Miko','Toffi','Lumi','Bambu','Rubi','Yuki','Nori','Ravi','Juno','Nilo','Vela','Solis'];
    const groups=[[0,1,2],[3,4,5],[7,8,9],[10,11,6]];
    const order=groups.flat();
    const rarity=id=>groups.findIndex(group=>group.includes(id));
    const bonuses=[100,200,350,500];
    const worldRewards=Array.from({length:5},(_,world)=>1500+500*world);
    const values=[50,100,200,400], goals=[5,8,12,20];
    const weights=[[65,25,8,2],[55,28,13,4],[45,30,18,7],[40,31,20,9],[33,33,23,11],[26,34,26,14]];
    const difficulties=['Kolay','Orta','Zor','Çok Zor','Deli İşi','İnsanlık Dışı'];
    function difficultyIndex(diff){
        const index=difficulties.indexOf(diff);
        return index>=0?index:({easy:0,medium:1,hard:2})[diff]??1;
    }
    const missing=(s,tier)=>groups[tier].filter(id=>!s.pets[id]);
    const nextTier=s=>groups.findIndex((_,tier)=>missing(s,tier).length);
    const pick=(ids,rng)=>ids[Math.floor(rng()*ids.length)];
    function reward(s,tier) {
        if(typeof tier==='string'&&tier.startsWith('gold:')){
            const ticket=s.nursery.gold[tier.slice(5)];
            return ticket&&!ticket.paid?ticket.amount:0;
        }
        if(!Number.isInteger(tier)||!groups[tier]||s.claimed[tier])return 0;
        if(missing(s,tier).length||s.pending.some(id=>rarity(id)===tier))return 0;
        return bonuses[tier];
    }
    function claim(s,tier) {
        const amount=reward(s,tier);
        if(amount){
            if(typeof tier==='string')s.nursery.gold[tier.slice(5)].paid=true;
            else s.claimed[tier]=true;
        }
        return amount;
    }
    const prices=[250,500,750,1500,1000,2000,3000,5000];
    const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
    const petId=x=>Number.isInteger(x)&&x>=0&&x<12;
    const fresh=(a,b)=>num(b?.time)>num(a?.time)?b:a;
    function merge(a={},b={}) {
        a=a||{}; b=b||{};
        const s={version:4,counts:{},levels:{},pets:{},items:{},labels:{},claimed:{},settings:fresh(a.settings,b.settings)||{}};
        for(const x of [a,b]) {
            for(let tier=0;tier<groups.length;tier++)if(x.claimed?.[tier]===true)s.claimed[tier]=true;
            for(const [k,v] of Object.entries(x.counts||{})) {
                if(!/^[a-zA-Z0-9-]{4,64}$/.test(k) || !Array.isArray(v)) continue;
                s.counts[k]=Array.from({length:13},(_,i)=>Math.max(num(v[i]),num(s.counts[k]?.[i])));
            }
            for (const [k,v] of Object.entries(x.levels||{})) {
                if (String(+k)===k && +k<250 && num(+k)===+k && (v===-1||petId(v))) s.levels[k]=Math.min(s.levels[k]??12,v);
            }
            for(let i=0;i<12;i++) {
                if (x.pets?.[i]) s.pets[i]=true;
                if (i<4 && x.items?.[i]) s.items[i]=true;
                const label=x.labels?.[i];
                if(typeof label?.text==='string') s.labels[i]=fresh(s.labels[i],label)||label;
            }
        }
        s.pending=Array.isArray(a.pending)?a.pending.filter(i=>petId(i)&&s.pets[i]):[];
        s.nursery=combineNursery(s,a.nursery,b.nursery);
        reconcile(s,stableRandom(s));
        return s;
    }
    const groupsCompleted=ids=>Array.from({length:5},(_,w)=>ids.filter(i=>Math.floor(i/50)===w).length);
    const validTier=t=>Number.isInteger(t)&&t>=0&&t<4;
    const eggKeys=n=>Object.keys(n.eggs).filter(k=>!petId(n.eggs[k].hatched));
    const progress=egg=>Object.keys(egg.marks).length;
    function activeEgg(s){
        const n=s.nursery,keys=eggKeys(n);
        const key=keys.includes(n.choice?.id)?n.choice.id:keys[0];
        if(!key)return null;
        const egg=n.eggs[key];
        return {key,tier:egg.tier,progress:progress(egg),goal:goals[egg.tier]};
    }
    function selectEgg(s,id) {
        if(!eggKeys(s.nursery).includes(id))return false;
        s.nursery.choice={id,time:Math.max(Date.now(),num(s.nursery.choice?.time)+1)};
        return true;
    }
    function available(s,tier){
        return missing(s,tier).length-eggKeys(s.nursery).filter(k=>s.nursery.eggs[k].tier===tier).length;
    }
    function streamTotal(n){
        return Object.values(n.streams).reduce((sum,stream)=>sum+stream.count,0);
    }
    function combineNursery(s,a,b){
        const n={eggs:{},gold:{},streams:{},rolls:'',choice:null,news:[]};
        if(!a&&!b){
            // Keep unopened starter progress. Never award eggs for pre-upgrade
            // PawRush clears. Old Sudoku progress has no recorded difficulty.
            const wins=Object.values(s.counts).reduce((sum,c)=>sum+c[12],0);
            const old=wins+Object.keys(s.levels).length;
            const initial=order.every(i=>!s.pets[i]);
            if(initial){
                const marks={};
                for(let i=0;i<Math.min(4,old);i++)marks['legacy'+i]=true;
                n.eggs.starter={tier:0,marks};
            }
            const carry=initial?Math.min(4,wins):Math.min(wins,Math.max(0,old-5)%10);
            if(carry)n.streams.legacy={count:carry,recent:Array.from({length:carry},(_,i)=>[i,1])};
            return n;
        }
        for(const x of [a,b]){
            if(!x)continue;
            for(const [key,v] of Object.entries(x.streams||{})){
                if(!/^[a-zA-Z0-9-]{4,64}$/.test(key)||!num(v?.count)||!Array.isArray(v.recent))continue;
                if((n.streams[key]?.count||0)<v.count)n.streams[key]={count:v.count,recent:v.recent.filter(e=>Array.isArray(e)&&weights[e[1]]).slice(-20)};
            }
            if(typeof x.rolls==='string'&&/^[0-3]*$/.test(x.rolls)&&x.rolls.length>n.rolls.length)n.rolls=x.rolls;
            if(typeof x.choice?.id==='string')n.choice=fresh(n.choice,x.choice)||x.choice;
            for(const [key,e] of Object.entries(x.eggs||{})){
                if(!/^(starter|shop[0-3]-[1-3]|win[0-9]+)$/.test(key)||!validTier(e?.tier))continue;
                const prev=n.eggs[key];
                if(prev&&petId(prev.hatched))continue;
                if(petId(e.hatched)){
                    n.eggs[key]={tier:e.tier,hatched:e.hatched,marks:{}};
                    continue;
                }
                if(prev&&prev.tier!==e.tier)continue;
                n.eggs[key]={tier:e.tier,marks:{...prev?.marks,...e.marks}};
            }
            for(const [key,xg] of Object.entries(x.gold||{})){
                if(n.gold[key]?.paid)continue;
                if(/^world[0-4]$/.test(key)){
                    const w=Number(key.slice(5)),amount=worldRewards[w];
                    if(groupsCompleted(Object.keys(s.levels))[w]!==50)continue;
                    // Preserve the receipt for legacy payouts. Upgrade pending rewards only.
                    n.gold[key]={amount:xg?.paid&&xg.amount===100?100:amount,paid:!!xg?.paid};
                }else if(/^(win\d+|starter|shop[0-3]-[1-3])$/.test(key)&&values.includes(xg?.amount)){
                    n.gold[key]={amount:xg.amount,paid:!!xg.paid};
                }
            }
        }
        n.news=Array.isArray(a?.news)?a.news.filter(id=>n.eggs[id]&&!petId(n.eggs[id].hatched)):[];
        return n;
    }
    function stableRandom(s){
        let seed=2166136261;
        for(const c of Object.keys(s.nursery.streams).sort().join('-')+streamTotal(s.nursery))
            seed=Math.imul(seed^c.charCodeAt(0),16777619);
        return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    }
    function probability(s,tail){
        const n=s.nursery, total=streamTotal(n);
        const size=tail??(total%10);
        const list=Object.values(n.streams).flatMap(v=>v.recent).sort((a,b)=>a[0]-b[0]);
        const diffs=size?list.slice(-size).slice(0,10).map(x=>x[1]):[];
        if(!diffs.length)diffs.push(1);
        const pct=groups.map((_,t)=>diffs.reduce((sum,d)=>sum+weights[d][t],0)/diffs.length);
        const rareMiss=n.rolls.length-1-Math.max(n.rolls.lastIndexOf('2'),n.rolls.lastIndexOf('3'));
        const legendaryMiss=n.rolls.length-1-n.rolls.lastIndexOf('3');
        const floor=legendaryMiss>=15?3:rareMiss>=5?2:0;
        if(floor){
            const eligible=[3,2,1,0].filter(i=>available(s,i)>0);
            const pool=eligible.filter(i=>i>=floor);
            if(!pool.length)pool.push(eligible[0]??floor);
            const sum=pool.reduce((v,i)=>v+pct[i],0);
            for(let i=0;i<4;i++)pct[i]=pool.includes(i)?100*pct[i]/sum:0;
        }
        return {pct,rareMiss,legendaryMiss,floor};
    }
    function giveEgg(s,key,tier){
        const n=s.nursery;
        if(n.eggs[key]||n.gold[key])return;
        if(available(s,tier)<=0){
            n.gold[key]={amount:values[tier],paid:false};
        }else{
            n.eggs[key]={tier,marks:{}};
            n.news.push(key);
        }
    }
    function hatch(s,key,rng){
        const egg=s.nursery.eggs[key],pool=missing(s,egg.tier);
        if(!pool.length||progress(egg)<goals[egg.tier])return;
        const id=pick(pool,rng);
        egg.hatched=id;egg.marks={};
        s.pets[id]=true;
        choose(s,id);
        if(!s.pending.includes(id))s.pending.push(id);
        return id;
    }
    function reconcile(s,rng) {
        const n=s.nursery;
        n.rolls=n.rolls.slice(0,Math.floor(streamTotal(n)/10));
        for(const key of eggKeys(n)){
            const e=n.eggs[key];
            if(available(s,e.tier)<0){
                delete n.eggs[key];
                n.gold[key]??={amount:values[e.tier],paid:false};
            }else hatch(s,key,rng);
        }
        n.news=n.news.filter(k=>n.eggs[k]&&!petId(n.eggs[k].hatched));
        const total=streamTotal(n);
        while(n.rolls.length<Math.floor(total/10)){
            const pct=probability(s,total-n.rolls.length*10).pct;
            const ticket=rng();
            let tier=0,cutoff=pct[0];
            while(tier<3&&ticket>=cutoff/100)cutoff+=pct[++tier];
            n.rolls+=tier;
            giveEgg(s,'win'+n.rolls.length,tier);
        }
    }
    function status(s) {
        const levels=Object.keys(s.levels),rewards=groupsCompleted(levels);
        const total=levels.length+Object.values(s.counts).reduce((v,c)=>v+c[12],0);
        const unlocked=order.filter(i=>s.pets[i]);
        const active=unlocked.includes(s.settings.pet)?s.settings.pet:unlocked[0];
        const egg=activeEgg(s);
        return {total,rewards,unlocked,active,egg,progress:egg?.progress||0,goal:egg?.goal||0,
            wins:streamTotal(s.nursery)%10,inventory:eggKeys(s.nursery)};
    }
    function growth(s,id) {
        const xp=Object.values(s.counts).reduce((v,c)=>v+c[id],0)+Object.values(s.levels).filter(x=>x===id).length;
        const stage=Number(xp>=5)+Number(xp>=15)+Number(xp>=35);
        return {xp,stage,progress:stage===3?1:xp-[0,5,15][stage],goal:[5,10,20,1][stage]};
    }
    function choose(s,pet,now=Date.now()) {
        if (petId(pet)&&s.pets[pet]) s.settings={...s.settings,pet,time:now};
    }
    function grant(s,device,level,rng=Math.random,diff='Orta') {
        const before=status(s),n=s.nursery;
        let mark;
        if(level!=null){
            if(!Number.isInteger(level)||level<0||level>=250||s.levels[level]!=null)return [];
            s.levels[level]=before.active??-1;
            mark='level'+level;
            const world=Math.floor(level/50);
            if(before.rewards[world]===49)n.gold['world'+world]={amount:worldRewards[world],paid:false};
        }else{
            const c=s.counts[device] ||= Array(13).fill(0);
            c[12]++;
            if(before.active!=null)c[before.active]++;
            const stream=n.streams[device]||={count:0,recent:[]};
            stream.count++;
            stream.recent.push([Date.now(),difficultyIndex(diff)]);
            stream.recent=stream.recent.slice(-20);
            mark='win:'+device+':'+stream.count;
        }
        // Only the egg already incubating before the win receives a mark.
        const previous=s.pending.length;
        if(before.egg)n.eggs[before.egg.key].marks[mark]=true;
        reconcile(s,rng);
        return s.pending.slice(previous);
    }
    function offer(s,item) {
        if(!Number.isInteger(item)||!prices[item]||s.items[item])return;
        if(item<4)return {price:prices[item],key:'item'+item};
        const tier=item-4;
        if(available(s,tier)<=0)return;
        const slot=[1,2,3].find(i=>!s.nursery.eggs['shop'+tier+'-'+i]&&!s.nursery.gold['shop'+tier+'-'+i]);
        if(!slot)return;
        return {price:prices[item],tier,pool:missing(s,tier),key:'shop'+tier+'-'+slot};
    }
    function purchase(state,item,expected,coins) {
        const deal=offer(state,item);
        if(!deal||deal.key!==expected||!Number.isFinite(coins)||coins<deal.price)return false;
        if(item<4){
            state.items[item]=true;
            state.settings={...state.settings,item,time:Date.now()};
        }else giveEgg(state,deal.key,deal.tier);
        return deal;
    }
    const api={around,solve,valid,names,groups,order,rarity,bonuses,worldRewards,missing,nextTier,reward,claim,prices,merge,status,choose,growth,grant,offer,purchase,
        values,goals,weights,difficulties,probability,selectEgg,available};
    if(typeof module!=='undefined'&&module.exports)module.exports=api;
    else root.PatiEngine=api;
})(this);
