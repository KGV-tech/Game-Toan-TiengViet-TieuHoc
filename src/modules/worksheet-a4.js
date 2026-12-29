// Print from the same, already measured sheets that the teacher sees.
window.openWorksheetA4 = function (exam, markup) {
    const win = window.open('', '_blank');
    if (!win) return alert('Hãy cho phép cửa sổ bật lên để xem trước phiếu A4.');
    const doc = win.document;
    const $ = id => doc.getElementById(id);
    const headers = window.WorksheetDocument.headerTemplates;
    const groups = {
        'Khoảng cách': {
            gap:['Giữa câu tối thiểu (mm)',2,15,3], part:['Giữa các ý (mm)',1,8,1],
            line:['Giãn dòng',1,2,1.2,0.1], lead:['Sau câu dẫn (mm)',0,8,1],
            gutter:['Khoảng cách cột (mm)',2,15,5]
        },
        'Chữ và chỗ viết': {
            font:['Nội dung (pt)',11,16,11], heading:['Câu dẫn (pt)',12,18,12],
            title:['Tên phiếu (pt)',14,26,17], blank:['Ô trả lời (mm)',15,80,18],
            lines:['Dòng kẻ thêm mỗi câu',0,10,0], rule:['Cách dòng kẻ (mm)',5,12,8]
        },
        'Lề giấy (mm)': {
            top:['Trên',8,30,10], bottom:['Dưới',8,30,10], left:['Trái',8,30,12], right:['Phải',8,30,12]
        }
    };
    const alignment = (id,label) => `<label>${label}<select id="${id}">
        <option value="left">Trái</option><option value="center" selected>Giữa</option>
        <option value="right">Phải</option></select></label>`;
    const field = ([id,[label,min,max,value,step=1]]) =>
        `<label>${label}<input id="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
    const styles = Array.from(document.styleSheets).find(s=>s.href?.includes('/src/style.css'));
    const base = Array.from(styles.cssRules).filter(r=>r.selectorText?.startsWith('.exam-print')).map(r=>r.cssText).join('\n');
    doc.open();
    doc.write(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <style>${base}</style>
        <body><nav><strong>Dàn trang A4</strong><output id="status" aria-live="polite">Đang đo trang…</output>
        <button id="send" disabled>In / Lưu PDF</button><button id="close">Đóng</button></nav>
        <div id="workspace"><div id="desk"><div id="print-document"></div></div>
        <form><label>Phương án<select id="mode"><option value="balance">Cân đối tự động</option><option value="compact">Tiết kiệm giấy</option><option value="write">Thêm chỗ làm bài</option></select></label>
        ${field(['limit',['Tối đa câu/trang · 0 = tự động',0,100,0]])}
        <label><input type="checkbox" id="spread" checked> Giãn đều khoảng trống</label>
        <label><input type="checkbox" id="borderless" aria-describedby="edgeHint"> In tràn lề (0 mm)</label>
        <small id="edgeHint" hidden>Chọn lề “Không” khi in. Máy in cần hỗ trợ in tràn lề A4 để không cắt mép.</small>
        <details open><summary>Ảnh tiêu đề</summary><div id="gallery">
        <button type="button" data-art="none">Không ảnh</button>
        ${headers.map(h=>`<button type="button" data-art="${h.id}" title="${h.label}"><img src="" alt="${h.label}"></button>`).join('')}</div>
        ${field(['banner',['Cao tối đa (mm)',10,55,24]])}
        ${alignment('artAlign','Căn ảnh tiêu đề')}
        <label><input type="checkbox" id="behind"> Ảnh sau chữ (giữ nguyên màu)</label>
        ${alignment('titleAlign','Căn tên phiếu')}
        ${alignment('metaAlign','Căn môn và lớp')}
        <label><input type="checkbox" id="repeat"> Lặp ảnh trên mỗi trang</label></details>
        ${Object.entries(groups).map(([title,items],i)=>`<details ${i?'':'open'}><summary>${title}</summary>${Object.entries(items).map(field).join('')}</details>`).join('')}
        <details><summary>Cột và phần đầu, cuối trang</summary>
        <label>Cột câu con<select id="cols"><option value="">Tự động</option><option>1</option><option>2</option></select></label>
        <label>Cột lựa chọn<select id="opts"><option value="">Tự động</option><option>1</option><option>2</option><option>4</option></select></label>
        <label><input id="student" type="checkbox" checked> Họ tên và ngày làm bài</label>
        <label><input id="meta" type="checkbox" checked> Môn và lớp</label>
        <label><input id="numbers" type="checkbox" checked> Đánh số trang</label>
        <label><input id="mono" type="checkbox"> In thang xám</label></details>
        <button type="button" id="save">Lưu trên máy</button>
        <button type="reset">Khôi phục mặc định</button>
        <p id="saved" role="status"></p>
        <p>Chọn A4 dọc, tỷ lệ 100%, lề không và tắt đầu chân trang của trình duyệt.</p></form></div>
        <template id="original">${markup}</template></body></html>`);
    doc.close();
    doc.title = exam.name || 'Phiếu học tập';
    const form = doc.querySelector('form');
    const paper = $('print-document');
    let art = 'school';
    const storageKey = 'worksheet-a4:v1:'+String(exam.id || exam.name);
    const fields = [...form.querySelectorAll('input,select')];
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved) {
            if (saved.art==='none'||headers.some(h=>h.id===saved.art)) art=saved.art;
            for (const el of fields) {
                const v=saved[el.id];
                if (el.type==='checkbox') el.checked=v===true;
                else if (typeof v==='string') {
                    const old=el.value;
                    el.value=v;
                    if (!el.value || !el.validity.valid) el.value=old;
                }
            }
        }
    } catch { $('saved').textContent='Không đọc được thiết lập đã lưu.'; }
    $('save').onclick=()=>{
        if (!form.reportValidity()) return;
        const settings={art};
        for (const field of fields) settings[field.id]=field.type==='checkbox'?field.checked:field.value;
        try {
            localStorage.setItem(storageKey,JSON.stringify(settings));
            $('saved').textContent='Đã lưu cho phiếu này trên trình duyệt này.';
        } catch { $('saved').textContent='Trình duyệt không cho phép lưu thiết lập.'; }
    };
    $('close').onclick = ()=>win.close();
    $('send').onclick = ()=>win.print();
    form.onsubmit = e=>e.preventDefault();
    function scale() {
        paper.style.zoom = Math.min(1, ($('desk').clientWidth-32)/794);
    }
    win.addEventListener('resize',scale);
    let revision = 0;
    async function layout() {
        const version = ++revision;
        const status = $('status');
        $('send').disabled = true;
        const borderless = $('borderless').checked;
        $('edgeHint').hidden = !borderless;
        for (const id of Object.keys(groups['Lề giấy (mm)'])) $(id).disabled = borderless;
        if (!form.checkValidity()) {
            status.textContent = 'Kiểm tra giá trị ngoài giới hạn.';
            return;
        }
        $('saved').textContent='';
        const n = id=>Number($(id).value);
        paper.style.zoom = 1;
        for (const input of form.querySelectorAll('input[type=number]')) {
            const unit = ['font','heading','title'].includes(input.id)?'pt':input.id==='line'?'':'mm';
            paper.style.setProperty('--'+input.id,input.disabled ? '0mm' : input.value+unit);
        }
        paper.style.filter = $('mono').checked?'grayscale(1)':'';
        for (const b of form.querySelectorAll('[data-art]')) b.setAttribute('aria-pressed',b.dataset.art===art);
        const source = $('original').content.cloneNode(true);
        const head = source.querySelector('header');
        head.style.textAlign = $('titleAlign').value;
        head.querySelector('.exam-print__meta').style.justifyContent =
            {left:'flex-start',center:'center',right:'flex-end'}[$('metaAlign').value];
        const behind = $('behind').checked;
        if (!$('student').checked) head.querySelector('.exam-print__student-fields').remove();
        if (!$('meta').checked) head.querySelector('.exam-print__meta').remove();
        const qs = [...source.querySelectorAll('.exam-print__question')];
        if (!qs.length) { status.textContent='Phiếu chưa có câu hỏi.'; return; }
        for (const [id,selector] of [['cols','.exam-print__parts'],['opts','.exam-print__generic-options,.exam-print__subquestion-options']]) {
            if ($(id).value) for (const el of source.querySelectorAll(selector))
                el.style.gridTemplateColumns='repeat('+n(id)+',minmax(0,1fr))';
        }
        for (const q of qs) for (let j=0;j<n('lines');j++) q.append(doc.createElement('hr'));
        paper.replaceChildren();
        function sheet(first) {
            const page = doc.createElement('section');
            page.className='sheet exam-print';
            if (art!=='none' && (first || $('repeat').checked)) {
                const img = form.querySelector('[data-art="'+art+'"] img').cloneNode();
                img.style.objectPosition = $('artAlign').value+' center';
                if (behind && first) img.classList.add('behind');
                page.append(img);
            }
            if (first) page.append(head);
            const body = doc.createElement('main');
            page.append(body);
            if ($('numbers').checked) page.append(doc.createElement('footer'));
            paper.append(page);
            return body;
        }
        const first = sheet(true);
        first.append(...qs);
        try { await Promise.all([...paper.querySelectorAll('img')].map(img=>img.decode())); }
        catch { if(version===revision) status.textContent='Ảnh lỗi. Chọn ảnh khác hoặc Không ảnh.'; return; }
        if (version!==revision) return;
        // Find the fewest pages, then minimize uneven question counts and unused area.
        const mm = 96/25.4;
        const gap = n('gap')*mm;
        const overlay = paper.querySelector('img.behind');
        if (overlay) {
            const boundary = head.querySelector('.exam-print__student-fields') || head;
            const edge = boundary === head ? head.getBoundingClientRect().bottom : boundary.getBoundingClientRect().top;
            overlay.style.maxHeight = Math.max(1,edge-overlay.getBoundingClientRect().top-2)+'px';
            overlay.style.objectPosition = $('artAlign').value+' top';
        }
        const capacity = first.getBoundingClientRect().height-2;
        const probe = sheet(false);
        const rest = probe.getBoundingClientRect().height-2;
        probe.parentElement.remove();
        const heights = qs.map(q=>q.getBoundingClientRect().height);
        const best = [{pages:0,cost:0}];
        for (let i=0;i<qs.length;i++) {
            if (!best[i]) break;
            let space=i?rest:capacity;
            for (let j=i;j<qs.length && j-i<(n('limit')||qs.length);j++) {
                space-=heights[j]+(j===i?0:gap);
                if (space<0) break;
                const pages=best[i].pages+1;
                const cost=best[i].cost+($('mode').value==='compact'?0:
                    (j-i+1)**2+(space/rest)**2);
                const prev=best[j+1];
                if (!prev || pages<prev.pages || (pages===prev.pages && cost<prev.cost))
                    best[j+1]={pages,cost,start:i};
            }
        }
        if (!best[qs.length]) {
            status.textContent='Câu quá cao. Giảm dòng kẻ, cỡ chữ hoặc chiều cao ảnh.';
            scale();
            return;
        }
        const chunks=[];
        for (let end=qs.length;end;end=best[end].start) chunks.unshift(qs.slice(best[end].start,end));
        first.replaceChildren();
        const bodies=chunks.map((chunk,i)=>{
            const body=i?sheet(false):first;
            body.append(...chunk);
            const footer=body.parentElement.querySelector('footer');
            if (footer) footer.textContent='Trang '+(i+1)+' / '+chunks.length;
            if ($('spread').checked && chunk.length>1) {
                const extra=body.getBoundingClientRect().height-chunk.reduce((h,q)=>h+q.getBoundingClientRect().height,0);
                body.style.rowGap=Math.min(22*mm,(extra-2)/(chunk.length-1))+'px';
            }
            return body;
        });
        const overflow=bodies.some(b=>b.scrollHeight>b.clientHeight+1 || b.parentElement.scrollWidth>b.parentElement.clientWidth+1);
        status.textContent=overflow?'Tràn trang. Giảm số cột hoặc cỡ chữ.':
            chunks.length+' trang · '+chunks.map(c=>c.length).join(' + ')+' câu';
        $('send').disabled=overflow;
        scale();
    }
    form.oninput = e=>{
        if(e.target.id==='mode') {
            const mode=e.target.value;
            $('spread').checked=mode!=='compact';
            $('gap').value=mode==='compact'?2:3;
            $('lines').value=mode==='write'?2:0;
        }
        layout();
    };
    $('gallery').onclick=e=>{
        const b=e.target.closest('button');
        if(b){art=b.dataset.art;layout();}
    };
    form.onreset=()=>{art='school';win.setTimeout(layout,0);};
    async function prepare() {
        const response=await fetch('./src/worksheet-a4.css');
        if (!response.ok) throw Error('CSS');
        const css=doc.createElement('style');
        css.textContent=await response.text();
        doc.head.append(css);
        await Promise.allSettled(headers.map(async h=>{
            const img=form.querySelector('[data-art="'+h.id+'"] img');
            const res=await fetch(h.src);
            if (!res.ok) return;
            const awaitedBlob=await res.blob();
            const reader=new FileReader();
            await new Promise((resolve,reject)=>{
                reader.onload=()=>{img.src=reader.result;resolve();};
                reader.onerror=reject;
                reader.readAsDataURL(awaitedBlob);
            });
        }));
        for (const b of form.querySelectorAll('[data-art]')) {
            if (b.querySelector('img') && !b.querySelector('img').getAttribute('src')) {
                b.disabled=true;
                b.textContent='Ảnh không tải được';
                if (art===b.dataset.art) art='none';
            }
        }
        await layout();
    }
    prepare().catch(err=>{
        console.error(err);
        $('status').textContent='Không tải được định dạng A4. Vui lòng mở lại.';
    });
};

