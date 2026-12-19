(() => {
    const get = id => document.getElementById(id);
    const dialog = get('appearance');
    const storageKey = 're-bubbles-v1';
    const corners = ['tl','tr','br','bl'];
    const shapes = [[18,18,6,18], [26,26,26,26], [5,5,5,5]];
    const defaults = {font:16, tl:18, tr:18, br:6, bl:18};
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    const controls = {};
    const presetButtons = get('shapes').querySelectorAll('button');

    function update() {
        const values = {};
        const list = get('messages');
        const atEnd = list.scrollHeight - list.clientHeight - list.scrollTop < 30;
        for (const [key, input] of Object.entries(controls)) {
            const value = input.valueAsNumber;
            values[key] = value;
            input.previousElementSibling.textContent = value + ' px';
            document.body.style.setProperty('--bubble-' + key, value + 'px');
        }
        presetButtons.forEach((button, index) => {
            const active = corners.every((key, i) => values[key] === shapes[index][i]);
            button.setAttribute('aria-pressed',String(active));
        });
        if (atEnd) list.scrollTop = list.scrollHeight;
        localStorage.setItem(storageKey, JSON.stringify(values));
    }

    function slider(key, title, min, max) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'range';
        input.min = min;
        input.max = max;
        input.value = saved?.[key] ?? defaults[key];
        input.setAttribute('aria-label', title);
        input.oninput = update;
        controls[key] = input;
        label.append(title, document.createElement('output'), input);
        get(key === 'font' ? 'size-controls' : 'corner-controls').append(label);
    }
    slider('font','Размер шрифта',12,24);
    slider('tl','Слева сверху',0,28);
    slider('tr','Справа сверху',0,28);
    slider('bl','Слева снизу',0,28);
    slider('br','Справа снизу',0,28);
    presetButtons.forEach((button, index) => {
        button.onclick = () => {
            corners.forEach((key,i) => controls[key].value = shapes[index][i]);
            update();
        };
    });
    get('reset-bubbles').onclick = () => {
        for (const key of Object.keys(defaults)) controls[key].value = defaults[key];
        update();
    };
    function showBubbles(open) {
        get('main-style').hidden = open;
        get('bubble-style').hidden = !open;
        get('back-style').hidden = !open;
        get('appearance-title').textContent = open ? 'Сообщения' : 'Оформление';
        dialog.scrollTop = 0;
        if (dialog.open) get(open?'back-style':'open-bubbles').focus({preventScroll:true});
    }
    get('open-bubbles').onclick = () => showBubbles(true);
    get('back-style').onclick = () => showBubbles(false);
    dialog.addEventListener('close', () => showBubbles(false));
    update();
})();
