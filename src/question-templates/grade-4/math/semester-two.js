(function (root) {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const int = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const reviews = {
    48: [38,39,40,41,42,43,44,45,46,47], 52: [49,50,51], 59: [53,54,55,56,57,58],
    62: [60,61], 66: [63,64,65], 68: [38,39,41,43,44,46,47],
    69: [53,54,55,56,57,58], 70: [60,61,63,64], 72: [49,50,51],
    73: [67,68,69,70,71,72]
  };
  function gcd(a,b) { return b ? gcd(b,a%b) : a; }
  function fraction(a,b) {
    const g = gcd(a,b);
    return b === g ? String(a/g) : (a/g) + '/' + (b/g);
  }
  function exercise(n) {
    if (reviews[n]) return exercise(pick(reviews[n]));
    const a = int(102,8999), b = int(2,9), c = int(11,89), k = pick([10,100,1000]);
    const d = int(4,18), x = int(1,d-1), y = int(1,d-1), z = int(2,9);
    const part = (q,num,den) => [q, num, den];
    switch (n) {
      case 38: return [a+' × '+b+' = ?', a*b];
      case 39: return [a*b+' : '+b+' = ?', a];
      case 40: return [b+' × ('+c+' × '+z+') = ('+z+' × '+b+') × □. Số nào thay ô vuông?', c];
      case 41: return pick([[a+' × '+k+' = ?',a*k],[a*k+' : '+k+' = ?',a]]);
      case 42: return [c+' × ('+d+' + '+b+') = '+c+' × '+d+' + □. Tìm giá trị ô vuông.',c*b];
      case 43: return [a+' × '+c+' = ?',a*c];
      case 44: return [a*c+' : '+c+' = ?',a];
      case 45: return ['Làm tròn '+a+' đến hàng chục rồi nhân với '+b+'. Kết quả ước lượng là bao nhiêu?',Math.round(a/10)*10*b];
      case 46: return ['Tìm trung bình cộng của '+(c-b)+', '+(c+z)+' và '+(c+b-z)+'.',c];
      case 47: return [b+' hộp như nhau có tất cả '+b*d+' bút. Hỏi '+c+' hộp như thế có bao nhiêu bút?',c*d];
      case 49: return ['Số sách mượn trong bốn ngày là '+[c,d,b,c+z].join(', ')+'. Ngày nhiều nhất mượn bao nhiêu quyển?',Math.max(c+z,d)];
      case 50: return ['Biểu đồ cột số cây trồng của ba tổ (mỗi █ là '+d+' cây).<br>Tổ 1: '+'█'.repeat(b)+'<br>Tổ 2: '+'█'.repeat(z)+'<br>Tổ 3: '+'█'.repeat(x%8+1)+'<br>Hai tổ đầu trồng tổng cộng bao nhiêu cây?',(b+z)*d];
      case 51: return ['Trong '+c+' lần tung đồng xu có '+Math.min(d,c-1)+' lần xuất hiện mặt sấp. Mặt ngửa xuất hiện bao nhiêu lần?',c-Math.min(d,c-1)];
      case 53: return part('Một tấm bìa chia thành '+d+' phần bằng nhau, tô màu '+x+' phần. Phân số nào bằng phần đã tô?',x,d);
      case 54: return part('Chia đều '+x+' chiếc bánh như nhau cho '+d+' bạn. Mỗi bạn được bao nhiêu chiếc bánh?',x,d);
      case 55: return [x+'/'+d+' = □/'+d*b+'. Tìm tử số còn thiếu.',x*b];
      case 56: return part('Rút gọn '+x*b+'/'+d*b+' về dạng tối giản.',x,d);
      case 57: return ['Quy đồng '+x+'/'+d+' và 1/'+d*z+' với mẫu chung '+d*z+'. Tử số mới của phân số thứ nhất là bao nhiêu?',x*z];
      case 58: return ['Chọn dấu thích hợp giữa '+x+'/'+d+' và '+y+'/'+d+'.',x===y?'=':x>y?'>':'<',null,['<','=','>']];
      case 60: return part(x+'/'+d+' + '+y+'/'+d*z+' = ?',x*z+y,d*z);
      case 61: return part(x+'/'+d+' − '+y+'/'+d*y*z+' = ?',x*z-1,d*z);
      case 63: return part(x+'/'+d+' × '+y+'/'+c+' = ?',x*y,d*c);
      case 64: return part(x+'/'+d+' : '+y+'/'+c+' = ?',x*c,d*y);
      case 65: return [x+'/'+d+' của '+d*c+' là bao nhiêu?',x*c];
      case 67: return ['Chữ số hàng nghìn của '+(a*100+c)+' là số nào?',Math.floor(a/10)%10,null,['0','1','2','3','4','5','6','7','8','9']];
      case 71: return pick([['Hình chữ nhật dài '+c+' cm, rộng '+b+' cm. Diện tích bằng bao nhiêu cm²?',c*b],['Đổi '+c+' m '+d+' cm thành xăng-ti-mét.',100*c+d]]);
      default: throw Error('Bài không hợp lệ');
    }
  }

  function getDefaultTemplates() {
    return root.app.constants.lessonCatalog[4].math.hk2.flatMap(group => group.lessons.map(({id,label}) => ({
      id, lesson:id, name:label, topic:group.topic, semester:'Học kỳ 2', subject:'Toán', classlevel:'Lớp 4',
      generator_key:id, question_type:'Trắc nghiệm', config:{}, prompt_template:'{question}', is_active:true
    })));
  }
  function generateQuestion(key) {
    const [q,value,den,choices] = exercise(Number(key.split('-b').pop()));
    const format = num => den ? fraction(num,den) : String(num);
    const ans = format(value);
    const alternatives = choices || [-2,-1,1,2,3,4].map(offset => value+offset).filter(num => num>0).map(format);
    const remaining = alternatives.filter(option => option !== ans);
    const options = [ans];
    while (remaining.length && options.length<4) {
      const option = pick(remaining);
      remaining.splice(remaining.indexOf(option),1);
      options.splice(int(0,options.length),0,option);
    }
    return { q, ans, options, type:'Trắc nghiệm', templateId:key, lesson:key,
      answerMode:'single', partAnswerCounts:[1] };
  }
  function appendCatalog(box, filters) {
    const items = getDefaultTemplates().filter(item =>
      ['classlevel','subject','semester','topic','lesson'].every(field => !filters[field] || filters[field] === item[field]));
    if (!items.length) return;
    const section = document.createElement('section');
    section.className = 'template-selection-library';
    section.innerHTML = '<h3>Toán lớp 4 · Học kỳ 2</h3><label>Bài học <select class="form-input" id="math-hk2-lesson"></select></label> <button type="button" class="btn btn-primary" id="math-hk2-sample">Sinh câu mẫu</button><p role="status" id="math-hk2-example"></p>';
    const select = section.querySelector('select');
    items.forEach(item => select.add(new Option(item.name,item.lesson)));
    const output = section.querySelector('p');
    select.onchange = () => { output.textContent = ''; };
    section.querySelector('button').onclick = () => {
      const question = generateQuestion(select.value);
      output.textContent = question.q.replaceAll('<br>', ' · ') + ' — ' + question.options.join(' | ') + ' — Đáp án: ' + question.ans;
    };
    box.append(section);
  }
  root.Grade4MathHK2 = { getDefaultTemplates, generateQuestion, appendCatalog,
    templateIds:Array.from({length:36},(_,i)=>'g4-math-hk2-b'+(38+i)) };
})(globalThis);
