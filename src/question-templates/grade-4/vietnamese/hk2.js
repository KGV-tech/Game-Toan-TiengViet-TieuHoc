// Bộ mẫu câu hỏi Tiếng Việt Lớp 4 · Học kỳ 2 (Tập Hai - Kết nối tri thức với cuộc sống, Bài 1–30).
// Bao phủ đầy đủ 4 chủ điểm HK2 (5. Sống để yêu thương, 6. Uống nước nhớ nguồn, 7. Quê hương trong tôi, 8. Vì một thế giới bình yên)
// và các mạch Luyện từ & câu Tập 2: Câu, Chủ ngữ, Vị ngữ, Trạng ngữ (thời gian, nơi chốn, nguyên nhân, mục đích, phương tiện),
// Dấu ngoặc kép, Dấu ngoặc đơn, Lựa chọn từ ngữ & Đọc hiểu ngữ cảnh.
;(function (root) {
    const definitions = [
        ['hk2_sentence_parts', 'TV11 · Chủ ngữ và vị ngữ trong câu', 'Trắc nghiệm', 1],
        ['hk2_reading_word_choice', 'TV12 · Đọc hiểu và lựa chọn từ ngữ Tập 2', 'Trắc nghiệm', 1],
        ['hk2_adverbial_time_place', 'TV13 · Trạng ngữ chỉ thời gian, nơi chốn', 'Trắc nghiệm', 11],
        ['hk2_adverbial_cause_purpose_means', 'TV14 · Trạng ngữ chỉ nguyên nhân, mục đích, phương tiện', 'Trắc nghiệm', 15],
        ['hk2_punctuation_quotes_parens', 'TV15 · Công dụng dấu ngoặc kép và dấu ngoặc đơn', 'Trắc nghiệm', 19]
    ].map(([key, name, type, from]) => Object.freeze({ id: `vietnamese.${key}`, key, name, type, from }));

    const PAIRS = Object.freeze({
        hk2_sentence_parts: [
            [
                {
                    id: 'tv4-hk2-sp-1a', from: 1,
                    passage: 'Mùa xuân, những chồi non bắt đầu nhú lên xanh biếc trên cành cây cổ thụ.',
                    prompt: 'Bộ phận chủ ngữ trong câu văn trên là từ ngữ nào?',
                    answer: 'những chồi non',
                    options: ['những chồi non', 'Mùa xuân', 'bắt đầu nhú lên xanh biếc', 'trên cành cây cổ thụ'],
                    explanation: 'Chủ ngữ "những chồi non" nêu sự vật được nói đến trong câu (trả lời câu hỏi Cái gì?).'
                },
                {
                    id: 'tv4-hk2-sp-1b', from: 1,
                    passage: 'Mùa xuân, những chồi non bắt đầu nhú lên xanh biếc trên cành cây cổ thụ.',
                    prompt: 'Bộ phận vị ngữ trong câu văn trên nêu nội dung gì?',
                    answer: 'Hoạt động, trạng thái nhú lên xanh biếc của chồi non',
                    options: ['Hoạt động, trạng thái nhú lên xanh biếc của chồi non', 'Thời gian diễn ra sự việc', 'Tên riêng của cây cổ thụ', 'Lời dẫn trực tiếp của nhân vật'],
                    explanation: 'Vị ngữ "bắt đầu nhú lên xanh biếc trên cành cây cổ thụ" nêu trạng thái của chủ ngữ.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-sp-2a', from: 1,
                    passage: 'Danh y Hải Thượng Lãn Ông tận tình cứu chữa cho những người dân nghèo.',
                    prompt: 'Ai là chủ ngữ được nói đến trong câu văn trên?',
                    answer: 'Danh y Hải Thượng Lãn Ông',
                    options: ['Danh y Hải Thượng Lãn Ông', 'tận tình cứu chữa', 'những người dân nghèo', 'cho những người dân'],
                    explanation: '"Danh y Hải Thượng Lãn Ông" trả lời cho câu hỏi Ai? nên là chủ ngữ của câu.'
                },
                {
                    id: 'tv4-hk2-sp-2b', from: 1,
                    passage: 'Danh y Hải Thượng Lãn Ông tận tình cứu chữa cho những người dân nghèo.',
                    prompt: 'Bộ phận nào là vị ngữ của câu văn trên?',
                    answer: 'tận tình cứu chữa cho những người dân nghèo',
                    options: ['tận tình cứu chữa cho những người dân nghèo', 'Danh y Hải Thượng Lãn Ông', 'Hải Thượng Lãn Ông tận tình', 'những người dân nghèo'],
                    explanation: 'Vị ngữ trả lời câu hỏi Làm gì?, nêu việc làm cao đẹp của Hải Thượng Lãn Ông.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-sp-3a', from: 1,
                    passage: 'Những chú ngựa biên phòng bền bỉ tuần tra dọc theo sườn núi cao.',
                    prompt: 'Chủ ngữ của câu văn trên là cụm từ nào?',
                    answer: 'Những chú ngựa biên phòng',
                    options: ['Những chú ngựa biên phòng', 'bền bỉ tuần tra', 'dọc theo sườn núi cao', 'sườn núi cao'],
                    explanation: '"Những chú ngựa biên phòng" là sự vật thực hiện hoạt động được nêu ở vị ngữ.'
                },
                {
                    id: 'tv4-hk2-sp-3b', from: 1,
                    passage: 'Những chú ngựa biên phòng bền bỉ tuần tra dọc theo sườn núi cao.',
                    prompt: 'Vị ngữ "bền bỉ tuần tra dọc theo sườn núi cao" trả lời cho câu hỏi nào?',
                    answer: 'Làm gì?',
                    options: ['Làm gì?', 'Con gì?', 'Khi nào?', 'Vì sao?'],
                    explanation: 'Vị ngữ bắt đầu bằng cụm động từ "bền bỉ tuần tra" trả lời cho câu hỏi Làm gì?.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-sp-4a', from: 1,
                    passage: 'Cây đa quê hương tỏa bóng mát rượi xuống bến nước đầu làng.',
                    prompt: 'Trong câu văn trên, đâu là bộ phận chủ ngữ?',
                    answer: 'Cây đa quê hương',
                    options: ['Cây đa quê hương', 'tỏa bóng mát rượi', 'xuống bến nước đầu làng', 'bến nước đầu làng'],
                    explanation: '"Cây đa quê hương" nêu sự vật chính được miêu tả trong câu.'
                },
                {
                    id: 'tv4-hk2-sp-4b', from: 1,
                    passage: 'Cây đa quê hương tỏa bóng mát rượi xuống bến nước đầu làng.',
                    prompt: 'Đâu là bộ phận vị ngữ của câu văn trên?',
                    answer: 'tỏa bóng mát rượi xuống bến nước đầu làng',
                    options: ['tỏa bóng mát rượi xuống bến nước đầu làng', 'Cây đa quê hương', 'Cây đa quê hương tỏa bóng', 'đầu làng'],
                    explanation: '"tỏa bóng mát rượi xuống bến nước đầu làng" nêu hoạt động, đặc điểm của cây đa.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-sp-5a', from: 1,
                    passage: 'Tiếng ru ấm áp của mẹ đưa em vào giấc ngủ bình yên.',
                    prompt: 'Bộ phận chủ ngữ trong câu văn trên là cụm từ nào?',
                    answer: 'Tiếng ru ấm áp của mẹ',
                    options: ['Tiếng ru ấm áp của mẹ', 'đưa em vào giấc ngủ bình yên', 'giấc ngủ bình yên', 'của mẹ'],
                    explanation: '"Tiếng ru ấm áp của mẹ" trả lời câu hỏi Cái gì? và làm chủ ngữ của câu.'
                },
                {
                    id: 'tv4-hk2-sp-5b', from: 1,
                    passage: 'Tiếng ru ấm áp của mẹ đưa em vào giấc ngủ bình yên.',
                    prompt: 'Dòng nào xác định đúng vị ngữ của câu văn trên?',
                    answer: 'đưa em vào giấc ngủ bình yên',
                    options: ['đưa em vào giấc ngủ bình yên', 'Tiếng ru ấm áp', 'của mẹ đưa em', 'bình yên'],
                    explanation: '"đưa em vào giấc ngủ bình yên" nêu tác động của tiếng ru đối với em bé.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-sp-6a', from: 1,
                    passage: 'Những trái bưởi chín vàng đung đưa nhẹ nhàng trong nắng thu.',
                    prompt: 'Chủ ngữ trong câu văn trên là cụm từ nào?',
                    answer: 'Những trái bưởi chín vàng',
                    options: ['Những trái bưởi chín vàng', 'đung đưa nhẹ nhàng', 'trong nắng thu', 'nhẹ nhàng trong nắng thu'],
                    explanation: '"Những trái bưởi chín vàng" là sự vật được nêu hoạt động ở vị ngữ.'
                },
                {
                    id: 'tv4-hk2-sp-6b', from: 1,
                    passage: 'Những trái bưởi chín vàng đung đưa nhẹ nhàng trong nắng thu.',
                    prompt: 'Để câu văn hoàn chỉnh về cấu tạo, hai thành phần chính bắt buộc phải có là gì?',
                    answer: 'Chủ ngữ và vị ngữ',
                    options: ['Chủ ngữ và vị ngữ', 'Trạng ngữ và dấu ngoặc kép', 'Hai trạng ngữ liên tiếp', 'Từ cảm thán và dấu chấm than'],
                    explanation: 'Hai thành phần chính tạo nên nòng cốt câu kể Tiếng Việt là chủ ngữ và vị ngữ.'
                }
            ]
        ],
        hk2_reading_word_choice: [
            [
                {
                    id: 'tv4-hk2-rw-1a', from: 1,
                    passage: 'Ngoài đảo Trường Sa xa xôi, cây bàng vuông vẫn vươn cành xanh tốt giữa gió biển mặn mòi.',
                    prompt: 'Từ ngữ nào trong câu thể hiện sức sống mạnh mẽ của cây bàng vuông nơi biển đảo?',
                    answer: 'vươn cành xanh tốt',
                    options: ['vươn cành xanh tốt', 'xa xôi', 'mặn mòi', 'ngoài đảo'],
                    explanation: 'Cụm từ "vươn cành xanh tốt" khắc họa sức sống kiên cường của cây giữa nắng gió Trường Sa.'
                },
                {
                    id: 'tv4-hk2-rw-1b', from: 1,
                    passage: 'Ngoài đảo Trường Sa xa xôi, cây bàng vuông vẫn vươn cành xanh tốt giữa gió biển mặn mòi.',
                    prompt: 'Từ nào có thể thay thế cho từ "xa xôi" mà không làm đổi nghĩa cơ bản của câu?',
                    answer: 'xa tắp',
                    options: ['xa tắp', 'gần gũi', 'chật hẹp', 'ồn ào'],
                    explanation: '"xa tắp" cùng trường nghĩa chỉ khoảng cách rất xa ngoài khơi với "xa xôi".'
                }
            ],
            [
                {
                    id: 'tv4-hk2-rw-2a', from: 1,
                    passage: 'Khu vườn nhỏ của ông lúc nào cũng rộn rã tiếng chim hót và thoang thoảng hương hoa bưởi.',
                    prompt: 'Từ láy nào trong câu gợi tả âm thanh vui tươi, náo nức của tiếng chim?',
                    answer: 'rộn rã',
                    options: ['rộn rã', 'thoang thoảng', 'khu vườn', 'hoa bưởi'],
                    explanation: '"rộn rã" là từ láy gợi tả âm thanh nhiều, liên tiếp và tươi vui.'
                },
                {
                    id: 'tv4-hk2-rw-2b', from: 1,
                    passage: 'Khu vườn nhỏ của ông lúc nào cũng rộn rã tiếng chim hót và thoang thoảng hương hoa bưởi.',
                    prompt: 'Vì sao tác giả chọn từ "thoang thoảng" để tả hương hoa bưởi?',
                    answer: 'Vì gợi được mùi hương nhẹ nhàng, dịu mát lan tỏa theo làn gió',
                    options: ['Vì gợi được mùi hương nhẹ nhàng, dịu mát lan tỏa theo làn gió', 'Vì tả màu sắc rực rỡ của cánh hoa', 'Vì tả kích thước to lớn của cây bưởi', 'Vì chỉ thời gian buổi trưa nắng gắt'],
                    explanation: '"thoang thoảng" diễn tả chính xác mùi hương nhẹ, lúc rõ lúc dịu của hoa bưởi trong vườn.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-rw-3a', from: 1,
                    passage: 'Những cánh buồm nâu căng gió lướt nhanh trên mặt biển lấp lánh ánh nắng mai.',
                    prompt: 'Động từ nào diễn tả chuyển động nhanh, nhẹ và êm của cánh buồm trên mặt biển?',
                    answer: 'lướt',
                    options: ['lướt', 'lấp lánh', 'nâu', 'ánh nắng mai'],
                    explanation: 'Động từ "lướt" gợi hình ảnh con thuyền trôi nhanh, êm ái trên mặt nước.'
                },
                {
                    id: 'tv4-hk2-rw-3b', from: 1,
                    passage: 'Những cánh buồm nâu căng gió lướt nhanh trên mặt biển lấp lánh ánh nắng mai.',
                    prompt: 'Từ láy "lấp lánh" trong câu dùng để miêu tả vẻ đẹp của sự vật nào?',
                    answer: 'Mặt biển dưới ánh nắng mai',
                    options: ['Mặt biển dưới ánh nắng mai', 'Màu nâu của vải buồm', 'Tiếng sóng vỗ vào bờ', 'Cột buồm bằng gỗ'],
                    explanation: '"lấp lánh" gợi ánh sáng phản chiếu lung linh trên mặt biển buổi bình minh.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-rw-4a', from: 1,
                    passage: 'Trên thảo nguyên xanh mênh mông, từng đàn hươu và ngựa vằn thảnh thơi gặm cỏ trong khu bảo tồn.',
                    prompt: 'Từ ngữ nào diễn tả cuộc sống yên bình, không bị đe dọa của các loài vật trong khu bảo tồn?',
                    answer: 'thảnh thơi',
                    options: ['thảnh thơi', 'mênh mông', 'từng đàn', 'gặm cỏ'],
                    explanation: '"thảnh thơi" thể hiện sự thư thái, an toàn của động vật hoang dã khi được bảo vệ.'
                },
                {
                    id: 'tv4-hk2-rw-4b', from: 1,
                    passage: 'Trên thảo nguyên xanh mênh mông, từng đàn hươu và ngựa vằn thảnh thơi gặm cỏ trong khu bảo tồn.',
                    prompt: 'Từ nào phù hợp nhất để thay cho từ "mênh mông" khi tả không gian thảo nguyên rộng lớn?',
                    answer: 'bát ngát',
                    options: ['bát ngát', 'nhỏ nhắn', 'ngắn ngủi', 'vội vàng'],
                    explanation: '"bát ngát" đồng nghĩa với "mênh mông", tả khoảng không gian trải rộng tới tận chân trời.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-rw-5a', from: 1,
                    passage: 'Chiếc cầu tre nhỏ bắc qua dòng kênh xanh in bóng hàng dừa nghiêng mình soi nước.',
                    prompt: 'Trong câu văn trên, hình ảnh nào được miêu tả bằng biện pháp nhân hoá?',
                    answer: 'Hàng dừa nghiêng mình soi nước',
                    options: ['Hàng dừa nghiêng mình soi nước', 'Chiếc cầu tre nhỏ', 'Dòng kênh xanh', 'Bắc qua dòng kênh'],
                    explanation: 'Cụm từ "nghiêng mình soi nước" gắn hoạt động của con người cho hàng dừa.'
                },
                {
                    id: 'tv4-hk2-rw-5b', from: 1,
                    passage: 'Chiếc cầu tre nhỏ bắc qua dòng kênh xanh in bóng hàng dừa nghiêng mình soi nước.',
                    prompt: 'Câu văn trên gợi lên khung cảnh đặc trưng của vùng nào?',
                    answer: 'Làng quê yên bình gắn với dòng kênh và hàng dừa',
                    options: ['Làng quê yên bình gắn với dòng kênh và hàng dừa', 'Khu phố đông đúc xe cộ giờ tan tầm', 'Đỉnh núi phủ băng tuyết quanh năm', 'Nhà máy công nghiệp hiện đại'],
                    explanation: 'Cầu tre, dòng kênh xanh và hàng dừa là những hình ảnh thân thuộc của quê hương Việt Nam.'
                }
            ]
        ],
        hk2_adverbial_time_place: [
            [
                {
                    id: 'tv4-hk2-tp-1a', from: 11,
                    passage: 'Sáng tháng Năm, tiếng chim hót vang lừng trên những vòm cây quanh Lăng Bác.',
                    prompt: 'Bộ phận trạng ngữ "Sáng tháng Năm" bổ sung thông tin gì cho câu?',
                    answer: 'Thời gian diễn ra sự việc',
                    options: ['Thời gian diễn ra sự việc', 'Nguyên nhân của sự việc', 'Phương tiện thực hiện hoạt động', 'Mục đích của hoạt động'],
                    explanation: '"Sáng tháng Năm" trả lời câu hỏi Khi nào? nên là trạng ngữ chỉ thời gian.'
                },
                {
                    id: 'tv4-hk2-tp-1b', from: 11,
                    passage: 'Sáng tháng Năm, tiếng chim hót vang lừng trên những vòm cây quanh Lăng Bác.',
                    prompt: 'Dấu câu nào dùng để ngăn cách trạng ngữ "Sáng tháng Năm" với chủ ngữ và vị ngữ?',
                    answer: 'Dấu phẩy',
                    options: ['Dấu phẩy', 'Dấu ngoặc kép', 'Dấu chấm hỏi', 'Dấu hai chấm'],
                    explanation: 'Trạng ngữ đứng đầu câu thường được ngăn cách với nòng cốt câu bằng dấu phẩy.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-tp-2a', from: 11,
                    passage: 'Trên cánh đồng làng, các bác nông dân đang khẩn trương thu hoạch lúa chín.',
                    prompt: 'Trạng ngữ "Trên cánh đồng làng" thuộc loại trạng ngữ nào?',
                    answer: 'Trạng ngữ chỉ nơi chốn',
                    options: ['Trạng ngữ chỉ nơi chốn', 'Trạng ngữ chỉ thời gian', 'Trạng ngữ chỉ mục đích', 'Trạng ngữ chỉ nguyên nhân'],
                    explanation: '"Trên cánh đồng làng" trả lời câu hỏi Ở đâu?, xác định địa điểm diễn ra hoạt động.'
                },
                {
                    id: 'tv4-hk2-tp-2b', from: 11,
                    passage: 'Trên cánh đồng làng, các bác nông dân đang khẩn trương thu hoạch lúa chín.',
                    prompt: 'Bộ phận chủ ngữ đứng ngay sau trạng ngữ trong câu trên là gì?',
                    answer: 'các bác nông dân',
                    options: ['các bác nông dân', 'Trên cánh đồng làng', 'đang khẩn trương thu hoạch', 'lúa chín'],
                    explanation: 'Sau dấu phẩy ngăn cách trạng ngữ là chủ ngữ "các bác nông dân".'
                }
            ],
            [
                {
                    id: 'tv4-hk2-tp-3a', from: 11,
                    passage: 'Chiều thu mát mẻ, dọc bờ đê xanh mướt, lũ trẻ ríu rít thả diều.',
                    prompt: 'Trong câu văn trên có những trạng ngữ nào?',
                    answer: 'Chiều thu mát mẻ (thời gian) và dọc bờ đê xanh mướt (nơi chốn)',
                    options: [
                        'Chiều thu mát mẻ (thời gian) và dọc bờ đê xanh mướt (nơi chốn)',
                        'lũ trẻ và ríu rít thả diều',
                        'Chỉ có một trạng ngữ là lũ trẻ',
                        'xanh mướt và thả diều'
                    ],
                    explanation: 'Câu có hai trạng ngữ liên tiếp nêu rõ cả thời gian ("Chiều thu mát mẻ") và nơi chốn ("dọc bờ đê xanh mướt").'
                },
                {
                    id: 'tv4-hk2-tp-3b', from: 11,
                    passage: 'Chiều thu mát mẻ, dọc bờ đê xanh mướt, lũ trẻ ríu rít thả diều.',
                    prompt: 'Trạng ngữ chỉ nơi chốn trong câu trên trả lời cho câu hỏi nào?',
                    answer: 'Ở đâu?',
                    options: ['Ở đâu?', 'Bao giờ?', 'Bằng gì?', 'Để làm gì?'],
                    explanation: '"dọc bờ đê xanh mướt" xác định nơi lũ trẻ thả diều (trả lời câu hỏi Ở đâu?).'
                }
            ]
        ],
        hk2_adverbial_cause_purpose_means: [
            [
                {
                    id: 'tv4-hk2-cpm-1a', from: 15,
                    passage: 'Nhờ sự chăm sóc tận tình của ông, vườn cây ăn quả luôn xanh tốt quanh năm.',
                    prompt: 'Trạng ngữ "Nhờ sự chăm sóc tận tình của ông" bổ sung ý nghĩa gì cho câu?',
                    answer: 'Chỉ nguyên nhân',
                    options: ['Chỉ nguyên nhân', 'Chỉ thời gian', 'Chỉ nơi chốn', 'Chỉ phương tiện'],
                    explanation: 'Trạng ngữ mở đầu bằng từ "Nhờ..." giải thích nguyên nhân khiến vườn cây xanh tốt.'
                },
                {
                    id: 'tv4-hk2-cpm-1b', from: 15,
                    passage: 'Nhờ sự chăm sóc tận tình của ông, vườn cây ăn quả luôn xanh tốt quanh năm.',
                    prompt: 'Trạng ngữ chỉ nguyên nhân thường trả lời cho câu hỏi nào?',
                    answer: 'Vì sao / Nhờ đâu?',
                    options: ['Vì sao / Nhờ đâu?', 'Khi nào?', 'Ở đâu?', 'Bằng gì?'],
                    explanation: 'Các trạng ngữ mở đầu bằng Vì, Nhờ, Tại... trả lời câu hỏi Vì sao? hoặc Nhờ đâu?.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-cpm-2a', from: 15,
                    passage: 'Để bảo vệ môi trường biển, các bạn nhỏ cùng nhau thu gom rác nhựa dọc bãi cát.',
                    prompt: 'Bộ phận "Để bảo vệ môi trường biển" là loại trạng ngữ nào?',
                    answer: 'Trạng ngữ chỉ mục đích',
                    options: ['Trạng ngữ chỉ mục đích', 'Trạng ngữ chỉ nơi chốn', 'Trạng ngữ chỉ thời gian', 'Trạng ngữ chỉ phương tiện'],
                    explanation: 'Mở đầu bằng "Để...", bộ phận này nêu mục đích của hoạt động thu gom rác nhựa.'
                },
                {
                    id: 'tv4-hk2-cpm-2b', from: 15,
                    passage: 'Để bảo vệ môi trường biển, các bạn nhỏ cùng nhau thu gom rác nhựa dọc bãi cát.',
                    prompt: 'Trạng ngữ chỉ mục đích trả lời cho câu hỏi nào dưới đây?',
                    answer: 'Để làm gì?',
                    options: ['Để làm gì?', 'Bao giờ?', 'Ở đâu?', 'Bằng cái gì?'],
                    explanation: 'Trạng ngữ chỉ mục đích luôn trả lời cho câu hỏi Để làm gì? hoặc Nhằm mục đích gì?.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-cpm-3a', from: 17,
                    passage: 'Bằng đôi bàn tay khéo léo, nghệ nhân làng nghề đã tạo nên những chiếc nón lá thanh tao.',
                    prompt: 'Trạng ngữ "Bằng đôi bàn tay khéo léo" thuộc nhóm trạng ngữ nào?',
                    answer: 'Trạng ngữ chỉ phương tiện',
                    options: ['Trạng ngữ chỉ phương tiện', 'Trạng ngữ chỉ thời gian', 'Trạng ngữ chỉ mục đích', 'Trạng ngữ chỉ nơi chốn'],
                    explanation: 'Trạng ngữ mở đầu bằng "Bằng..." nêu phương tiện thực hiện hoạt động sáng tạo của nghệ nhân.'
                },
                {
                    id: 'tv4-hk2-cpm-3b', from: 17,
                    passage: 'Bằng đôi bàn tay khéo léo, nghệ nhân làng nghề đã tạo nên những chiếc nón lá thanh tao.',
                    prompt: 'Trạng ngữ chỉ phương tiện thường mở đầu bằng những từ nào?',
                    answer: 'Bằng, với',
                    options: ['Bằng, với', 'Khi, lúc', 'Để, nhằm', 'Trên, dưới'],
                    explanation: 'Trạng ngữ chỉ phương tiện thường bắt đầu bằng từ "Bằng" hoặc "Với" (trả lời câu hỏi Bằng gì? / Với cái gì?).'
                }
            ]
        ],
        hk2_punctuation_quotes_parens: [
            [
                {
                    id: 'tv4-hk2-pq-1a', from: 19,
                    passage: 'Bác Hồ từng căn dặn thiếu nhi: "Non sông Việt Nam có trở nên tươi đẹp hay không chính là nhờ một phần lớn ở công học tập của các em."',
                    prompt: 'Dấu ngoặc kép trong câu văn trên có công dụng gì?',
                    answer: 'Đánh dấu lời nói trực tiếp của Bác Hồ',
                    options: ['Đánh dấu lời nói trực tiếp của Bác Hồ', 'Đánh dấu tên một bức tranh', 'Chú thích năm sinh của nhân vật', 'Ngăn cách trạng ngữ với chủ ngữ'],
                    explanation: 'Dấu ngoặc kép đi sau dấu hai chấm dùng để dẫn lại nguyên văn lời căn dặn của Bác Hồ.'
                },
                {
                    id: 'tv4-hk2-pq-1b', from: 19,
                    passage: 'Bác Hồ từng căn dặn thiếu nhi: "Non sông Việt Nam có trở nên tươi đẹp hay không chính là nhờ một phần lớn ở công học tập của các em."',
                    prompt: 'Khi dẫn lời nói trực tiếp trong dấu ngoặc kép như câu trên, trước dấu ngoặc kép thường đặt dấu câu nào?',
                    answer: 'Dấu hai chấm',
                    options: ['Dấu hai chấm', 'Dấu chấm hỏi', 'Dấu chấm phẩy', 'Dấu ngoặc đơn'],
                    explanation: 'Dấu hai chấm đặt trước dấu ngoặc kép báo hiệu bộ phận theo sau là lời dẫn trực tiếp.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-pq-2a', from: 21,
                    passage: 'Hải Thượng Lãn Ông (1720 – 1791) là danh y nổi tiếng bậc nhất trong lịch sử y học nước ta.',
                    prompt: 'Dấu ngoặc đơn trong câu văn trên được dùng để làm gì?',
                    answer: 'Đánh dấu phần chú thích năm sinh, năm mất của Hải Thượng Lãn Ông',
                    options: [
                        'Đánh dấu phần chú thích năm sinh, năm mất của Hải Thượng Lãn Ông',
                        'Đánh dấu lời đối thoại trực tiếp giữa hai nhân vật',
                        'Đánh dấu tên một tác phẩm âm nhạc',
                        'Kết thúc một câu hỏi'
                    ],
                    explanation: 'Dấu ngoặc đơn dùng để đóng khung phần thông tin giải thích, bổ sung thêm cho từ ngữ đứng trước.'
                },
                {
                    id: 'tv4-hk2-pq-2b', from: 21,
                    passage: 'Hải Thượng Lãn Ông (1720 – 1791) là danh y nổi tiếng bậc nhất trong lịch sử y học nước ta.',
                    prompt: 'Nếu lược bỏ phần nằm trong dấu ngoặc đơn "(1720 – 1791)" thì cấu tạo chính của câu như thế nào?',
                    answer: 'Câu vẫn đủ chủ ngữ, vị ngữ và giữ nguyên ý chính',
                    options: [
                        'Câu vẫn đủ chủ ngữ, vị ngữ và giữ nguyên ý chính',
                        'Câu bị mất hoàn toàn chủ ngữ',
                        'Câu bị mất hoàn toàn vị ngữ',
                        'Câu biến thành câu hỏi'
                    ],
                    explanation: 'Phần trong dấu ngoặc đơn là phần chú thích phụ nên khi lược bỏ, nòng cốt câu vẫn trọn vẹn.'
                }
            ],
            [
                {
                    id: 'tv4-hk2-pq-3a', from: 21,
                    passage: 'Em rất yêu thích bài thơ "Cây đa quê hương" của nhà thơ Nguyễn Trọng Tạo (in trong sách Tiếng Việt 4, Tập hai).',
                    prompt: 'Dấu ngoặc kép quanh cụm từ "Cây đa quê hương" dùng để đánh dấu điều gì?',
                    answer: 'Tên một tác phẩm văn học (bài thơ)',
                    options: ['Tên một tác phẩm văn học (bài thơ)', 'Phần chú thích xuất xứ', 'Trạng ngữ chỉ thời gian', 'Câu cảm thán'],
                    explanation: 'Dấu ngoặc kép được dùng để đánh dấu tên tác phẩm, bài thơ, quyển sách, tờ báo được dẫn trong câu.'
                },
                {
                    id: 'tv4-hk2-pq-3b', from: 21,
                    passage: 'Em rất yêu thích bài thơ "Cây đa quê hương" của nhà thơ Nguyễn Trọng Tạo (in trong sách Tiếng Việt 4, Tập hai).',
                    prompt: 'Phần đặt trong dấu ngoặc đơn ở cuối câu trên bổ sung thông tin gì?',
                    answer: 'Chú thích nguồn sách in bài thơ',
                    options: ['Chú thích nguồn sách in bài thơ', 'Lời nói trực tiếp của tác giả', 'Chủ ngữ chính của câu', 'Vị ngữ chính của câu'],
                    explanation: 'Cụm từ trong dấu ngoặc đơn chú thích rõ nơi xuất bản/in bài thơ được nhắc tới.'
                }
            ]
        ]
    });

    const hk2Lessons = () => (root.app?.constants?.lessonCatalog?.['4']?.vietnamese?.hk2 || [])
        .flatMap(entry => entry.lessons.map(lesson => ({ ...lesson, topic: entry.topic })));

    const numberOf = lesson => Number(String(lesson?.id || lesson || '').match(/-hk2-b(\d+)$/)?.[1] || 0);

    const shuffle = (values, random) => {
        const copy = [...values];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    function eligiblePairs(definition, lessonNumber) {
        const list = PAIRS[definition.key] || [];
        return list.filter(pair => pair.every(part => lessonNumber >= part.from));
    }

    function makeQuestion(definition, lesson, parts, random) {
        const passage = parts[0].passage || '';
        const subquestions = shuffle(parts, random).map((part, index) => ({
            id: part.id,
            introducedAt: part.from,
            prompt: part.prompt,
            answer: part.answer,
            options: shuffle(part.options, random),
            explanation: part.explanation,
            passage,
            label: 'ab'[index]
        }));
        const q = `${definition.name.replace(/^TV\d+ · /, '')}. Mỗi ý đúng được 0,5 điểm.`;
        return {
            classlevel: 'Lớp 4',
            subject: 'Tiếng Việt',
            semester: 'Học kỳ 2',
            topic: lesson.topic,
            lesson: lesson.id,
            templateId: definition.id,
            quickPractice: true,
            type: definition.type,
            q,
            passage,
            subquestions,
            partAnswerCounts: [1, 1],
            options: [],
            ans: subquestions.map(p => p.answer).join(' | '),
            explanation: subquestions.map(p => `${p.label}) ${p.explanation}`).join('\n'),
            source: {
                kind: 'reviewed-practice-hk2',
                curriculum: 'Tiếng Việt 4 tập hai · Kết nối tri thức',
                recordIds: subquestions.map(p => p.id)
            },
            templateVariables: { question: q }
        };
    }

    function resolveContext(templateId, config = {}) {
        const definition = definitions.find(d => d.id === templateId);
        const all = hk2Lessons();
        const lesson = all.find(l => l.id === config.lesson) || all.find(l => numberOf(l) >= (definition?.from || 1));
        const num = numberOf(lesson);
        if (!definition || !lesson || num < definition.from) {
            throw new Error('Template không thuộc bài học Tiếng Việt học kì II đã chọn.');
        }
        const pairs = eligiblePairs(definition, num);
        if (!pairs.length) {
            throw new Error('Chưa đủ cặp câu hỏi đã kiểm chứng cho bài học Tiếng Việt HK2 này.');
        }
        return { definition, lesson, pairs };
    }

    function generateQuestion(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        const chosen = ctx.pairs[Math.floor(random() * ctx.pairs.length)];
        return makeQuestion(ctx.definition, ctx.lesson, chosen, random);
    }

    function getQuestionVariants(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        return ctx.pairs.map(pair => makeQuestion(ctx.definition, ctx.lesson, pair, random));
    }

    function validateQuestion(question) {
        const definition = definitions.find(d => d.id === question?.templateId);
        const lesson = hk2Lessons().find(l => l.id === question?.lesson);
        if (!definition || !lesson || !question.quickPractice || question.type !== definition.type) {
            return 'Câu hỏi HK2 không thuộc bộ luyện tập Tiếng Việt Tập 2 đã kiểm chứng.';
        }
        if (question.classlevel !== 'Lớp 4' || question.subject !== 'Tiếng Việt' || question.semester !== 'Học kỳ 2' || question.topic !== lesson.topic) {
            return 'Thông tin chương trình HK2 không khớp.';
        }
        if (!Array.isArray(question.subquestions) || question.subquestions.length !== 2 || JSON.stringify(question.partAnswerCounts) !== '[1,1]') {
            return 'Câu hỏi Tiếng Việt HK2 cần đúng hai ý độc lập.';
        }
        if (question.subquestions[0].id === question.subquestions[1].id) {
            return 'Hai câu con HK2 bị trùng.';
        }
        for (const [idx, part] of question.subquestions.entries()) {
            if (part.label !== 'ab'[idx] || !Array.isArray(part.options) || part.options.filter(o => o === part.answer).length !== 1) {
                return 'Đáp án câu con HK2 không hợp lệ.';
            }
        }
        return '';
    }

    const getDefaultTemplates = () => hk2Lessons().flatMap(lesson => {
        const num = numberOf(lesson);
        return definitions
            .filter(d => num >= d.from && eligiblePairs(d, num).length > 0)
            .map(d => ({
                id: `built-in-${d.id}-${lesson.id}`,
                name: `[${lesson.label}] ${d.name}`,
                classlevel: 'Lớp 4',
                subject: 'Tiếng Việt',
                semester: 'Học kỳ 2',
                topic: lesson.topic,
                lesson: lesson.id,
                question_type: d.type,
                generator_key: d.id,
                prompt_template: '{question}',
                config: { lesson: lesson.id, subquestionCount: 2 },
                is_active: true
            }));
    });

    root.Grade4VietnameseHK2 = Object.freeze({
        templateIds: definitions.map(d => d.id),
        definitions,
        generateQuestion,
        getQuestionVariants,
        getDefaultTemplates,
        validateQuestion
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
