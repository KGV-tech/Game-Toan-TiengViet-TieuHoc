// Module Cửa hàng, Thú cưng & Vòng quay may mắn đang bảo quản (tách từ src/main.js - Giai đoạn 4.1)
;(function (root) {
    const app = root.app || (root.app = {});
    app.shop = {
        // Đưa Cửa hàng, Thú cưng và Vòng quay May mắn vào bảo quản tạm thời (không xóa dữ liệu đã có).
        vaulted: true,
        studentAccessEnabled: false,
        canAccess(user = app.data.currentUser) {
            if (this.vaulted) return false;
            return Boolean(user && (user.role?.toLowerCase() === 'admin' || this.studentAccessEnabled));
        },
        init() { },
        open() {
            if (!this.canAccess()) return;
            const modal = document.getElementById('shop-modal');
            app.router?.prepareAssets?.('shop-modal');
            modal.dataset.uiContext = 'student';
            modal.style.display = 'flex';
            modal.classList.add('active');
            app.modal?.open(modal, {
                initialFocus: '.utility-close-button',
                onEscape: () => this.close()
            });
            this.switchTab('pets', document.querySelector('#shop-modal .notebook-tab.active') || document.querySelector('#shop-modal .notebook-tab'));
        },
        close() {
            const modal = document.getElementById('shop-modal');
            if (!modal) return;
            app.modal?.close(modal);
            modal.style.display = 'none';
            modal.classList.remove('active');
        },
        switchTab(tab, btnEl) {
            if (!this.canAccess()) return;
            const activeButton = btnEl || document.querySelector(`#shop-modal .notebook-tab[data-shop-tab="${tab}"]`);
            if (activeButton) {
                document.querySelectorAll('#shop-modal .notebook-tab').forEach(b => b.classList.remove('active'));
                activeButton.classList.add('active');
            }
            const box = document.getElementById('shop-content-area');
            box.classList.toggle('shop-content--lucky', tab === 'lucky');
            const user = app.data.currentUser;
            if (!user) return;

            if (tab === 'lucky') {
                this.renderLuckyStation(box, user);
            } else if (tab === 'pets') {
                this.renderPetStation(box, user);
            } else if (tab === 'mypets') {
                this.renderMyPets(box, user);
            }
        },
        getLuckySpinDay() {
            return new Intl.DateTimeFormat('en-CA', {
                timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'
            }).format(new Date()).split('/').reverse().join('-');
        },
        getLuckySpinsToday(user) {
            return user.lucky_spin_date === this.getLuckySpinDay() ? Number(user.lucky_spin_count || 0) : 0;
        },
        renderLuckyStation(box, user) {
            if (!this.canAccess()) return;
            if (app.safeStorage.getItem(`free_spin_available_${user.username}`) === 'true') this.freeSpin = true;
            let isSpinning = this.isSpinning || false;
            const spinsToday = this.getLuckySpinsToday(user);
            const remainingSpins = Math.max(0, 3 - spinsToday);
            const cannotSpin = isSpinning || remainingSpins === 0;

            let html = `
        <div class="lucky-station-layout">
            <div class="lucky-wheel-pane">
                <div class="lucky-wheel-wrap">
                    <!-- Vùng chứa tỉ lệ chuẩn, khóa chặt 3 ảnh lại với nhau -->
                    <div class="lucky-wheel-stage">
                        <div style="position:relative; width: 100%;">
                            <!-- Wheel Stand (Giữ khung tỉ lệ) -->
                            <img src="./public/wheel_stand.webp" style="width:100%; height:auto; display:block; z-index:1; pointer-events:none; filter: drop-shadow(0 15px 25px rgba(0,0,0,0.6));">
                            
                            <!-- The Wheel -->
                            <div id="lucky-wheel-circle" style="position:absolute; width: 70%; aspect-ratio: 1 / 1; top: 30%; left: 50%; z-index:2; 
                                        transform: translate(-50%, -50%) rotate(${this.currentRotation || 0}deg); 
                                        transform-origin: center center;">
                                <img src="./public/wheel_circle.webp" style="width:100%; height:100%; object-fit:contain; filter:drop-shadow(0 0px 20px rgba(147,51,234,0.6));">
                            </div>
                            
                            <!-- Side Pointer/Pin -->
                            <img src="./public/wheel_pointer.webp" style="position:absolute; top: 30%; right: 7%; transform: translateY(-50%); z-index:3; width: 22%; height: auto; object-fit:contain; filter: drop-shadow(-5px 0 10px rgba(0,0,0,0.6));">
                        </div>
                    </div>
                </div>
            </div>

            <div class="lucky-info-pane">
                <div class="lucky-info-card">
                    <h2 class="lucky-station-title">Trạm May Mắn</h2>
                    
                    <div class="lucky-star-row">
                        <div class="lucky-star-count">
                            Bạn đang có: <span id="lucky-star-balance" style="font-size:2rem; color:#f59e0b;">${user.stars || 0}</span> ⭐
                        </div>
                    </div>
                    <p class="lucky-spin-count" style="color:${remainingSpins ? '#475569' : '#dc2626'};">Lượt quay hôm nay: ${remainingSpins}/3</p>
                    
                    <div class="lucky-rules">
                        <h3 style="margin-top:0; color: #475569;">Thể lệ Vòng Quay:</h3>
                        <ul style="padding-left: 20px; margin-bottom:0;">
                            <li><b style="color:#ef4444;">May mắn lần sau</b></li>
                            <li><b style="color:#22c55e;">Tặng 5 sao</b></li>
                            <li><b style="color:#3b82f6;">Tặng 2 sao</b></li>
                            <li><b style="color:#a855f7;">Tặng 1 sao</b></li>
                            <li><b style="color:#eab308;">Tặng 1 thú cưng</b> (không gồm Rồng, tùy tồn kho chung)</li>
                            <li><b style="color:#0ea5e9;">Quay lại</b> (Miễn phí 1 lần quay tới)</li>
                            <li>Tối đa <b>3 lượt/ngày</b>; lượt chưa dùng sẽ không cộng dồn.</li>
                        </ul>
                    </div>
                    
                    <button type="button" id="btn-spin-lucky" class="ui-btn ui-btn--gold lucky-spin-button"
                        onclick="app.shop.spinWheel()"
                        ${cannotSpin ? 'disabled' : ''} aria-label="${remainingSpins === 0 ? 'Đã hết lượt quay hôm nay' : 'Quay may mắn, giá 2 sao'}">
                        <span class="ui-btn__label">${remainingSpins === 0 ? 'Đã hết lượt hôm nay' : 'Quay May Mắn (2 ⭐)'}</span>
                    </button>
                </div>
            </div>
        </div>`;
            box.innerHTML = html;
        },

        async spinWheelOnline(user) {
            if (!this.canAccess()) return;
            const wasFreeSpin = Boolean(this.freeSpin);
            this.isSpinning = true;
            this.freeSpin = false;
            const spinBtn = document.getElementById('btn-spin-lucky');
            const starSpan = document.getElementById('lucky-star-balance');
            if (spinBtn) {
                spinBtn.disabled = true;
                spinBtn.style.opacity = '0.5';
                spinBtn.style.cursor = 'not-allowed';
            }

            const result = await app.data.spinLuckyWheel({ freeSpin: wasFreeSpin });
            if (result.error || !result.data) {
                this.isSpinning = false;
                this.freeSpin = wasFreeSpin;
                if (spinBtn) {
                    spinBtn.disabled = false;
                    spinBtn.style.opacity = '1';
                    spinBtn.style.cursor = 'pointer';
                }
                alert('Không thể lưu kết quả vòng quay. Vui lòng thử lại.');
                return;
            }

            const data = result.data;
            const segment = Number.isInteger(Number(data.segment)) ? Number(data.segment) : 3;
            const segmentTextAngle = segment * 36 + 35;
            const currentTotalRotation = this.currentRotation || 0;
            const currentBase = currentTotalRotation % 360;
            const extraDegreesToTarget = (90 - segmentTextAngle) - currentBase;
            const targetRotation = currentTotalRotation + (360 * 6) + extraDegreesToTarget;
            this.currentRotation = targetRotation;

            const wheelEl = document.getElementById('lucky-wheel-circle');
            if (wheelEl) {
                wheelEl.style.transition = 'transform 5s cubic-bezier(0.2, 0.8, 0.2, 1)';
                wheelEl.style.transform = `translate(-50%, -50%) rotate(${targetRotation}deg)`;
            }

            const rewardText = data.reward_code === 'pet'
                ? `Tuyệt vời! Bạn nhận được Thú cưng: ${data.pet?.pet_name || 'một bé mới'}!`
                : ({
                    star_1: 'Hoan hô! Bạn nhận được 1 sao ⭐.',
                    star_2: 'Chúc mừng! Bạn nhận được 2 sao ⭐.',
                    star_5: 'Chúc mừng! Bạn nhận được 5 sao ⭐.',
                    free_spin: 'Hay quá! Bạn được thưởng 1 lượt Quay lại Miễn phí.',
                    none: 'Rất tiếc! May mắn lần sau nhé.'
                }[data.reward_code] || 'Vòng quay đã hoàn tất.');

            setTimeout(() => {
                this.freeSpin = Boolean(data.free_spin_awarded);
                this.isSpinning = false;
                app.auth.updateHeader();
                if (starSpan) starSpan.innerText = user.stars || 0;
                alert(rewardText);
                if (spinBtn) {
                    spinBtn.disabled = false;
                    spinBtn.style.opacity = '1';
                    spinBtn.style.cursor = 'pointer';
                }
                const box = document.getElementById('shop-content-area');
                if (box) this.renderLuckyStation(box, user);
            }, 5100);
        },
        async spinWheel() {
            if (!this.canAccess()) return;
            if (this.isSpinning) return;

            const user = app.data.currentUser;
            if (!user) return;
            if (window.supabase && user.id) return this.spinWheelOnline(user);

            const today = this.getLuckySpinDay();
            const spinsToday = this.getLuckySpinsToday(user);
            if (spinsToday >= 3) {
                return alert('Bạn đã dùng hết 3 lượt quay hôm nay. Hãy quay lại vào ngày mai nhé!');
            }
            const nextSpinCount = spinsToday + 1;

            let freeSpin = this.freeSpin || false;
            if (!freeSpin && (user.stars || 0) < 2) {
                return alert("Bạn không đủ Sao để quay!");
            }

            if (!freeSpin) {
                user.stars -= 2;
                app.auth.updateHeader();
            }
            this.freeSpin = false;
            this.isSpinning = true;

            const starSpan = document.getElementById('lucky-star-balance');
            if (starSpan) starSpan.innerText = user.stars || 0;

            const spinBtn = document.getElementById('btn-spin-lucky');
            if (spinBtn) {
                spinBtn.disabled = true;
                spinBtn.style.opacity = '0.5';
                spinBtn.style.cursor = 'not-allowed';
            }

            let segment = 0;
            let rewardText = "";
            let wonPet = null;

            // Thú cưng chỉ có xác suất 0,001 = 0,1% (1/1000 lượt quay).
            // Rồng chỉ đổi trong cửa hàng bằng sao, không nằm trong phần thưởng vòng quay.
            if (Math.random() < 0.001) {
                segment = 2;
                const myPets = (app.data.userPets || []).filter(x => x.user_username === user.username);
                if (myPets.length >= 3) {
                    rewardText = 'Bạn đã có đủ 3 thú cưng nên không thể nhận thêm từ vòng quay.';
                } else {
                    const ownedImages = myPets.map(pet => pet.pet_image);
                    const eligiblePets = this.shopData.filter(pet =>
                        pet.id !== 'pet_dragon' &&
                        !ownedImages.includes(pet.image) &&
                        app.data.getPetStock(pet.id, 8) > 0
                    );
                    if (eligiblePets.length === 0) {
                        rewardText = 'Kho thú cưng dùng chung đã hết hoặc bạn đã sở hữu các bé có thể nhận. May mắn lần sau nhé!';
                    } else {
                        const randomPet = eligiblePets[Math.floor(Math.random() * eligiblePets.length)];
                        const reserved = await app.data.changePetStock(randomPet.id, -1, 8);
                        if (reserved) {
                            wonPet = {
                                user_username: user.username,
                                pet_name: randomPet.name,
                                pet_image: randomPet.image,
                                rarity: 'common'
                            };
                            rewardText = `Tuyệt vời! Bạn nhận được Thú cưng: ${randomPet.name}!`;
                        } else {
                            rewardText = 'Thú cưng vừa hết trong kho dùng chung. May mắn lần sau nhé!';
                        }
                    }
                }
            } else {
                // Phân bố các phần thưởng còn lại, giữ nguyên tỉ lệ tương đối cũ.
                const rand = Math.random() * 97;
                if (rand < 12) {
                segment = 0;
                rewardText = "Hoan hô! Bạn nhận được 1 sao ⭐.";
                app.daily.addStars(user, 1);
            } else if (rand < 20) {
                segment = 1;
                rewardText = "Chúc mừng! Bạn nhận được 2 sao ⭐.";
                app.daily.addStars(user, 2);
            } else if (rand < 33.33) {
                segment = 3;
                rewardText = "Rất tiếc! May mắn lần sau nhé.";
            } else if (rand < 43.33) {
                segment = 4;
                rewardText = "Hay quá! Bạn được thưởng 1 lượt Quay lại Miễn phí.";
                this.freeSpin = true;
            } else if (rand < 48.33) {
                segment = 5;
                rewardText = "Chúc mừng! Bạn nhận được 5 sao ⭐.";
                app.daily.addStars(user, 5);
            } else if (rand < 61.66) {
                segment = 6;
                rewardText = "Rất tiếc! May mắn lần sau nhé.";
            } else if (rand < 73.66) {
                segment = 7;
                rewardText = "Hoan hô! Bạn nhận được 1 sao ⭐.";
                app.daily.addStars(user, 1);
            } else if (rand < 87) {
                segment = 8;
                rewardText = "Rất tiếc! May mắn lần sau nhé.";
            } else {
                segment = 9;
                rewardText = "Hay quá! Bạn được thưởng 1 lượt Quay lại Miễn phí.";
                this.freeSpin = true;
            }
            }

            // Pointer is at 3 o'clock (90 degrees).
            // Text is drawn at i*36 + 18 + OFFSET_DEG (offset is 17) -> i*36 + 35 degrees clockwise from top.
            // Rotation needed to place this text at 90 degrees: 90 - (i*36 + 35) = 55 - i*36
            const segmentTextAngle = segment * 36 + 35;
            const currentTotalRotation = this.currentRotation || 0;
            const currentBase = currentTotalRotation % 360;

            const extraDegreesToTarget = (90 - segmentTextAngle) - currentBase;
            // Add full spins + align to target
            const targetRotation = currentTotalRotation + (360 * 6) + extraDegreesToTarget;

            this.currentRotation = targetRotation;

            const wheelEl = document.getElementById('lucky-wheel-circle');
            if (wheelEl) {
                wheelEl.style.transition = 'transform 5s cubic-bezier(0.2, 0.8, 0.2, 1)';
                wheelEl.style.transform = `translate(-50%, -50%) rotate(${targetRotation}deg)`;
            }

            setTimeout(async () => {
                user.lucky_spin_date = today;
                user.lucky_spin_count = nextSpinCount;
                await app.data.saveUsers();
                if (wonPet) {
                    wonPet.id = 'temp_' + new Date().getTime();
                    app.data.userPets.push(wonPet);
                }
                app.auth.updateHeader();
                if (starSpan) starSpan.innerText = user.stars || 0;
                alert(rewardText);
                this.isSpinning = false;

                if (spinBtn) {
                    spinBtn.disabled = false;
                    spinBtn.style.opacity = '1';
                    spinBtn.style.cursor = 'pointer';
                }
            }, 5100);
        },
        shopData: [
            { id: 'pet_1', name: 'Thỏ Hồng Không Gian', image: 'pet_1.png', description: 'Thỏ Hồng Không Gian là phi thuyền mini luôn mang năng lượng tích cực! Sở hữu tốc độ cực nhanh, cậu ấy sẵn sàng giúp bạn vượt qua mọi thử thách. Kỹ năng "Ngưng Đọng Thời Không" sẽ đóng băng toàn bộ hệ thống đếm ngược, giúp bạn có thêm thời gian để phân tích và chốt đáp án!', skills: [{id: 'freeze_time', name: 'Ngưng Đọng Thời Không'}] },
            { id: 'pet_2', name: 'Gấu Trúc Siêu Chip', image: 'pet_2.png', description: 'Trông có vẻ hiền lành, nhưng Gấu Trúc Siêu Chip sở hữu hệ điều hành thiên tài và cực kỳ bình tĩnh. Cậu ấy luôn tính toán kỹ lưỡng trước mọi câu hỏi. Kỹ năng "Tia Laser Thanh Trừng" sẽ phát ra một luồng sáng cường độ cao, quét sạch một nửa số đáp án nhiễu để bạn dễ dàng lựa chọn!', skills: [{id: 'fifty_fifty', name: 'Tia Laser Thanh Trừng'}] },
            { id: 'pet_3', name: 'Ong Vệ Tinh Nhí', image: 'pet_3.png', description: 'Hoạt động bền bỉ như một vệ tinh vi mô, Ong Vệ Tinh Nhí không ngừng bay khắp vũ trụ để thu thập dữ liệu học thuật. Cậu ấy là nguồn động lực tuyệt vời. Kỹ năng "Tầm Nhìn Đa Chiều" sẽ kích hoạt con mắt sinh cơ học, hé lộ ngay lập tức lời giải chi tiết ẩn giấu đằng sau câu hỏi!', skills: [{id: 'show_hint', name: 'Tầm Nhìn Đa Chiều'}] },
            { id: 'pet_4', name: 'Cú Radar Tinh Anh', image: 'pet_4.png', description: 'Bậc thầy phân tích dữ liệu với đôi mắt hồng ngoại và lõi phép thuật lượng tử! Cú Radar Tinh Anh luôn nhìn thấu mọi bí ẩn của trò chơi. Khi gặp bế tắc, kỹ năng "Lõi Phân Tích AI" sẽ kích hoạt siêu máy tính, giải mã thẳng vào hệ thống để cung cấp ngay đáp án đúng cho bạn!', skills: [{id: 'show_answer', name: 'Lõi Phân Tích AI'}] },
            { id: 'pet_5', name: 'Chuột Capybara Từ Tính', image: 'pet_5.png', description: 'Dù không mang vũ khí tối tân, Chuột Capybara Từ Tính lại là chuyên gia tâm lý học, biến mọi giờ học thành cuộc phiêu lưu xả stress! Kỹ năng "Lá Chắn Năng Lượng" sẽ tạo ra một trường lực bảo vệ. Nếu bạn lỡ chọn sai, lá chắn sẽ hấp thụ sát thương, giúp bạn bảo toàn nguyên vẹn điểm số!', skills: [{id: 'shield', name: 'Lá Chắn Năng Lượng'}] },
            { id: 'pet_6', name: 'Cún Nâu Ngân Hà', image: 'pet_6.png', description: 'Người bạn đồng hành trung thành được trang bị trí tuệ nhân tạo cực đỉnh! Cún Nâu Ngân Hà không bao giờ chùn bước trước mọi thử thách. Kỹ năng "Bước Nhảy Lượng Tử" sẽ mở ra cổng không gian, hô biến câu hỏi khó nhằn hiện tại thành một câu hỏi hoàn toàn mới cùng chủ đề!', skills: [{id: 'swap_question', name: 'Bước Nhảy Lượng Tử'}] },
            { id: 'pet_7', name: 'Gà Vàng Lõi Quang', image: 'pet_7.png', description: 'Thiết bị báo thức sinh học lanh lợi nhất đội hình! Gà Vàng Lõi Quang luôn sạc đầy năng lượng để cùng bạn vượt qua các nhiệm vụ. Kỹ năng "Tia Laser Thanh Trừng" sẽ khởi động vũ khí quang học, bắn bay phân nửa số đáp án sai lừa tình, thu hẹp phạm vi để bạn tự tin chốt hạ!', skills: [{id: 'fifty_fifty', name: 'Tia Laser Thanh Trừng'}] },
            { id: 'pet_8', name: 'Chúa Tể Plasma', image: 'pet_8.png', description: 'Vị vua dũng mãnh của dải ngân hà, luôn tiên phong trong mọi cuộc chinh phục tri thức! Chúa Tể Plasma sẽ truyền cho bạn nguồn sức mạnh vô song. Kỹ năng "Lõi Phân Tích AI" sẽ truy cập vào máy chủ tối cao, bẻ khóa toàn bộ hàng rào bảo mật để đem về đáp án chính xác tuyệt đối!', skills: [{id: 'show_answer', name: 'Lõi Phân Tích AI'}] },
            { id: 'pet_9', name: 'Voi Siêu Bộ Nhớ', image: 'pet_9.png', description: 'Sở hữu ổ cứng siêu dung lượng cùng chiếc vòi đa cảm biến, Voi Siêu Bộ Nhớ lưu trữ mọi chiến thuật học tập hiệu quả. Cậu ấy luôn khuyên bạn giữ cái đầu lạnh. Kỹ năng "Tia Laser Thanh Trừng" sẽ dùng sóng âm quét sạch 50% các đáp án sai, dọn đường cho chiến thắng của bạn!', skills: [{id: 'fifty_fifty', name: 'Tia Laser Thanh Trừng'}] },
            { id: 'pet_10', name: 'Trâu Giáp Titan', image: 'pet_10.png', description: 'Cỗ xe tăng bọc thép không bao giờ lùi bước! Trâu Giáp Titan sở hữu động cơ bền bỉ, liên tục động viên bạn từng bước phá đảo trò chơi. Khi đối mặt với áp lực, kỹ năng "Ngưng Đọng Thời Không" sẽ can thiệp vào dòng chảy thời gian, cho bạn khoảng lặng hoàn hảo để suy nghĩ thấu đáo!', skills: [{id: 'freeze_time', name: 'Ngưng Đọng Thời Không'}] },
            { id: 'pet_dragon', name: 'Rồng Plasma Viễn Cổ', image: 'Pet_Dragon.png', description: 'Thần thú tối thượng của vũ trụ ảo, lao đi với tốc độ siêu thanh! Mang trong mình nguồn sức mạnh vô tận có thể thiêu rụi mọi chướng ngại. Sở hữu 2 kỹ năng độc quyền: "Hơi Thở Plasma" đốt cháy câu hỏi khó để đổi sang câu hỏi dễ hơn; và "Hào Quang Chân Lý" hiển thị tức thời đáp án đúng!', skills: [{id: 'swap_question', name: 'Hơi Thở Plasma'}, {id: 'show_answer', name: 'Hào Quang Chân Lý'}] }
        ],
        currentTrainIndex: 0,
        trainAnimationDir: 0,
        nextTrainCar(dir) {
            if (!this.canAccess()) return;
            this.trainAnimationDir = dir;
            this.currentTrainIndex += dir;
            if (this.currentTrainIndex < 0) this.currentTrainIndex = this.shopData.length - 1;
            if (this.currentTrainIndex >= this.shopData.length) this.currentTrainIndex = 0;
            this.switchTab('pets');
        },
        renderPetStation(box, user) {
            if (!this.canAccess()) return;
            let isAdmin = (String(user.role || '').toLowerCase() === 'admin');
            let myPets = (app.data.userPets || []).filter(x => x.user_username === user.username);

            let currentPet = this.shopData[this.currentTrainIndex];
            if (!currentPet) {
                this.currentTrainIndex = 0;
                currentPet = this.shopData[0];
            }

            const defaultStock = currentPet.id === 'pet_dragon' ? 5 : 8;
            const remaining = app.data.getPetStock(currentPet.id, defaultStock);
            const hasPet = myPets.some(p => p.pet_image === currentPet.image);
            const description = currentPet.description || "Chưa có dữ liệu.";

            let html = `
        <div class="pet-station-layout" style="height: 75vh; min-height: 500px; max-height: 800px; display:flex; flex-direction:row; gap: 20px;">
            <!-- Left Side: Machine (60%) -->
            <div class="pet-station-machine" style="flex: 1.5; min-width: 0; display:flex; flex-direction:column; justify-content:center; align-items:center; position:relative;">
                ${isAdmin ? `
                <div style="position:absolute; top: 0; left: 50%; transform: translateX(-50%); z-index:10;">
                    <div style="font-size: 1.2rem; font-weight: bold; color: #ef4444; background: #fee2e2; padding: 10px 20px; border-radius: 20px;">
                        Chế độ Admin
                    </div>
                </div>
                ` : ''}
                
                <div style="display:flex; justify-content:center; align-items:center; position:relative; width:100%; height: 100%;">
                    <style>
                        @keyframes wipeDown { 
                            0% { clip-path: polygon(0 0, 100% 0, 100% 0, 0 0); opacity: 0; transform: translate(-50%, -60%); }
                            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); opacity: 1; transform: translate(-50%, -50%); }
                        }
                    </style>
                    <button class="btn-primary shop-carousel-button shop-carousel-button--prev" onclick="app.shop.nextTrainCar(-1)" style="position:absolute; left:0; z-index:10; border-radius:50%; width:70px; height:70px; font-size:2rem; display:flex; justify-content:center; align-items:center; padding:0; box-shadow:0 4px 10px rgba(0,0,0,0.3); transition: transform 0.2s;">◀</button>
                    
                    <!-- Vùng chứa tỉ lệ chuẩn khóa cứng máy biến hình và pet -->
                    <div style="position:relative; width: 100%; max-width: 550px; margin: 0 auto; display: flex; justify-content: center; align-items: center;">
                        <div style="position:relative; width: 100%;">
                            <!-- Sci-Fi Machine Background -->
                            <img src="./public/scifi_machine.webp" style="width:100%; height:auto; display:block; z-index:2; pointer-events:none; filter: drop-shadow(0 15px 25px rgba(0,0,0,0.6));">
                            
                            <!-- Pet Inside Window -->
                            <div style="position:absolute; width: 35%; height: 45%; top: 55%; left: 50%; transform: translate(-50%, -50%); z-index:3; display:flex; justify-content:center; align-items:center; animation: wipeDown 0.6s cubic-bezier(0.25, 1, 0.5, 1) forwards;">
                                <img src="./public/${currentPet.image}" style="max-width:100%; max-height:100%; object-fit:contain; filter:drop-shadow(0 0px 15px rgba(56,189,248,0.9)); animation: heartbeat 2s infinite;">
                            </div>
                            
                            ${hasPet && !isAdmin ? `<div style="position:absolute; top:15%; right:20%; background:#22c55e; color:white; font-size:1.2rem; font-weight:bold; padding:8px 15px; border-radius:15px; z-index:4; box-shadow:0 4px 8px rgba(0,0,0,0.3); transform: rotate(15deg);">Đã sở hữu</div>` : ''}
                        </div>
                    </div>
                    
                    <button class="btn-primary shop-carousel-button shop-carousel-button--next" onclick="app.shop.nextTrainCar(1)" style="position:absolute; right:0; z-index:10; border-radius:50%; width:70px; height:70px; font-size:2rem; display:flex; justify-content:center; align-items:center; padding:0; box-shadow:0 4px 10px rgba(0,0,0,0.3); transition: transform 0.2s;">▶</button>
                </div>
            </div>

            <!-- Right Side: Details (40%) -->
            <div class="pet-station-details" style="flex: 1; min-width: 0; display:flex; flex-direction:column; justify-content:center; padding: 20px;">
                <div class="pet-details-card" style="background: rgba(255,255,255,0.85); padding: 30px; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); border: 2px solid rgba(147, 51, 234, 0.3); backdrop-filter: blur(10px);">
                    <h2 class="pet-station-title" title="${currentPet.name}">${currentPet.name}</h2>
                    
                    <div class="pet-details-description" style="font-size: 1rem; color: #1e293b; font-weight: bold; line-height: 1.6; margin-bottom: 25px; padding-bottom: 20px; border-bottom: 2px dashed #cbd5e1;">
                        <strong style="color: #64748b; font-size: 1.1rem;">Mô tả:</strong><br/>
                        ${description}
                    </div>
                    
                    ${isAdmin ? `
                        <div style="display:flex; flex-direction:column; gap:15px;">
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span style="font-size:1.2rem; font-weight:bold; color: #475569;">Còn tồn:</span>
                                <input type="number" id="admin_edit_${currentPet.id}" value="${remaining}" style="width:100px; text-align:center; padding:10px; font-size:1.2rem; border:2px solid #94a3b8; border-radius:10px;">
                            </div>
                            <button class="btn-primary" style="padding:12px 30px; font-size:1.2rem; border-radius: 15px;" onclick="app.shop.adminSavePet('${currentPet.id}')">Lưu Thay Đổi</button>
                        </div>
                    ` : `
                        <div style="display:flex; flex-direction:column; gap:8px; align-items:center; width: 100%; text-align:center;">
                            <div style="font-size: 1rem; color: #64748b; font-weight:bold; background: #f1f5f9; padding: 12px 15px; border-radius: 12px; border: 2px dashed #94a3b8;">
                                Chức năng đổi thú cưng sẽ sớm ra mắt!
                            </div>
                        </div>
                    `}
                </div>
            </div>
        </div>`;
            box.innerHTML = html;
        },
        renderMyPets(box, user) {
            if (!this.canAccess()) return;
            let isAdmin = (String(user.role || '').toLowerCase() === 'admin');
            let myPets = (app.data.userPets || []).filter(x => x.user_username === user.username);
            let equippedPet = app.getEquippedPet(user);

            let html = `
        <div class="my-pets-layout" style="height: 75vh; min-height: 500px; max-height: 800px; display:flex; flex-direction:column; justify-content:center;">
            

            <div class="my-pets-slots" style="display:flex; justify-content:space-around; align-items:center; gap: 15px; padding: 20px; flex-wrap: nowrap; overflow-x: auto;">
        `;

            if (isAdmin) {
                const previewPets = this.shopData.slice(0, 3);
                html += `<section class="admin-pet-preview" aria-label="Bộ sưu tập thú cưng minh hoạ">
                    <h3>Bộ sưu tập minh hoạ cho Giáo viên</h3>
                    <p>Giáo viên không trang bị thú cưng. Các mẫu dưới đây chỉ để kiểm tra giao diện.</p>
                    <div class="admin-pet-preview__grid">
                        ${previewPets.map(pet => `<article class="admin-pet-preview-card">
                            <img src="./public/${pet.image}" alt="${app.data.sanitizeHTML(pet.name)}">
                            <strong>${app.data.sanitizeHTML(pet.name)}</strong>
                            <span>Chỉ xem minh hoạ</span>
                        </article>`).join('')}
                    </div>
                </section>`;
            } else {
                for (let i = 0; i < 3; i++) {
                    const p = myPets[i];
                    if (p) {
                        const isEquipped = (equippedPet === p.pet_image);
                        const shopInfo = this.shopData.find(x => x.image === p.pet_image) || {};

                        html += `
                    <div style="flex: 0 0 280px; position:relative; transition: all 0.3s ease; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0;">
                        <!-- Khung tỉ lệ chuẩn cho Khoang và Pet -->
                        <div style="position:relative; width: 100%; filter: ${isEquipped ? 'drop-shadow(0 0 20px #10b981)' : 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))'};">
                            <!-- Hình nền Khoang -->
                            <img src="./public/${isEquipped ? 'incubator_open.webp' : 'incubator_closed.webp'}" style="width:100%; height:auto; display:block; position:relative; z-index:1;">
                            
                            <!-- Thú cưng bên trong khoang -->
                            <div style="position:absolute; width:45%; height:45%; top:50%; left:50%; transform:translate(-50%, -50%); z-index:2; display:flex; justify-content:center; align-items:center; filter: drop-shadow(0 10px 15px rgba(0,0,0,0.8)); opacity: ${isEquipped ? '1' : '0.7'}; transition: all 0.3s ease;">
                                <img src="./public/${p.pet_image}" style="max-width:100%; max-height:100%; object-fit:contain; ${isEquipped ? 'animation: heartbeat 2s infinite;' : 'filter: brightness(0.6);'}">
                            </div>
                            
                            <!-- Lớp đè thông tin và nút bấm -->
                            <div style="position:absolute; z-index:3; display:flex; flex-direction:column; justify-content:space-between; align-items:center; width:100%; height:100%; padding:25px 10px; top:0; left:0;">
                                <div style="font-weight:900; font-size:1.1rem; color:#fff; text-shadow: 0 0 10px #10b981; background: rgba(15, 23, 42, 0.8); padding: 5px 15px; border-radius: 15px; border: 1px solid #10b981; white-space:nowrap; text-align:center;">${p.pet_name}</div>
                                
                                <div style="display:flex; flex-direction:column; gap:10px; width: 100%; align-items:center;">
                                    <div style="display:flex; gap:10px; width: 100%; justify-content:center;">
                                        <button type="button" class="ui-btn ${isEquipped ? 'ui-btn--coral' : 'ui-btn--emerald'} ui-btn--sm" style="width:72%;" onclick="app.shop.equipPet('${p.pet_image}')" aria-label="${isEquipped ? 'Tắt khoang' : 'Kích hoạt'}">
                                            <span class="ui-btn__label">${isEquipped ? 'Tắt khoang' : 'Kích hoạt'}</span>
                                        </button>
                                    </div>
                                    ${(() => {
                                        if(!shopInfo.skills || shopInfo.skills.length === 0) return '';
                                        let cd = 0;
                                        if (app.game && app.game.skills) {
                                            cd = Math.max(...shopInfo.skills.map(s => app.game.skills.getCooldown(user.username, s.id)));
                                        }
                                        if (cd > 0) {
                                            return `<div style="font-size:0.8rem; font-weight:bold; color:#fca5a5; background:rgba(127,29,29,0.9); padding:5px 10px; border-radius:10px; box-shadow: 0 0 10px rgba(220,38,38,0.5); text-align:center;">Đang nạp<br>(${cd} lượt)</div>`;
                                        } else {
                                            return `<div style="font-size:0.8rem; font-weight:bold; color:#86efac; background:rgba(20,83,45,0.9); padding:5px 10px; border-radius:10px; box-shadow: 0 0 10px rgba(34,197,94,0.5);">Skill Sẵn sàng</div>`;
                                        }
                                    })()}
                                </div>
                            </div>
                            
                            ${isEquipped ? `<div style="position:absolute; top:-10px; right:-10px; font-size:2.5rem; z-index:4; text-shadow: 0 0 15px #10b981;" class="heartbeat">⭐</div>` : ''}
                        </div>
                    </div>
                    `;
                    } else {
                        html += `
                    <div style="flex: 0 0 280px; position:relative; transition: all 0.3s ease; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0;">
                        <div style="position:relative; width: 100%; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.5)) grayscale(100%); opacity: 0.5;">
                            <img src="./public/incubator_closed.webp" style="width:100%; height:auto; display:block; position:relative; z-index:1;">
                            <div style="position:absolute; z-index:3; top:0; left:0; width:100%; height:100%; display:flex; justify-content:center; align-items:center; color:#94a3b8; font-weight:bold; font-size:1.5rem; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">
                                Khoang Trống
                            </div>
                        </div>
                    </div>
                    `;
                    }
                }
            }

            html += `
            </div>
        </div>`;

            box.innerHTML = html;
        },
        equipPet(petImage) {
            if (!this.canAccess()) return;
            const user = app.data.currentUser;
            if (!user) return;
            const storage = app.safeStorage || localStorage;
            let currentlyEquipped = storage.getItem('equipped_pet_' + user.username);
            if (currentlyEquipped === petImage) {
                storage.removeItem('equipped_pet_' + user.username); // Unequip
            } else {
                storage.setItem('equipped_pet_' + user.username, petImage);
            }
            this.switchTab('mypets');
        },
        async adminSavePet(petId) {
            if (!this.canAccess()) return;
            const val = Number.parseInt(document.getElementById('admin_edit_' + petId).value, 10);
            if (!Number.isInteger(val) || val < 0) {
                return alert('Số lượng tồn kho phải là số nguyên từ 0 trở lên.');
            }
            const saved = await app.data.setPetStock(petId, val);
            if (!saved) return alert('Không thể lưu số lượng tồn kho. Vui lòng thử lại.');
            alert('Đã cập nhật số lượng tồn kho dùng chung!');
            this.switchTab('pets');
        }

    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
