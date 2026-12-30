;(function(root, factory) {
    const node = typeof module !== 'undefined' && module.exports;
    const bank = factory(node ? require('./shared') : root.Grade4MathTemplateShared);
    if (node) module.exports = bank;
    else Object.assign(root.Grade4MathTemplateGenerators, bank);
})(globalThis, function({randomInt, shuffle, formatNumber:f, createFourPartMultipleChoiceQuestion}) {
const topics = ['1. Ôn tập và bổ sung','2. Góc và đơn vị đo góc','3. Số có nhiều chữ số',
    '4. Một số đơn vị đo Đại lượng','5. Phép cộng và phép trừ',
    '6. Đường thẳng vuông góc. Đường thẳng song song','7. Ôn tập Học kì 1'];
const reviews = {
    6:[1,2,3,4,5], 9:[7,8], 16:[10,11,12,13,14,15], 21:[17,18,19,20],
    26:[22,23,24,25], 32:[27,28,29,30,31], 33:[10,11,12,13,14,15],
    34:[22,23,24,25], 35:[7,8,27,28,29,30,31], 36:[17,18,19,20]
};
const tasks = {
    1: [
        ['Số liền trước', ({c,x}) => [`Trước ${f(x)} là ___`, x-1]],
        ['Số liền sau', ({x}) => [`Sau ${f(x)} là ___`, x+1]],
        ['Tách hàng nghìn', ({c,x,n}) => [`${f(x)} có chữ số hàng nghìn là ___`, Math.floor(x/1000)]],
        ['Giá trị hàng trăm', ({c,x,m}) => [`Trong ${f(x)}, hàng trăm có giá trị ___`, Math.floor(x/100)%10*100]],
        ['Ghép số', ({a,b,c,m,n}) => [`${f(a)} nghìn, ${f(b)} trăm và ${f(c)} đơn vị là ___`, a*1000+b*100+c]],
        ['Làm tròn đến hàng chục', ({c,x,n}) => [`${f(x)} gần nhất với số tròn chục ___`, Math.round(x/10)*10]],
        ['Làm tròn đến hàng trăm', ({c,x,m,n}) => [`Làm tròn ${f(x)} được ___`, Math.round(x/100)*100]],
        ['Khoảng cách đến mười nghìn', ({c,x,m}) => [`${f(x)} thêm ___ thì được 10 000`, 10000-x]],
        ['Dãy tăng theo trăm', ({x}) => [`${f(x)}, ${f(x+100)}, ___, ${f(x+300)}`, x+200]],
        ['Số ở giữa', ({x}) => [`${f(x-1)}, ___, ${f(x+1)}`, x]],
    ],

    2: [
        ['Cộng trong phạm vi 100 000', ({a,x}) => [`${f(x)} + ${f(a)} = ___`, x+a]],
        ['Trừ trong phạm vi 100 000', ({a,x}) => [`${f(x)} − ${f(a)} = ___`, x-a]],
        ['Nhân với một chữ số', ({b,x}) => [`${f(x)} × ${f(b)} = ___`, x*b]],
        ['Chia hết', ({b,x}) => [`${f(x*b)} : ${f(b)} = ___`, x]],
        ['Tìm số bị trừ', ({a,x}) => [`___ − ${f(a)} = ${f(x)}`, x+a]],
        ['Tìm số trừ', ({a,x}) => [`${f(x)} − ___ = ${f(a)}`, x-a]],
        ['Tìm thừa số', ({b,x}) => [`${f(b)} × ___ = ${f(x*b)}`, x]],
        ['Tìm số bị chia', ({b,x}) => [`___ : ${f(b)} = ${f(x)}`, x*b]],
        ['Thứ tự phép tính', ({a,b,x}) => [`${f(x)} − ${f(a)} × ${f(b)} = ___`, x-a*b]],
        ['Tính trong ngoặc', ({a,b,x}) => [`(${f(x)} + ${f(a)}) × ${f(b)} = ___`, (x+a)*b]],
    ],

    3: [
        ['Chẵn liền sau số lẻ', ({x,n}) => [`Sau ${f(2*x+1)} là số chẵn ___`, 2*x+2]],
        ['Lẻ liền trước số chẵn', ({c,x}) => [`Trước ${f(2*x)} là số lẻ ___`, 2*x-1]],
        ['Đếm số chẵn', ({a,c,n}) => [`Từ 1 đến ${f(2*a+1)} có ___ số chẵn`, a]],
        ['Đếm số lẻ', ({a,c,n}) => [`Từ 1 đến ${f(2*a+1)} có ___ số lẻ`, a+1]],
        ['Tổng hai số chẵn liên tiếp', ({b,c,x,n}) => [`${f(2*x)} cộng số chẵn kế tiếp bằng ___`, 4*x+2]],
        ['Dãy lẻ giảm', ({x}) => [`${f(2*x+5)}, ${f(2*x+3)}, ___`, 2*x+1]],
        ['Ghép đôi', ({a,b,c,x,n}) => [`${f(2*x+1)} bạn ghép được tối đa ___ đôi`, x]],
        ['Tìm số chẵn lớn nhất', ({x,n}) => [`Số chẵn lớn nhất nhỏ hơn ${f(2*x)} là ___`, 2*x-2]],
        ['Tìm số lẻ nhỏ nhất', ({x,n}) => [`Số lẻ nhỏ nhất lớn hơn ${f(2*x+1)} là ___`, 2*x+3]],
        ['Hai số lẻ liên tiếp', ({a,b}) => [`Tổng là ${f(4*a)}, số bé là ___`, 2*a-1]],
    ],

    4: [
        ['Thay chữ vào tổng', ({a,b,m}) => [`Với m = ${f(a)}, m + ${f(b)} = ___`, a+b]],
        ['Thay chữ vào hiệu', ({a,b,n}) => [`Với n = ${f(a)}, n − ${f(b)} = ___`, a-b]],
        ['Giá trị tích', ({a,b}) => [`Với t = ${f(a)}, ${f(b)} × t = ___`, a*b]],
        ['Giá trị thương', ({a,b}) => [`Với k = ${f(a*b)}, k : ${f(b)} = ___`, a]],
        ['Biểu thức hai chữ', ({a,b,m,n}) => [`m = ${f(a)}, n = ${f(b)}. m + n × 2 = ___`, a+2*b]],
        ['Biểu thức ba chữ', ({a,b,c,m,n}) => [`m = ${f(a)}, n = ${f(b)}, p = ${f(c)}. m − n + p = ___`, a-b+c]],
        ['Chu vi theo cạnh', ({a,c}) => [`Hình vuông cạnh a = ${f(a)} cm có 4 × a = ___ cm`, 4*a]],
        ['Tính hiệu rồi nhân', ({a,b,c}) => [`a = ${f(a)}, b = ${f(b)}. (a − b) × ${f(c)} = ___`, (a-b)*c]],
        ['Chữ xuất hiện hai lần', ({a,b}) => [`a = ${f(a)}. a × ${f(b)} + a = ___`, a*b+a]],
        ['Tìm giá trị chữ', ({a,b,c,m}) => [`m × ${f(b)} + ${f(c)} = ${f(a*b+c)}. m = ___`, a]],
    ],

    5: [
        ['Sách còn lại', ({a,b,c,d,m,n}) => [`${f(b)} kệ mỗi kệ ${f(a)} sách, thêm ${f(d)} rồi cho mượn ${f(c)}. Còn ___ cuốn`, a*b+d-c]],
        ['Chia quà', ({a,b,c,m,n}) => [`${f(b)} hộp mỗi hộp ${f(a)} kẹo, thêm ${f(b*c)} kẹo rồi chia đều ${f(b)} bạn. Mỗi bạn ___ viên`, (a*b+b*c)/b]],
        ['Hai chuyến hàng', ({a,b,c,d,n}) => [`Chở ${f(a)} kg, chuyến sau gấp ${f(b)} lần. Bán ${f(d)} kg, còn ___ kg`, a+a*b-d]],
        ['Mua hai loại bút', ({a,b,c,d,n}) => [`${f(b)} bút giá ${f(a)} nghìn và ${f(c)} bút giá ${f(d)} nghìn hết ___ nghìn đồng`, a*b+c*d]],
        ['Tính tiền thừa', ({a,b,c,m,n}) => [`Có 1 000 nghìn, mua ${f(b)} vở giá ${f(a)} nghìn mỗi quyển và một bút ${f(c)} nghìn. Còn ___ nghìn`, 1000-a*b-c]],
        ['Chu vi vườn', ({a,b,m}) => [`Dài ${f(a)} m, rộng kém ${f(b)} m. Chu vi ___ m`, (a+a-b)*2]],
        ['Tổng số cây', ({a,b,c,d,n}) => [`Lớp A trồng ${f(a)} cây, B hơn A ${f(b)} cây, C trồng ${f(d)} cây. Tổng ___ cây`, a+a+b+d]],
        ['Quãng đường còn lại', ({a,b,x,m,n}) => [`Đường ${f(x)} m, đi ${f(a)} m rồi đi gấp ${f(b)} lần chặng đầu. Còn ___ m`, x-a-a*b]],
        ['Đóng thùng', ({a,b,c,d,m}) => [`${f(b)} thùng mỗi thùng ${f(a)} chai, vỡ ${f(c)} chai, bổ sung ${f(d)} chai. Có ___ chai`, a*b-c+d]],
        ['Số ghế trống', ({a,b,c,d,m,n}) => [`${f(a)} hàng mỗi hàng ${f(b)} ghế, ${f(c)} người lớn và ${f(d)} trẻ đã ngồi. Còn ___ ghế`, a*b-c-d]],
    ],

    7: [
        ['Ghép hai góc kề nhau', ({a,c,d,n}) => [`Hai phần ${f(a)}° và ${f(d)}° tạo góc ___°`, a+d]],
        ['Phần còn lại của góc vuông', ({a,b,c,n}) => [`Từ góc vuông bớt ${f(a)}° còn ___°`, 90-a]],
        ['Phần còn lại của góc bẹt', ({a,b,c,n}) => [`Từ góc bẹt bớt ${f(a)}° còn ___°`, 180-a]],
        ['Chia đôi góc', ({a,c}) => [`Góc ${f(2*a)}° chia đôi được ___°`, a]],
        ['Đọc thước đo góc', ({a,c,d}) => [`Hai tia ở vạch ${f(d)}° và ${f(a)}° cùng thang. Góc giữa chúng ___°`, a-d]],
        ['Kim đồng hồ', ({a,b,c}) => [`Lúc ${f(b)} giờ đúng, góc không quá 180° giữa hai kim là ___°`, 30*Math.min(b,12-b)]],
        ['Gấp đôi số đo', ({a,c}) => [`Gấp đôi ${f(a)}° được ___°`, 2*a]],
        ['Hiệu số đo', ({a,c,d,n}) => [`Góc ${f(a)}° lớn hơn góc ${f(d)}° là ___°`, a-d]],
        ['Ghép các phần bằng nhau', ({b,c,m,n}) => [`${f(b)} phần kề nhau mỗi phần ${f(c)}° tạo góc ___°`, b*c]],
        ['Kim phút dịch chuyển', ({d}) => [`Trong ${f(d-9)} phút kim phút quay ___°`, (d-9)*6]],
    ],

    8: [
        ['Góc nhọn lớn nhất dưới mốc', ({a,c,d,n}) => [`Góc nhọn có số đo nguyên lớn nhất dưới ${f(a)}° là ___°`, a-1]],
        ['Góc tù nhỏ nhất trên mốc', ({a,c,n}) => [`Góc tù có số đo nguyên nhỏ nhất trên ${f(90+a)}° là ___°`, 91+a]],
        ['Từ góc nhọn đến góc vuông', ({c,d,m}) => [`Tăng ${f(d)}° thêm ___° để được góc vuông`, 90-d]],
        ['Từ góc tù đến góc bẹt', ({b,c,d,n}) => [`Góc ${f(90+d)}° còn thiếu ___° để thành góc bẹt`, 90-d]],
        ['Tạo góc tù', ({a,c}) => [`Ghép góc vuông và góc ${f(a)}° được ___°`, 90+a]],
        ['Tạo góc nhọn', ({c,d}) => [`Bớt ${f(d)}° từ góc vuông được ___°`, 90-d]],
        ['Chia góc tù', ({c,d,n}) => [`Góc ${f(100+2*d)}° chia đôi cho góc nhọn ___°`, 50+d]],
        ['So sánh với góc vuông', ({a,c}) => [`Góc ${f(90+a)}° vượt góc vuông ___°`, a]],
        ['Chọn số đo góc nhọn', ({a,c,d,n}) => [`Trong ${f(a)}°, 90°, ${f(90+d)}°, 180° góc nhọn là ___°`, a]],
        ['Chọn số đo góc tù', ({a,c,d}) => [`Trong ${f(d)}°, 90°, ${f(90+a)}°, 180° góc tù là ___°`, 90+a]],
    ],

    10: [
        ['Ghép số sáu chữ số', ({a,d,n}) => [`${f(a*10)} nghìn và ${f(d)} đơn vị là ___`, a*10000+d]],
        ['Mốc một triệu', ({c,m}) => [`${f(m)} thêm ___ được 1 000 000`, 1000000-m]],
        ['Sáu chữ số liền trước', ({c,m}) => [`Ngay trước ${f(m)} là ___`, m-1]],
        ['Sáu chữ số liền sau', ({m}) => [`Ngay sau ${f(m)} là ___`, m+1]],
        ['Thêm một trăm nghìn', ({m}) => [`${f(m)} + 100 000 = ___`, m+100000]],
        ['Bớt một chục nghìn', ({m}) => [`${f(m)} − 10 000 = ___`, m-10000]],
        ['Tách phần nghìn', ({m,n}) => [`${f(m)} gồm ___ nghìn và ${f(m%1000)} đơn vị`, Math.floor(m/1000)]],
        ['Đổi chỗ hai nhóm', ({a,c,m}) => [`Đổi chỗ hai nhóm ba chữ số của ${f(m)} được ___`, (m%1000)*1000+Math.floor(m/1000)]],
        ['Dãy tròn nghìn', ({a}) => [`${f(a*10000)}, ${f(a*10000+1000)}, ___`, a*10000+2000]],
        ['Khoảng cách tới số bé nhất', ({b,c,m,n}) => [`${f(m)} hơn số bé nhất có sáu chữ số ___ đơn vị`, m-100000]],
    ],

    11: [
        ['Chữ số hàng triệu', ({a,n}) => [`Trong ${f(n)} là ___`, a%10]],
        ['Chữ số hàng chục triệu', ({a,n}) => [`Trong ${f(n)} là ___`, Math.floor(a/10)]],
        ['Lớp nghìn', ({m,n}) => [`Trong ${f(n)} lớp nghìn là ___`, Math.floor(m/1000)]],
        ['Lớp đơn vị', ({c,m,n}) => [`Trong ${f(n)} lớp đơn vị có giá trị ___`, m%1000]],
        ['Lớp triệu', ({a,n}) => [`Trong ${f(n)} lớp triệu là ___`, a]],
        ['Giá trị hàng trăm nghìn', ({m,n}) => [`Trong ${f(n)} là ___`, Math.floor(m/100000)*100000]],
        ['Giá trị hàng chục nghìn', ({m,n}) => [`Trong ${f(n)} là ___`, Math.floor(m/10000)%10*10000]],
        ['Giá trị lớp nghìn', ({m,n}) => [`Trong ${f(n)} là ___`, Math.floor(m/1000)*1000]],
        ['Bỏ lớp triệu', ({a,b,c,m,n}) => [`${f(n)} bớt ${f(a)} triệu còn ___`, m]],
        ['Viết theo lớp', ({a,b,d,n}) => [`${f(a)} triệu, ${f(d)} nghìn, ${f(b)} đơn vị là ___`, a*1000000+d*1000+b]],
    ],

    12: [
        ['Tạo số đến lớp triệu', ({a,c,m,n}) => [`${f(a)} triệu cộng ${f(m)} là ___`, n]],
        ['Thêm một triệu', ({n}) => [`${f(n)} + 1 000 000 = ___`, n+1000000]],
        ['Bớt một triệu', ({n}) => [`${f(n)} − 1 000 000 = ___`, n-1000000]],
        ['Tìm triệu tròn tiếp theo', ({a,n}) => [`Số tròn triệu nhỏ nhất lớn hơn ${f(n)} là ___`, (a+1)*1000000]],
        ['Tìm triệu tròn phía trước', ({a,d,n}) => [`Số tròn triệu lớn nhất dưới ${f(n)} là ___`, a*1000000]],
        ['Đổi triệu ra nghìn', ({a,n}) => [`${f(a)} triệu = ___ nghìn`, a*1000]],
        ['Đổi chục triệu', ({b,c,d}) => [`${f(b)} chục triệu và ${f(d)} triệu là ___ triệu`, 10*b+d]],
        ['Dãy cách một triệu', ({n}) => [`${f(n)}, ___, ${f(n+2000000)}`, n+1000000]],
        ['Tính dân số', ({d,x,n}) => [`${f(n)} dân tăng ${f(x)} người thành ___ người`, n+x]],
        ['Bổ sung đến trăm triệu', ({c,m,n}) => [`${f(n)} thêm ___ để được 100 000 000`, 100000000-n]],
    ],

    13: [
        ['Tròn trăm nghìn', ({c,m,n}) => [`Làm tròn ${f(m)} được ___`, Math.round(m/100000)*100000]],
        ['Làm tròn số có lớp triệu', ({c,m,n}) => [`Làm tròn ${f(n)} đến trăm nghìn được ___`, Math.round(n/100000)*100000]],
        ['Làm tròn tại điểm giữa', ({a,m,n}) => [`${f(a*100000+50000)} đến trăm nghìn là ___`, (a+1)*100000]],
        ['Cận dưới làm tròn', ({a,c,m,n}) => [`Số nhỏ nhất làm tròn đến trăm nghìn được ${f(a*100000)} là ___`, a*100000-50000]],
        ['Cận trên làm tròn', ({a,c,m,n}) => [`Số lớn nhất làm tròn đến trăm nghìn được ${f(a*100000)} là ___`, a*100000+49999]],
        ['Khoảng cách làm tròn', ({c,m,n}) => [`${f(m)} cách số tròn trăm nghìn gần nhất ___ đơn vị`, Math.abs(m-Math.round(m/100000)*100000)]],
        ['Ước lượng tổng', ({c,m,n}) => [`Làm tròn từng số đến trăm nghìn rồi cộng ${f(m)} và ${f(n)} được ___`, (Math.round(m/100000)+Math.round(n/100000))*100000]],
        ['Làm tròn chục nghìn', ({c,m,n}) => [`${f(m)} đến chục nghìn là ___`, Math.round(m/10000)*10000]],
        ['Làm tròn nghìn', ({m,n}) => [`${f(m)} đến nghìn là ___`, Math.round(m/1000)*1000]],
        ['Ước lượng khách', ({a,d,m,n}) => [`${f(a*100000+d*1000)} khách làm tròn đến trăm nghìn là ___ khách`, a*100000]],
    ],

    14: [
        ['Số lớn nhất', ({b,d,m}) => [`Trong ${f(m)}, ${f(m+b)}, ${f(m-d)} là ___`, m+b]],
        ['Số nhỏ nhất', ({a,b,n}) => [`Trong ${f(n)}, ${f(n+a)}, ${f(n-b)} là ___`, n-b]],
        ['Xếp tăng dần', ({b,d,m,n}) => [`Xếp ${f(m+d)}, ${f(m-b)}, ${f(m)} tăng dần, số thứ hai là ___`, m]],
        ['Xếp giảm dần', ({a,d,m,n}) => [`Xếp ${f(n)}, ${f(n-d)}, ${f(n+a)} giảm dần, số đầu là ___`, n+a]],
        ['So sánh dân số', ({c,d,x,m,n}) => [`Hai xã có ${f(m)} và ${f(m+x)} dân. Chênh ___ người`, x]],
        ['So sánh số tròn triệu', ({a,n}) => [`Giữa ${f(a)} triệu và ${f(n)}, số lớn hơn là ___`, n]],
        ['Điền số nhỏ nhất', ({d,m}) => [`${f(m)} < ___ < ${f(m+d)}`, m+1]],
        ['Điền số lớn nhất', ({d,n}) => [`${f(n)} < ___ < ${f(n+d)}`, n+d-1]],
        ['Đếm số ở giữa', ({a,b,m,n}) => [`Có ___ số tự nhiên lớn hơn ${f(m)} và bé hơn ${f(m+a)}`, a-1]],
        ['So sánh tổng', ({a,d,m,n}) => [`Số lớn hơn trong ${f(m)} + ${f(d)} và ${f(m)} + ${f(a)} là ___`, m+a]],
    ],

    15: [
        ['Liền trước số tự nhiên', ({c,n}) => [`${f(n)} có số liền trước ___`, n-1]],
        ['Liền sau số tự nhiên', ({c,n}) => [`${f(n)} có số liền sau ___`, n+1]],
        ['Số thứ ba liên tiếp', ({m}) => [`${f(m)}, ${f(m+1)}, ___`, m+2]],
        ['Dãy tự nhiên giảm', ({m}) => [`${f(m)}, ___, ${f(m-2)}`, m-1]],
        ['Đếm từ không', ({c,x,n}) => [`Từ 0 đến ${f(x)} có ___ số tự nhiên`, x+1]],
        ['Đếm cả hai đầu', ({a,c,x,n}) => [`Từ ${f(x)} đến ${f(x+a)} có ___ số tự nhiên`, a+1]],
        ['Đếm không kể hai đầu', ({a,c,d,x,n}) => [`Giữa ${f(x)} và ${f(x+d)} có ___ số tự nhiên`, d-1]],
        ['Đi tiếp trên tia số', ({a,m,n}) => [`Từ ${f(m)} sang phải ${f(a)} đơn vị đến ___`, m+a]],
        ['Lùi trên tia số', ({d,m,n}) => [`Từ ${f(m)} sang trái ${f(d)} đơn vị đến ___`, m-d]],
        ['Vị trí trong dãy', ({c,x}) => [`Dãy 0, 1, 2, … có số thứ ${f(x)} là ___`, x-1]],
    ],

    17: [
        ['Đổi yến', ({a,n}) => [`${f(a)} yến = ___ kg`, a*10]],
        ['Đổi tạ', ({d}) => [`${f(d)} tạ = ___ kg`, d*100]],
        ['Đổi tấn', ({a,n}) => [`${f(a)} tấn = ___ kg`, a*1000]],
        ['Tạ sang yến', ({a,n}) => [`${f(a)} tạ = ___ yến`, a*10]],
        ['Tấn sang tạ', ({d,n}) => [`${f(d)} tấn = ___ tạ`, d*10]],
        ['Gộp tấn và tạ', ({a,b,n}) => [`${f(a)} tấn ${f(b)} tạ = ___ kg`, a*1000+b*100]],
        ['Gộp yến và ki-lô-gam', ({a,c,n}) => [`${f(a)} yến ${f(c)} kg = ___ kg`, a*10+c]],
        ['Tách tạ', ({a,d}) => [`${f(100*a+d)} kg = ___ tạ ${f(d)} kg`, a]],
        ['So sánh khối lượng', ({a,d,n}) => [`${f(d)} tạ hơn ${f(a)} yến ___ kg`, d*100-a*10]],
        ['Xếp hàng', ({a,b,m,n}) => [`${f(b)} xe mỗi xe ${f(a)} tạ chở ___ yến`, a*b*10]],
    ],

    18: [
        ['Đổi mét vuông', ({a,m}) => [`${f(a)} m² = ___ dm²`, a*100]],
        ['Đổi đề-xi-mét vuông', ({d}) => [`${f(d)} dm² = ___ cm²`, d*100]],
        ['Đổi xăng-ti-mét vuông', ({a}) => [`${f(a)} cm² = ___ mm²`, a*100]],
        ['Từ mét vuông đến xăng-ti-mét vuông', ({a,m}) => [`${f(a)} m² = ___ cm²`, a*10000]],
        ['Gộp diện tích', ({a,d,m}) => [`${f(a)} m² ${f(d)} dm² = ___ dm²`, a*100+d]],
        ['Tách diện tích', ({a,b}) => [`${f(a*100+b)} mm² = ___ cm² ${f(b)} mm²`, a]],
        ['Diện tích bìa', ({a,d}) => [`Bìa ${f(a)} mm × ${f(d)} mm rộng ___ mm²`, a*d]],
        ['Diện tích sân', ({a,c,m,n}) => [`Sân vuông cạnh ${f(a)} m rộng ___ m²`, a*a]],
        ['Lát gạch', ({a,b,m,n}) => [`${f(a)} viên mỗi viên ${f(b)} dm² phủ ___ dm²`, a*b]],
        ['Phần còn lại', ({a,c,d,n}) => [`Từ ${f(a)} dm² cắt ${f(d)} cm² còn ___ cm²`, 100*a-d]],
    ],

    19: [
        ['Phút sang giây', ({a}) => [`${f(a)} phút = ___ giây`, 60*a]],
        ['Giờ sang giây', ({b}) => [`${f(b)} giờ = ___ giây`, 3600*b]],
        ['Gộp phút giây', ({b,d}) => [`${f(d)} phút ${f(b)} giây = ___ giây`, 60*d+b]],
        ['Tách giây', ({a,c}) => [`${f(a*60+c)} giây = ___ phút ${f(c)} giây`, a]],
        ['Thế kỉ sang năm', ({d,m,n}) => [`${f(d)} thế kỉ = ___ năm`, d*100]],
        ['Xác định thế kỉ', ({a,b,c,d,m}) => [`Năm ${f(d*100+a)} thuộc thế kỉ thứ ___ (viết bằng số)`, d+1]],
        ['Năm cuối thế kỉ', ({c,d,m,n}) => [`Thế kỉ thứ ${f(d)} kết thúc năm ___`, 100*d]],
        ['Năm đầu thế kỉ', ({b,d,m,n}) => [`Thế kỉ thứ ${f(d)} bắt đầu năm ___`, 100*(d-1)+1]],
        ['Nửa phút', ({a,n}) => [`${f(a)} lần nửa phút là ___ giây`, a*30]],
        ['Thời gian còn lại', ({b,c,d,n}) => [`Sau ${f(d)} giây còn ___ giây để đủ ${f(b)} phút`, 60*b-d]],
    ],

    20: [
        ['Cân hàng', ({a,b,c,m,n}) => [`${f(a)} túi mỗi túi ${f(b)} kg và thùng ${f(c)} kg nặng ___ kg`, a*b+c]],
        ['Đo mặt bàn', ({a,b,c,n}) => [`Bàn ${f(a)} dm × ${f(b)} dm có diện tích ___ dm²`, a*b]],
        ['Chạy tiếp sức', ({a,b,m}) => [`${f(b)} lượt mỗi lượt ${f(a)} giây hết ___ giây`, a*b]],
        ['Cân bao gạo', ({c,d,m,n}) => [`${f(d)} bao mỗi bao 1 yến cân nặng ___ kg`, 10*d]],
        ['Phủ mặt sàn', ({a,c,m,n}) => [`Sàn ${f(a)} m² cần ___ viên gạch 1 dm²`, a*100]],
        ['Đo thời gian đọc', ({a,c,d}) => [`Đọc ${f(d)} phút, nghỉ ${f(a)} giây, tổng ___ giây`, d*60+a]],
        ['Tính tải trọng', ({a,c,d,x,n}) => [`Xe chở được ${f(d)} tạ, đã xếp ${f(a)} kg, còn chở được ___ kg`, 100*d-a]],
        ['Đo vườn', ({a,c,d,m,n}) => [`Vườn ${f(a)} m × ${f(d)} m cần ___ m rào kín`, 2*(a+d)]],
        ['So thời gian', ({a,b,d,n}) => [`Hai bạn chạy hết ${f(a)} giây và ${f(d)} giây, lệch ___ giây`, a-d]],
        ['Ghép giấy', ({a,b,c,m,n}) => [`${f(b)} tờ mỗi tờ ${f(a)} cm² ghép không chồng lên nhau được ___ cm²`, a*b]],
    ],

    22: [
        ['Cộng hai số nhiều chữ số', ({m,n}) => [`${f(m)} + ${f(n)} = ___`, m+n]],
        ['Cộng qua hàng nghìn', ({x,m}) => [`${f(m)} + ${f(x)} = ___`, m+x]],
        ['Cộng số tròn triệu', ({b,n}) => [`${f(n)} + ${f(b*1000000)} = ___`, n+b*1000000]],
        ['Cộng ba số', ({x,m,n}) => [`${f(n)} + ${f(m)} + ${f(x)} = ___`, n+m+x]],
        ['Tổng hai ngày', ({a,m,n}) => [`Ngày đầu ${f(m)} vé, ngày sau hơn ${f(a)} vé. Tổng ___ vé`, 2*m+a]],
        ['Tăng một số hạng', ({x,m}) => [`Tổng ${f(m)}, tăng số hạng đầu ${f(x)}. Tổng mới ___`, m+x]],
        ['Tăng cả hai số hạng', ({a,m,n}) => [`Tổng ${f(n)}, mỗi số hạng thêm ${f(a)}. Tổng mới ___`, n+2*a]],
        ['Tìm số bị trừ lớn', ({m,n}) => [`___ − ${f(m)} = ${f(n)}`, m+n]],
        ['Tính tổng từ hiệu', ({b,c,x,m}) => [`Hai số có hiệu ${f(m)}, số bé ${f(x)}. Tổng ___`, m+2*x]],
        ['Tổng hai số liên tiếp', ({c,m,n}) => [`${f(m)} cộng số liền sau được ___`, 2*m+1]],
    ],

    23: [
        ['Trừ hai số nhiều chữ số', ({m,n}) => [`${f(n)} − ${f(m)} = ___`, n-m]],
        ['Trừ có nhớ qua các hàng', ({m}) => [`1 000 000 − ${f(m)} = ___`, 1000000-m]],
        ['Trừ liên tiếp', ({x,m,n}) => [`${f(n)} − ${f(m)} − ${f(x)} = ___`, n-m-x]],
        ['Tìm số hạng còn thiếu', ({m,n}) => [`${f(m)} + ___ = ${f(n)}`, n-m]],
        ['Tìm số trừ lớn', ({x,n}) => [`${f(n)} − ___ = ${f(x)}`, n-x]],
        ['Giảm số bị trừ', ({b,x,m}) => [`Hiệu ${f(m)}, giảm số bị trừ ${f(x)}. Hiệu mới ___`, m-x]],
        ['Giảm số trừ', ({a,m}) => [`Hiệu ${f(m)}, giảm số trừ ${f(a)}. Hiệu mới ___`, m+a]],
        ['So sánh sản lượng', ({m,n}) => [`Thu ${f(n)} kg, kế hoạch ${f(m)} kg. Vượt ___ kg`, n-m]],
        ['Tính số dư trong quỹ', ({a,x,m,n}) => [`Có ${f(m)} đồng, chi ${f(x)} đồng rồi thêm ${f(a)} đồng nữa cho tiền vé. Còn ___ đồng`, m-x-a]],
        ['Hiệu của hai tổng', ({a,m,n}) => [`(${f(n)} + ${f(a)}) − (${f(m)} + ${f(a)}) = ___`, n-m]],
    ],

    24: [
        ['Đổi chỗ số hạng', ({x,m}) => [`${f(m)} + ${f(x)} = ___ + ${f(m)}`, x]],
        ['Nhóm hai số cuối', ({a,x,m}) => [`(${f(m)} + ${f(x)}) + ${f(a)} = ${f(m)} + (___ + ${f(a)})`, x]],
        ['Nhóm hai số đầu', ({a,d,m}) => [`${f(a)} + (${f(m)} + ${f(d)}) = (___ + ${f(m)}) + ${f(d)}`, a]],
        ['Ghép thành trăm', ({a,x}) => [`${f(a)} + ${f(x)} + ${f(100-a)} = ___`, 100+x]],
        ['Ghép thành nghìn', ({d,m}) => [`${f(d)} + ${f(m)} + ${f(1000-d)} = ___`, 1000+m]],
        ['Ghép hai cặp', ({a,d,x}) => [`${f(a)} + ${f(d)} + ${f(100-a)} + ${f(x-d)} = ___`, 100+x]],
        ['Tổng không đổi', ({a,b,m}) => [`${f(m)} + ${f(a)} = ${f(m+b)} + ___`, a-b]],
        ['Đổi thứ tự ba số', ({a,x,m}) => [`${f(m)} + ${f(a)} + ${f(x)} = ${f(x)} + ___ + ${f(a)}`, m]],
        ['Bù thành triệu', ({x,m}) => [`${f(m)} + ${f(x)} + ${f(1000000-m)} = ___`, 1000000+x]],
        ['Tổng với số không', ({a,m}) => [`${f(a)} + 0 + ${f(m)} = ___`, a+m]],
    ],

    25: [
        ['Tìm số bé', ({a,b,d}) => [`Tổng ${f(2*a+d)}, hiệu ${f(d)}. Số bé ___`, a]],
        ['Tìm số lớn', ({a,d,n}) => [`Tổng ${f(2*a+d)}, hiệu ${f(d)}. Số lớn ___`, a+d]],
        ['Tìm tuổi em', ({b,c,m,n}) => [`Hai anh em tổng ${f(2*b+c)} tuổi, hơn kém ${f(c)} tuổi. Em ___ tuổi`, b]],
        ['Chia sách', ({a,b,d,n}) => [`Có ${f(2*a+b)} sách, ngăn trên hơn dưới ${f(b)}. Ngăn trên ___ cuốn`, a+b]],
        ['Chiều dài', ({a,c,d,m,n}) => [`Vườn có chu vi ${f(4*a+2*d)} m, dài hơn rộng ${f(d)} m. Dài ___ m`, a+d]],
        ['Chiều rộng', ({a,d,m,n}) => [`Nửa chu vi ${f(2*a+d)} m, dài hơn rộng ${f(d)} m. Rộng ___ m`, a]],
        ['Hai số chẵn liên tiếp', ({a,n}) => [`Tổng ${f(4*a+2)}. Số lớn ___`, 2*a+2]],
        ['Hai số lẻ liên tiếp', ({a}) => [`Tổng ${f(4*a)}. Số nhỏ ___`, 2*a-1]],
        ['Cân hai túi', ({b,d,m}) => [`Tổng ${f(2*d+b)} kg, túi nhẹ kém ${f(b)} kg. Túi nhẹ ___ kg`, d]],
        ['San đều', ({a,b,c,n}) => [`Hai kho có ${f(2*a+2*b)} bao. Chuyển ${f(b)} bao từ A sang B thì bằng nhau. A ban đầu ___ bao`, a+2*b]],
    ],

    27: [
        ['Góc tại giao điểm', ({a,c,m}) => [`${f(a)} cặp đường vuông góc ở ${f(a)} giao điểm riêng tạo ___ góc vuông`, 4*a]],
        ['Đếm cặp cạnh vuông góc', ({c,d}) => [`${f(d)} hình chữ nhật riêng có ___ cặp cạnh vuông góc`, 4*d]],
        ['Tam giác vuông', ({a,c}) => [`${f(a)} tam giác vuông riêng có ___ cặp cạnh vuông góc`, a]],
        ['Tìm góc còn thiếu', ({a,c}) => [`Hai tia vuông góc tạo góc chia thành ${f(a)}° và ___°`, 90-a]],
        ['Đường vuông góc qua điểm', ({a,c,d,m,n}) => [`Qua mỗi trong ${f(d)} điểm trên đường a kẻ một đường vuông góc với a. Có ___ đường mới`, d]],
        ['Đếm góc hai phía', ({a,c,d,m,n}) => [`${f(a)} đoạn dựng vuông góc tại các điểm trong một đoạn thẳng tạo ___ góc vuông ở chân`, 2*a]],
        ['Loại cặp không vuông góc', ({a,c,d,n}) => [`Trong ${f(a)} cặp đường cắt nhau có ${f(d)} cặp không vuông góc. Còn ___ cặp vuông góc`, a-d]],
        ['Hai đường chéo', ({c,d}) => [`${f(d)} hình vuông riêng kẻ đủ đường chéo, có ___ cặp đường chéo vuông góc`, d]],
        ['Góc vuông đã đánh dấu', ({a,c,d}) => [`${f(a)} dấu cộng vuông góc đã đánh dấu ${f(d)} góc vuông tổng cộng. Chưa đánh dấu ___ góc vuông`, 4*a-d]],
        ['Lưới vuông góc', ({a,b,c,d,m}) => [`${f(a)} đường ngang cắt ${f(b)} đường dọc vuông góc ở ___ điểm`, a*b]],
    ],

    28: [
        ['Dùng ê ke', ({a,c,d,m}) => [`Kiểm tra ${f(a)} góc, ${f(d)} góc không vuông. Có ___ góc vuông`, a-d]],
        ['Đóng khung', ({a,c,m,n}) => [`${f(a)} khung chữ nhật cần ___ ke góc vuông nếu mỗi góc một ke`, 4*a]],
        ['Vạch sân', ({c,d,m,n}) => [`${f(d)} vạch vuông góc cắt cả hai đường biên song song ở ___ điểm`, 2*d]],
        ['Kẻ ô', ({a,b,c,m,n}) => [`${f(a)} hàng và ${f(b)} cột ô vuông có ___ góc vuông nếu đếm riêng từng ô`, 4*a*b]],
        ['Cắt giấy', ({a,c,m}) => [`Cắt ${f(a)} hình vuông theo một đường chéo mỗi hình được ___ tam giác vuông`, 2*a]],
        ['Làm hàng rào', ({a,b,c,m}) => [`${f(a)} cọc thẳng đứng cắt ${f(b)} thanh ngang tại ___ mối vuông góc`, a*b]],
        ['Kiểm tra góc bàn', ({b,c,d,m,n}) => [`${f(d)} bàn chữ nhật đã kiểm tra một góc mỗi bàn. Còn ___ góc cần kiểm tra`, 3*d]],
        ['Vẽ đường gấp khúc', ({a,c,m,n}) => [`${f(a)} đoạn nối tiếp, mỗi lần nối vuông góc, không khép kín. Có ___ lần nối`, a-1]],
        ['Gấp giấy', ({a,c,m,n}) => [`Mỗi tờ có hai nếp gấp vuông góc cắt ở giữa. ${f(a)} tờ có ___ góc vuông tại các giao điểm`, 4*a]],
        ['Đường phố', ({b,c,d,n}) => [`${f(d)} phố ngang, ${f(b)} phố dọc cắt nhau vuông góc từng đôi ngang dọc. Mỗi ngã tư đặt 2 biển. Cần ___ biển`, 2*d*b]],
    ],

    29: [
        ['Cạnh đối hình chữ nhật', ({a,c}) => [`${f(a)} hình chữ nhật riêng có ___ cặp cạnh song song`, 2*a]],
        ['Cạnh đối hình thang', ({c,d,m}) => [`${f(d)} hình thang mỗi hình chỉ một cặp cạnh song song có tổng ___ cặp`, d]],
        ['Đường song song còn lại', ({a,b,c,d,n}) => [`${f(a)} đường song song bỏ ${f(d)} đường còn ___ đường`, a-d]],
        ['Đếm khoảng', ({a,c,d,n}) => [`${f(a)} đường thẳng song song chia phần giữa hai đường ngoài cùng thành ___ dải`, a-1]],
        ['Thêm đường song song', ({a,c,d,m}) => [`Có ${f(a)} đường song song, kẻ thêm ${f(d)} đường cùng hướng, không trùng. Tổng ___ đường`, a+d]],
        ['Một đường cắt ngang', ({c,d,m}) => [`Đường thẳng cắt ${f(d)} đường song song tạo ___ giao điểm`, d]],
        ['Song song với đường đã chọn', ({a,c,m}) => [`Trong ${f(a)} đường đôi một song song có ___ đường khác song song với đường đầu`, a-1]],
        ['Kẻ song song qua các điểm ngoài', ({a,c,d,m,n}) => [`Qua ${f(d)} điểm trên một đường vuông góc với a, ngoài a, kẻ các đường song song với a. Có ___ đường mới`, d]],
        ['Hai nhóm đường', ({a,b,c,d,m}) => [`${f(a)} đường ngang và ${f(b)} đường dọc tạo ___ giao điểm`, a*b]],
        ['Cạnh cùng hướng', ({a,c,m,n}) => [`${f(a)} hình vuông riêng có đáy nằm ngang. Có ___ cạnh thẳng đứng`, 2*a]],
    ],

    30: [
        ['Kẻ dòng vở', ({a,b,c,d}) => [`${f(a)} dòng ngang song song cách đều ${f(b)} mm, dòng đầu cách dòng cuối ___ mm`, (a-1)*b]],
        ['Đường ray', ({c,d,m}) => [`${f(d)} đường tàu riêng mỗi đường hai ray song song có ___ ray`, 2*d]],
        ['Làm thang', ({a,b,c,d,n}) => [`${f(a)} bậc song song cách đều ${f(d)} cm. Bậc đầu đến bậc cuối ___ cm`, (a-1)*d]],
        ['Chia làn', ({c,d,m,n}) => [`${f(d)} làn sát nhau cần ___ vạch song song kể cả hai mép`, d+1]],
        ['Trồng cây', ({a,b,c,m}) => [`${f(a)} hàng song song mỗi hàng ${f(b)} cây. Tổng ___ cây`, a*b]],
        ['Khung cửa', ({a,b,c,d,n}) => [`${f(d)} song dọc bên trong khung chữ nhật chia cửa thành ___ ô dọc`, d+1]],
        ['Kẻ thêm vạch', ({a,d,n}) => [`Cần ${f(a)} vạch song song, đã kẻ ${f(d)}. Còn ___ vạch`, a-d]],
        ['Cắt thành dải', ({a,b,c,d,n}) => [`Cắt giấy thành ${f(a)} dải song song bằng ___ đường cắt thẳng xuyên tờ giấy`, a-1]],
        ['Bề rộng đường', ({b,c,m,n}) => [`${f(b)} làn song song đều rộng ${f(c)} m, tổng rộng ___ m`, b*c]],
        ['Dựng giá sách', ({c,d,m,n}) => [`${f(d)} đợt ngang song song cố định vào 2 thanh đứng, mỗi chỗ nối một vít. Cần ___ vít`, 2*d]],
    ],

    31: [
        ['Chu vi hình thoi', ({a}) => [`Cạnh ${f(a)} cm, chu vi ___ cm`, 4*a]],
        ['Cạnh hình thoi', ({a,c}) => [`Chu vi ${f(4*a)} cm, cạnh ___ cm`, a]],
        ['Cạnh đối hình bình hành', ({a,b}) => [`ABCD là hình bình hành, AB = ${f(a)} cm. CD = ___ cm`, a]],
        ['Chu vi hình bình hành', ({a,c,d}) => [`Hai cạnh kề ${f(a)} và ${f(d)} cm. Chu vi ___ cm`, 2*(a+d)]],
        ['Tìm cạnh kề', ({a,b,c,d,m,n}) => [`Hình bình hành có nửa chu vi ${f(a+d)} cm, một cạnh ${f(a)} cm. Cạnh kề ___ cm`, d]],
        ['Cặp cạnh song song của hình thoi', ({a,c}) => [`${f(a)} hình thoi riêng có ___ cặp cạnh đối song song`, 2*a]],
        ['Ghép que', ({a,c,m,n}) => [`${f(a)} hình thoi riêng cần ___ que nếu mỗi cạnh một que`, 4*a]],
        ['Dây làm khung', ({a,b,c,d,n}) => [`${f(b)} khung hình thoi cạnh ${f(a)} cm cần ___ cm dây`, 4*a*b]],
        ['Tổng hai cạnh đối', ({a,b,c,d,n}) => [`Hình bình hành có cạnh ${f(a)} cm. Cạnh này và cạnh đối dài tổng ___ cm`, 2*a]],
        ['So sánh chu vi', ({a,c,d,n}) => [`Hình thoi cạnh ${f(a)} cm có chu vi hơn hình thoi cạnh ${f(d)} cm là ___ cm`, 4*(a-d)]],
    ]
};
reviews[37] = Object.keys(tasks).map(Number);

function variables(random, i) {
    // Separate ranges keep differences positive; cycle digits even with a fixed random source.
    const draw = (lo, hi) => lo + (randomInt(0,hi-lo,random)+i) % (hi-lo+1);
    const a=draw(30,79), b=draw(2,9), c=draw(2,9), d=draw(10,19);
    const x=draw(1000,8999), m=a*10000+Math.floor(x/1000)*1000+100+x%900, n=a*1000000+m;
    return {a,b,c,d,x,m,n};
}

function generator(meta, title, solve, choice) {
    const generate = (_, random=Math.random) => {
        const seen = new Set();
        const rows = Array.from('abcd', (label,i) => {
            let display, value;
            for(let attempt=0;attempt<32;attempt++) {
                [display,value]=solve(variables(attempt<24 ? random : ()=>0,i+attempt));
                if(!seen.has(display)) break;
            }
            if (seen.has(display)) throw new Error('Không đủ dữ kiện khác nhau: '+title);
            seen.add(display);
            const answer=f(value);
            if (!choice) return {label,display,expression:display,answer,answers:[answer]};
            const step=value>=10000?1000:value>=1000?100:value>=100?10:1;
            const wrong=shuffle([-2,-1,1,2,3].map(k=>value+k*step).filter(v=>v>=0),random);
            const options=shuffle([answer,...wrong.slice(0,3).map(v=>f(v))],random);
            return {label,prompt:display,answer,options};
        });
        const prompt=title+':';
        const explanation=rows.map(r=>r.label+') '+r.answer).join('; ');
        const q=choice ? prompt : prompt+'<br>'+rows.map(r=>r.label+') '+r.display).join('<br>');
        const result=choice ? createFourPartMultipleChoiceQuestion(meta.generator_key,prompt,rows,explanation,{question:prompt})
            : {type:'Điền khuyết',q,practiceRows:rows,ans:rows.map(r=>r.answer).join(', '),
                options:[],explanation,templateVariables:{question:q}};
        return {...result,classlevel:meta.classlevel,subject:meta.subject,semester:meta.semester,
            topic:meta.topic,lesson:meta.lesson,templateId:meta.generator_key,partAnswerCounts:[1,1,1,1]};
    };
    generate.hk1Entry=meta;
    return generate;
}

const bank={};
for(let lessonNo=1;lessonNo<=37;lessonNo++) {
    const lesson='g4-math-hk1-b'+String(lessonNo).padStart(2,'0');
    const topic=topics[[6,9,16,21,26,32,37].findIndex(end=>lessonNo<=end)];
    for(const source of reviews[lessonNo] || [lessonNo]) {
        tasks[source].forEach(([title,solve],i)=>{
            for(const choice of [false,true]) {
                const key='g4-hk1-practice-'+lessonNo+'-'+source+'-'+i+(choice?'-choice':'-fill');
                const type=choice?'Trắc nghiệm':'Điền khuyết';
                const meta={id:'hk1-default-'+key, generator_key:key, lesson,topic,sourceLesson:source,
                    classlevel:'Lớp 4',subject:'Toán',semester:'Học kỳ 1',question_type:type,
                    guide:title+' (4 ý).', name:'Bài '+lessonNo+' · '+title+' · '+type,prompt_template:'{question}',
                    config:{lesson,answerMode:'subquestions',subquestionCount:4},is_active:true};
                bank[key]=generator(meta,title,solve,choice);
            }
        });
    }
}
return bank;
});
