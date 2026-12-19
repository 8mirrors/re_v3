(() => {
    const byId = id => document.getElementById(id);
    const dialog = byId('appearance');
    const wall = byId('wall');
    const mini = byId('mini');
    const motion = byId('motion');
    const themes = {
        dark: ['Бордо', '#151215', '#211b20', '#100f12', '#382930', '#a32146', '#ff96ae'],
        ocean: ['Океан', '#101c30', '#172943', '#0b1528', '#253d5c', '#2164ca', '#94caff'],
        iris: ['Ирис', '#211935', '#2c2145', '#171127', '#433562', '#7543be', '#d2adff'],
        light: ['Снег', '#f3f5fa', '#ffffff', '#e7edf5', '#ffffff', '#355abb', '#274ca3'],
        mint: ['Мята', '#edf9f5', '#f8fffc', '#d4eee4', '#ffffff', '#08745f', '#05654f'],
        peach: ['Персик', '#fff1e9', '#fffbf8', '#f9dfcf', '#ffffff', '#ae4930', '#95351c']
    };
    let theme = localStorage.getItem('chat-theme');
    if (!Object.hasOwn(themes, theme)) theme = 'dark';
    let pattern = localStorage.getItem('re-pattern');
    if (!['lines','dots'].includes(pattern)) pattern = 'plain';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    motion.checked = localStorage.getItem('re-motion') === null
        ? !reduced?.matches : localStorage.getItem('re-motion') === 'true';

    for (const [key, [title,, panel,,, accent]] of Object.entries(themes)) {
        const button = document.createElement('button');
        const swatch = document.createElement('i');
        swatch.style.background = 'linear-gradient(135deg,' + accent + ' 55%,' + panel + ' 55%)';
        button.append(swatch, title);
        button.dataset.theme = key;
        button.onclick = () => {
            theme = key;
            localStorage.setItem('chat-theme', key);
            apply();
        };
        byId('colors').append(button);
    }
    for (const button of dialog.querySelectorAll('[data-pattern]')) {
        button.onclick = () => {
            pattern = button.dataset.pattern;
            localStorage.setItem('re-pattern', pattern);
            apply();
        };
    }
    motion.onchange = () => {
        localStorage.setItem('re-motion', String(motion.checked));
        refresh();
    };
    function apply() {
        const [, bg, panel, base, surface, accent, highlight] = themes[theme];
        const light = ['light','mint','peach'].includes(theme);
        document.body.classList.toggle('light-theme', light);
        const variables = {
            bg, 'bg-panel':panel, 'bg-messages':base, 'sidebar-bg':panel, 'sidebar-hover':surface,
            burgundy:accent, 'burgundy-light':highlight, highlight,
            text:light?'#242431':'#f8f6ff', 'text-muted':light?'#525463':'#c6c3d2',
            border:light?'#20203820':'#ffffff21', 'border-light':light?'#20203840':'#ffffff40'
        };
        for (const [key, value] of Object.entries(variables)) document.body.style.setProperty('--'+key,value);
        document.querySelector('meta[name="theme-color"]').content = panel;
        document.body.dataset.pattern = pattern;
        motion.disabled = pattern === 'plain';
        for (const button of dialog.querySelectorAll('#main-style .options button')) {
            button.setAttribute('aria-pressed',String(button.dataset.theme===theme || button.dataset.pattern===pattern));
        }
        refresh();
    }

    // Sample a smoothly changing height field and interpolate its contour crossings.
    function contours(ctx, width, height, time) {
        const step = Math.max(5, Math.ceil(Math.sqrt(width*height/21000)));
        const scale = Math.min(115,Math.max(42,width/6));
        const cols = Math.ceil(width/step)+1;
        let prev = new Float32Array(cols), row = new Float32Array(cols);
        ctx.beginPath();
        for (let y=0; y<height+step; y+=step) {
            const v = y/scale;
            const bend = .65*Math.sin(v*1.6+time);
            for (let i=0; i<cols; i++) {
                const x = i*step;
                const u = x/scale;
                row[i] = Math.sin(1.7*u+bend+time*.55) + Math.cos(1.95*v+.8*Math.sin(u*2-time))
                    + .42*Math.cos(2.8*u+2.25*v+time) + .24*Math.sin(3.1*v-u*2.7-time);
                if (!i || !y) continue;
                const a=prev[i-1], b=prev[i], c=row[i], d=row[i-1];
                const max = Math.max(a,b,c,d);
                for (let z=Math.ceil(Math.min(a,b,c,d)*2)/2; z<max; z+=.5) {
                    let start=true;
                    function point(px,py) {
                        if (start) ctx.moveTo(px,py);
                        else ctx.lineTo(px,py);
                        start=!start;
                    }
                    if ((a>z)!==(b>z)) point(x-step+step*(z-a)/(b-a),y-step);
                    if ((b>z)!==(c>z)) point(x,y-step+step*(z-b)/(c-b));
                    if ((c>z)!==(d>z)) point(x-step+step*(z-d)/(c-d),y);
                    if ((d>z)!==(a>z)) point(x-step,y-step+step*(z-a)/(d-a));
                }
            }
            const swap=prev; prev=row; row=swap;
        }
        ctx.strokeStyle='rgba(215,220,235,.26)';
        ctx.lineWidth=1.15;
        ctx.stroke();
    }
    function dots(ctx,width,height,time) {
        const spacing=Math.max(9,Math.ceil(Math.sqrt(width*height/16000)));
        ctx.fillStyle='#e2e5f1';
        for(let y=4;y<height;y+=spacing) {
            const wave=1.3*Math.sin(y/90+time);
            for(let x=4;x<width;x+=spacing) {
                const light=(1+Math.cos(x/92+wave-time*1.8))*(1+Math.sin(y/86-x/140+time))/4;
                ctx.globalAlpha=.09+.46*light;
                const size=1.6+1.6*light;
                ctx.fillRect(x-size/2,y-size/2,size,size);
            }
        }
        ctx.globalAlpha=1;
    }
    let frame, last=0;
    function draw(now) {
        if (document.hidden || pattern==='plain') return;
        const canvas=dialog.open?mini:wall;
        const w=canvas.clientWidth, h=canvas.clientHeight;
        if(!w || !h) return;
        const ctx=canvas.getContext('2d');
        if(!ctx) return;
        const ratio=Math.min(2,window.devicePixelRatio||1);
        if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
            canvas.width=Math.round(w*ratio);
            canvas.height=Math.round(h*ratio);
        }
        ctx.setTransform(ratio,0,0,ratio,0,0);
        ctx.clearRect(0,0,w,h);
        const time=motion.checked?now*.00032:1;
        if(pattern==='lines') contours(ctx,w,h,time);
        else dots(ctx,w,h,time);
        last=now;
        if(motion.checked) frame=requestAnimationFrame(tick);
    }
    function tick(now) {
        if(now-last>=50) draw(now);
        else frame=requestAnimationFrame(tick);
    }
    function refresh() {
        cancelAnimationFrame(frame);
        wall.hidden=mini.hidden=pattern==='plain';
        if(pattern!=='plain') draw(performance.now());
    }
    for(const id of ['theme-toggle-auth','theme-toggle-chat','appearance-open']) {
        byId(id).onclick=()=>{dialog.showModal();refresh()};
    }
    byId('done').onclick=()=>dialog.close();
    dialog.onclose=refresh;
    document.addEventListener('visibilitychange',refresh);
    if(window.ResizeObserver) {
        const observer=new ResizeObserver(refresh);
        observer.observe(wall);
        observer.observe(mini);
    }
    apply();
})();
