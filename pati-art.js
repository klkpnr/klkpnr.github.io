// Hand-drawn layered vector puppets. No remote assets or animation runtime.
(function(root){
    'use strict';
    const coats=[
        ['#ffcc72','#ca6524','#70371f'],['#e39751','#a24728','#59271d'],['#fffaff','#c5bbdc','#ec8fa4'],
        ['#fffdf0','#b6c6cf','#222438'],['#ff9c38','#b7361c','#763323'],['#374f7e','#111939','#ff9822'],
        ['#ff9232','#b43116','#44202a'],['#ffbc39','#d35217','#44202a'],['#c58866','#643446','#f89929'],
        ['#4fe7c2','#09617e','#ffb333'],['#fff4ff','#b5b6f6','#b35aff'],['#ff9421','#cb174d','#ffca23']
    ];
    let count=0;
    function draw(id,stage=0,item=-1,standing=false) {
        const uid='pt'+(++count)+'-', ref=k=>'url(#'+uid+k+')';
        const egg=id===-1;
        const [light,dark,trim]=coats[id]||['#fffef4','#ffc45d','#22959c'];
        const cream='#fff1ce', brown='#381a27', pink='#ff928c';
        const grad=(key,from,to)=>`<radialGradient id="${uid+key}" cx=".41" cy=".22" r=".81"><stop stop-color="${from}"/><stop offset=".34" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>`;
        const fur=ref('fur'),gold=ref('gold'),mint=ref('mint'),white=ref('white');
        const e=(x,y,w,h,color,more='')=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" ${more}/>`;
        const p=(d,c,more='')=>`<path d="${d}" fill="${c}" ${more}/>`;
        const g=(name,content,t='')=>`<g class="pa-${name}"${t?' transform="'+t+'"':''}>${content}</g>`;
        const line=(d,c,w)=>p(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
        const pair=x=>x+g('mirror',x,'translate(200 0) scale(-1 1)');
        const bolt=p('M99 124H109L103 133H109L95 148L99 137H93Z',gold);
        const svg=body=>`<svg class="pa-art" data-species="${id}" aria-hidden="true" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>${grad('fur',light,dark)}${grad('gold','#fff37b','#ee8611')}${grad('mint','#30e1df','#00648e')}
            ${grad('white','#fffdf0','#f3cc9b')}${grad('eye','#673435','#130e20')}</defs>
            ${e(101,180,65,8,'#071426','opacity=".35"')}${body}</svg>`;
        const star=(x,y,r)=>g('spark',p('M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11',gold),`translate(${x} ${y}) scale(${r})`);
        if(egg) {
            const paw=e(0,3,10,8,trim)+[-10,-3,5,11].map((x,i)=>e(x,[-5,-10,-9,-4][i],3.3,4.5,trim)).join('');
            const crack='M41 117L62 108L69 94L84 97L103 74L98 66L119 50L124 33';
            return svg(g('egg',p('M100 17C61 17 29 98 43 144C56 192 144 192 157 144C171 98 139 17 100 17',white,'stroke="#ffe19d" stroke-width="2"')+
                g('print',paw,'translate(76 63) rotate(-25) scale(1.15)')+g('print',paw,'translate(127 107) rotate(27) scale(1.4)')+
                g('print',paw,'translate(77 145) rotate(-10) scale(.72)')+
                (stage>=1?line(crack,'#f89c18',6)+line(crack,'#ffffaa',3):'')+
                (stage>=2?line('M153 91L139 77L127 82L103 74M69 94L90 114L84 126L115 152L106 177','#ed941c',3):'')+
                (stage>=3?p('M49 100L76 87L91 96L112 86L130 94L151 86L157 114L131 107L106 117L82 107L43 121Z',brown)+
                g('eyes',pair(e(78,101,5,7,gold)+e(79,99,2,2,'white'))):''))+
                star(31,69,1)+star(169,50,.75)+star(161,149,1.2));
        }
        const bird=[5,8,11].includes(id), wing=[9,10,11].includes(id)||stage===3;
        const paws=[3,4,6].includes(id)?trim:fur;
        const ear=()=>{
            if(id===2)return e(64,36,16,35,fur,'transform="rotate(-17 64 36)"')+e(64,36,8,26,pink,'transform="rotate(-17 64 36)"');
            if(id===1)return p('M78 43Q36 17 24 78Q21 126 57 103L77 66Z',trim)+line('M32 81Q35 55 51 51','#9c5231',4);
            if(id===3||id===7)return e(57,48,22,22,trim)+e(57,48,13,13,id===7?cream:'#555366');
            if(id===9)return p('M69 57Q40 53 47 11Q58 34 80 35Z',gold)+p('M64 76L26 48L44 46L38 31L71 52Z',mint);
            if(bird)return id===5?'':p('M77 49Q50 47 33 25Q36 60 58 76',fur);
            return p('M44 82Q30 54 44 22Q50 12 87 47L77 79Z',id===6?white:fur)+p('M49 68Q41 52 50 32Q64 35 73 51Z',id===6?trim:pink);
        };
        const tail=id===2?e(54,156,18,17,white):bird?'':id===9?
            p('M81 177Q13 184 16 116L6 111L20 90L35 113L26 114Q31 150 80 139',fur):
            p('M81 171C33 186 3 158 13 124C30 82 58 124 39 139Q37 149 77 144Z',id===10?trim:fur)+
            ([6,7,0].includes(id)?line('M17 120L40 128M15 139L34 144M25 159L43 154',id===6?'#a03620':trim,7):'')+
            (id===4?p('M13 128Q16 99 34 108Q42 110 45 123L34 119L29 128L22 122Z',cream):'');
        const feet=standing?p('M72 146Q67 156 74 174L92 174L95 145Z',paws)+
            e(84,175,17,10,bird?gold:paws)+e(91,173,6,3,cream,'opacity=".6"'):
            e(71,167,19,17,bird?gold:paws)+e(70,170,9,7,bird?'#de7728':pink)+
            e(63,161,3,3,cream)+e(71,159,3,3,cream)+e(78,161,3,3,cream);
        const arm=p('M61 122C38 123 28 164 53 158Q68 154 73 125Z',paws)+e(51,149,8,6,bird?trim:pink)+
            [44,51,58].map(x=>e(x,139,2.6,3.3,bird?trim:pink)).join('');
        const eyes=pair(e(72,89,14,16,'#fffaf0')+e(74,88,12.7,15,ref('eye'))+
            e(75,90,9,11,'#151120')+e(70,82,4.8,5,'#fff')+e(79,94,2.4,2.4,'#fff')+
            line('M61 81Q70 67 83 79',brown,2.4));
        const cheeks=pair(e(56,103,10,5,pink,'opacity=".65"'));
        let face='';
        if(id===3)face=pair(e(70,86,22,25,trim,'transform="rotate(30 70 86)"'));
        if(id===6||id===4||bird)face=p('M100 81Q63 45 43 88Q41 122 100 126Q159 122 157 88Q137 45 100 81',white);
        if(id===6)face+=pair(p('M54 72Q77 59 92 89L64 117L67 104L52 106L57 96Z','#c05329')+e(72,60,9,4,cream,'transform="rotate(-20 72 60)"'));
        if(id===1)face+=e(71,82,25,30,'#ad532a')+p('M93 44Q101 76 84 94H117Q100 71 108 44',cream);
        if(id===0||id===7)face+=pair(p('M66 47L86 41L87 63ZM42 82L60 91L40 92ZM44 101L64 104L48 111Z',trim))+p('M91 38H109L100 62Z',trim);
        if(id===9)face+=pair(p('M50 69L78 66L54 60Z',cream)+e(60,106,3,3,trim));
        if(id===10)face+=p('M74 58Q61 20 106 36Q144 14 152 62Q120 62 111 47Q97 65 74 58',trim)+p('M86 47L100 6L114 47Z',gold)+line('M95 23L105 19M91 35L109 29','#d88a35',3);
        if(id===11)face+=p('M79 51Q68 37 81 24L90 35L101 9L110 34L123 21Q131 47 104 61Z',gold);
        const mouth=bird?p('M88 103Q100 95 112 103L100 116Z',gold):
            e(100,108,23,15,white)+p('M89 110Q101 114 111 110Q101 133 89 110',brown)+e(100,117,5.5,3.2,pink)+
            p('M92 103C89 97 111 97 108 103Q100 114 92 103',id===2?pink:brown)+e(97,101,3,1.5,'#ffffffaa');
        const hat=item===1?p('M58 47Q60 6 106 17Q136 20 139 47Z',mint)+e(91,44,46,7,mint)+star(96,31,.75):
            item===3?p('M74 47L66 17L86 29L100 7L115 29L134 17L127 47Z',gold)+e(100,35,6,7,mint):'';
        const specs=item===2?pair(e(72,88,21,18,'#153054af','stroke="#ffbc27" stroke-width="4"')+line('M55 86L67 75','#fff',2))+line('M93 86H107','#ffbc27',4):'';
        const tuft=bird||id===10?'':p('M78 42Q83 34 77 30L94 34L101 23L105 32Q116 26 126 29Q116 32 117 42Z',light);
        const head=pair(g('ear',ear()))+tuft+p('M100 36C42 36 23 92 52 114Q70 130 100 129Q130 130 148 114C177 92 158 36 100 36',fur)+
            face+cheeks+g('eyes',eyes)+g('closed',pair(line('M62 90Q73 99 84 90',brown,3.5)))+g('muzzle',mouth)+
            g('frown',line('M94 113Q100 107 106 113',brown,3))+specs+hat;
        const cape=stage>=2?p('M74 113Q36 137 32 173Q75 189 104 156L161 179L139 120Z',stage===3?gold:mint):'';
        const scale=[1.06,1,.93,.89][stage];
        return svg((stage===3?star(17,66,1)+star(184,86,1)+star(142,18,.9):'')+
            g('puppet',g('tail',tail)+cape+(wing?pair(g('wing',p('M72 145Q20 148 9 83L35 101L30 83L76 114Z',stage===3?gold:id===10?white:fur))):'')+
            g('breath',e(100,135,44,standing?30:46,fur)+e(100,149,28,standing?13:29,white)+pair(g('foot',feet))+g('arm',arm)+g('flip',g('wave',arm),'translate(200 0) scale(-1 1)')+
            p('M58 108L142 108Q147 130 100 153Q55 134 58 108',item===0?'#ed385a':mint)+bolt+
            (stage>=1?pair(e(83,135,3,3,gold)):'')+
            g('scale',g('head',head),`translate(100 125) scale(${scale}) translate(-100 -125)`))));
    }
    root.PatiArt={draw};
})(this);
