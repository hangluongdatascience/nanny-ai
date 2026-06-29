export interface MilestoneItem {
  id: string;
  minAge: number; // minimum recommended starting age in months
  maxAge: number; // maximum recommended age to achieve in months
  category: 'gross_motor' | 'fine_motor' | 'language' | 'cognitive_social';
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  redFlagVi: string; // warning if not achieved by maxAge
  redFlagEn: string;
}

export const DEVELOPMENTAL_MILESTONES: MilestoneItem[] = [
  // 0-3 Months
  {
    id: 'm_03_head_lift',
    minAge: 0,
    maxAge: 3,
    category: 'gross_motor',
    titleVi: 'Nâng đầu khi nằm sấp',
    titleEn: 'Lifts head when on tummy',
    descVi: 'Bé có thể tự nâng đầu lên góc khoảng 45 độ và giữ vững một lúc khi nằm sấp.',
    descEn: 'Baby can lift head to about 45 degrees and support themselves briefly while lying on stomach.',
    redFlagVi: 'Sau 3 tháng bé vẫn không thể nâng đầu hoặc đầu rũ sang hai bên khi nằm sấp.',
    redFlagEn: 'By 3 months, baby cannot lift head or head flops back/sides when on stomach.'
  },
  {
    id: 'm_03_roll_side',
    minAge: 0,
    maxAge: 3,
    category: 'gross_motor',
    titleVi: 'Lật nghiêng người',
    titleEn: 'Rolls to side',
    descVi: 'Bé bắt đầu biết nghiêng hông, lật nghiêng người từ nằm ngửa sang một bên.',
    descEn: 'Baby starts to tilt hips, rolling from back to their side.',
    redFlagVi: 'Sau 4 tháng toàn thân bé vẫn đơ cứng, không thể tự xoay nghiêng.',
    redFlagEn: 'By 4 months, body is rigid and baby cannot turn to side.'
  },
  {
    id: 'm_03_open_hand',
    minAge: 0,
    maxAge: 3,
    category: 'fine_motor',
    titleVi: 'Xòe mở rộng bàn tay',
    titleEn: 'Opens and relaxes hands',
    descVi: 'Bé bắt đầu thả lỏng bàn tay, xòe ngón tay ra thay vì luôn nắm chặt như lúc sơ sinh.',
    descEn: 'Baby relaxes hands, opening up fingers rather than keeping fists constantly clenched.',
    redFlagVi: 'Bàn tay luôn nắm chặt cứng quá mức sau 3 tháng.',
    redFlagEn: 'Hands remain tightly fisted and stiff after 3 months.'
  },
  {
    id: 'm_03_gaze_track',
    minAge: 0,
    maxAge: 3,
    category: 'cognitive_social',
    titleVi: 'Nhìn theo chuyển động',
    titleEn: 'Tracks faces and movement',
    descVi: 'Mắt bé biết di chuyển theo hướng chuyển động của khuôn mặt mẹ hoặc đồ chơi có màu sắc sặc sỡ.',
    descEn: 'Baby tracks moving faces or colorful objects with their eyes.',
    redFlagVi: 'Mắt bé lờ đờ, không phản ứng với khuôn mặt người đối diện ở cự ly gần.',
    redFlagEn: 'Baby has unresponsive gaze, does not look at faces nearby.'
  },
  {
    id: 'm_03_social_smile',
    minAge: 1,
    maxAge: 3,
    category: 'cognitive_social',
    titleVi: 'Mỉm cười xã hội',
    titleEn: 'Social smile',
    descVi: 'Bé mỉm cười đáp lại khi nhìn thấy mẹ hoặc khi được mẹ nói chuyện trò đùa ấm áp.',
    descEn: 'Baby smiles in response to seeing parents or hearing gentle, playful talking.',
    redFlagVi: 'Bé không cười, không có tương tác biểu lộ cảm xúc vui mừng sau 3 tháng.',
    redFlagEn: 'No smiling or responsive emotional interaction by 3 months.'
  },
  {
    id: 'm_03_cooing',
    minAge: 1,
    maxAge: 3,
    category: 'language',
    titleVi: 'Phát âm ê a nói chuyện',
    titleEn: 'Cooing and making sounds',
    descVi: 'Bé biết phát ra các âm thanh họng nhẹ nhàng như "ê", "a", "u" khi nghe người lớn nói chuyện.',
    descEn: 'Baby utters soft vowel sounds like "ooh", "aah", "ee" when spoken to.',
    redFlagVi: 'Bé im lặng hoàn toàn, không phát ra bất kỳ âm thanh ê a nào khi thức chơi.',
    redFlagEn: 'Baby remains silent and does not coo or make sounds when awake.'
  },

  // 4-6 Months
  {
    id: 'm_46_roll_tummy',
    minAge: 4,
    maxAge: 6,
    category: 'gross_motor',
    titleVi: 'Lật lẫy sấp hoàn toàn',
    titleEn: 'Rolls over fully',
    descVi: 'Bé có thể lật sấp hoàn toàn từ tư thế nằm ngửa và tự rút tay ra thoải mái.',
    descEn: 'Baby can roll over completely from back to tummy and free their arms easily.',
    redFlagVi: 'Tròn 6 tháng bé vẫn chưa thể tự lẫy lật ngửa sấp, cơ thể yếu rũ.',
    redFlagEn: 'By 6 months, baby cannot roll over or lacks trunk control.'
  },
  {
    id: 'm_46_chest_up',
    minAge: 4,
    maxAge: 6,
    category: 'gross_motor',
    titleVi: 'Chống tay nâng ngực cao',
    titleEn: 'Pushes chest up',
    descVi: 'Khi sấp, bé có thể chống hai cẳng tay hoặc lòng bàn tay xuống sàn để nâng ngực và đầu lên cao.',
    descEn: 'When on tummy, pushes chest and head up using arms for support.',
    redFlagVi: 'Không thể nâng đỡ nửa thân trên khi nằm sấp.',
    redFlagEn: 'Cannot lift upper torso when lying on stomach.'
  },
  {
    id: 'm_46_reach_toy',
    minAge: 4,
    maxAge: 6,
    category: 'fine_motor',
    titleVi: 'Với tay cầm nắm đồ chơi',
    titleEn: 'Reaches for objects',
    descVi: 'Bé có thể chủ động giơ tay ra với và nắm lấy đồ chơi đặt ngay trước mặt mình.',
    descEn: 'Baby actively reaches out and grabs toys placed in front of them.',
    redFlagVi: 'Bé không biết giơ tay với hoặc không có hứng thú với đồ vật trước mắt.',
    redFlagEn: 'Does not reach for objects or show interest in toys near them.'
  },
  {
    id: 'm_46_mouth_object',
    minAge: 4,
    maxAge: 6,
    category: 'fine_motor',
    titleVi: 'Đưa đồ vật vào miệng gặm',
    titleEn: 'Brings objects to mouth',
    descVi: 'Bé đưa tay hoặc bất cứ đồ chơi cầm được vào miệng để khám phá vị giác.',
    descEn: 'Baby brings their hands or grabbed toys to mouth to explore.',
    redFlagVi: 'Không có khả năng điều khiển tay đưa vật gì vào miệng.',
    redFlagEn: 'Inability to coordinate hands to bring anything to mouth.'
  },
  {
    id: 'm_46_sound_turn',
    minAge: 4,
    maxAge: 6,
    category: 'cognitive_social',
    titleVi: 'Quay đầu tìm tiếng động',
    titleEn: 'Turns head to sounds',
    descVi: 'Bé lập tức quay đầu hướng tai về phía phát ra âm thanh lạ hoặc tiếng mẹ gọi.',
    descEn: 'Baby immediately turns their head toward a sound source or voice.',
    redFlagVi: 'Thờ ơ, không phản ứng trước các âm thanh to hoặc giọng nói bất ngờ.',
    redFlagEn: 'Unresponsive to loud noises or sudden voices.'
  },
  {
    id: 'm_46_laugh_loud',
    minAge: 4,
    maxAge: 6,
    category: 'language',
    titleVi: 'Cười thành tiếng to',
    titleEn: 'Laughs aloud',
    descVi: 'Bé cười phát ra âm thanh giòn giã rộn rã khi được cù lét hoặc làm trò đùa.',
    descEn: 'Baby emits loud giggling or laughing sounds when tickled or played with.',
    redFlagVi: 'Không cười thành tiếng, nét mặt vô cảm lờ đờ.',
    redFlagEn: 'Does not laugh aloud or show happy facial expressions.'
  },

  // 7-9 Months
  {
    id: 'm_79_sit_unsupported',
    minAge: 7,
    maxAge: 9,
    category: 'gross_motor',
    titleVi: 'Ngồi vững không đỡ',
    titleEn: 'Sits without support',
    descVi: 'Bé có thể tự ngồi thẳng lưng độc lập, giữ thăng bằng tốt để hai tay cầm đồ chơi chơi đùa.',
    descEn: 'Baby can sit upright independently, maintaining balance while hands are free to play.',
    redFlagVi: 'Đến 9 tháng bé vẫn không thể ngồi vững dù chỉ vài giây, người đổ rũ về trước.',
    redFlagEn: 'By 9 months, baby cannot sit unsupported even for a few seconds.'
  },
  {
    id: 'm_79_crawl_scoot',
    minAge: 7,
    maxAge: 9,
    category: 'gross_motor',
    titleVi: 'Bò lê hoặc trườn sấp',
    titleEn: 'Crawls or tummy-slides',
    descVi: 'Bé biết trườn bằng bụng hoặc phối hợp tay chân để bò tiến lên phía trước.',
    descEn: 'Baby slides on belly or coordinates hands and knees to crawl forward.',
    redFlagVi: 'Không tự dịch chuyển thân dưới, không có nỗ lực di chuyển tiến hoặc lùi.',
    redFlagEn: 'Does not attempt to move or slide across the floor.'
  },
  {
    id: 'm_79_hand_transfer',
    minAge: 7,
    maxAge: 9,
    category: 'fine_motor',
    titleVi: 'Chuyển đồ chơi giữa hai tay',
    titleEn: 'Transfers objects between hands',
    descVi: 'Bé biết cầm đồ chơi bằng tay này và tự chuyển sang tay kia một cách trơn tru.',
    descEn: 'Baby can hold an object in one hand and pass it smoothly to the other hand.',
    redFlagVi: 'Chỉ biết dùng một tay, tay còn lại không có khả năng cầm nắm hoặc phối hợp.',
    redFlagEn: 'Uses only one hand exclusively, other hand remains weak or unused.'
  },
  {
    id: 'm_79_double_babble',
    minAge: 7,
    maxAge: 9,
    category: 'language',
    titleVi: 'Bập bẹ âm đôi (ba-ba, ma-ma)',
    titleEn: 'Babbles double syllables',
    descVi: 'Bé bắt đầu phát âm bập bẹ chuỗi âm kép dài như "ba-ba-ba", "da-da-da", "ma-ma".',
    descEn: 'Baby begins babbling double consonant-vowel combinations like "ba-ba", "da-da", "ma-ma".',
    redFlagVi: 'Đến 9 tháng không hề bập bẹ phụ âm, chỉ im lặng hoặc rên rỉ.',
    redFlagEn: 'By 9 months, baby does not babble consonants at all.'
  },
  {
    id: 'm_79_stranger_anxiety',
    minAge: 7,
    maxAge: 9,
    category: 'cognitive_social',
    titleVi: 'Biết e dè người lạ',
    titleEn: 'Stranger awareness/anxiety',
    descVi: 'Bé thể hiện sự ôm chặt lấy mẹ hoặc e dè, quấy khóc nhẹ khi có người lạ tiến lại gần muốn bế.',
    descEn: 'Baby shows hesitation, clings to parents, or fusses when a stranger approaches.',
    redFlagVi: 'Hoàn toàn vô cảm, ai bế cũng được, không phân biệt người thân và người lạ.',
    redFlagEn: 'Shows zero preference for caregivers, lacks attachment signs.'
  },
  {
    id: 'm_79_peek_a_boo',
    minAge: 7,
    maxAge: 9,
    category: 'cognitive_social',
    titleVi: 'Chơi ú òa vui mừng',
    titleEn: 'Plays Peek-a-boo',
    descVi: 'Bé hiểu và cực kỳ phấn khích thích thú khi chơi trò giấu mặt sau bàn tay "ú òa".',
    descEn: 'Baby understands and displays absolute delight playing peek-a-boo.',
    redFlagVi: 'Không có tương tác trò chơi hai chiều, ánh mắt không chú ý hành động của bố mẹ.',
    redFlagEn: 'No two-way social play interaction, lack of shared attention.'
  },

  // 10-12 Months
  {
    id: 'm_1012_pull_stand',
    minAge: 10,
    maxAge: 12,
    category: 'gross_motor',
    titleVi: 'Bám vịn tự đứng dậy',
    titleEn: 'Pulls up to stand',
    descVi: 'Bé biết tự vịn tay vào thành giường, cũi hoặc ghế sofa để kéo người tự đứng vững.',
    descEn: 'Baby can pull themselves up to stand using sturdy furniture for support.',
    redFlagVi: 'Đến 12 tháng bé không thể bám vịn đứng dậy, chân yếu rũ không đỡ nổi trọng lượng.',
    redFlagEn: 'By 12 months, baby cannot support weight on legs or pull to stand.'
  },
  {
    id: 'm_1012_cruise_steps',
    minAge: 10,
    maxAge: 12,
    category: 'gross_motor',
    titleVi: 'Đi men theo đồ đạc',
    titleEn: 'Cruises around furniture',
    descVi: 'Bé biết bám một tay đi ngang ven theo thành giường, ghế sofa để di chuyển qua lại.',
    descEn: 'Baby walks sideways while holding onto furniture walls/tables.',
    redFlagVi: 'Không thể bước dời chân khi được đỡ nách.',
    redFlagEn: 'Cannot take steps when supported under arms.'
  },
  {
    id: 'm_1012_pincer_grasp',
    minAge: 9,
    maxAge: 12,
    category: 'fine_motor',
    titleVi: 'Bốc nhón bằng 2 ngón tay',
    titleEn: 'Fine pincer grasp',
    descVi: 'Bé sử dụng ngón trỏ và ngón cái để nhặt những mẩu thức ăn hoặc món đồ nhỏ chính xác.',
    descEn: 'Baby uses thumb and index finger to pick up small snacks or tiny pieces.',
    redFlagVi: 'Không thể nhặt đồ vật nhỏ bằng ngón tay mà chỉ cào cả bàn tay vụng về.',
    redFlagEn: 'Cannot pick up small items using fingers, only rakes with whole palm.'
  },
  {
    id: 'm_1012_first_words',
    minAge: 10,
    maxAge: 12,
    category: 'language',
    titleVi: 'Nói 1-2 từ đơn có nghĩa',
    titleEn: 'Says 1-2 meaningful single words',
    descVi: 'Bé gọi rõ ràng "ba", "bà", "mẹ" tương ứng với đúng người chứ không chỉ phát âm vô thức.',
    descEn: 'Baby addresses caregiver with specific words like "mama", "dada" with intention.',
    redFlagVi: 'Đến 12 tháng không biết phát bất cứ từ đơn nào có nghĩa, không hiểu từ "không".',
    redFlagEn: 'No single words with meaning by 12 months, does not understand simple gestures.'
  },
  {
    id: 'm_1012_wave_clap',
    minAge: 10,
    maxAge: 12,
    category: 'cognitive_social',
    titleVi: 'Biết vẫy tay và vỗ tay',
    titleEn: 'Waves bye-bye and claps',
    descVi: 'Bé biết vỗ tay khen ngợi hoặc tự giơ tay vẫy chào khi nghe bảo "chào tạm biệt bé đi".',
    descEn: 'Baby claps when happy and waves hands to say "bye-bye" on command.',
    redFlagVi: 'Không biết bắt chước các cử chỉ vẫy tay, vỗ tay đơn giản.',
    redFlagEn: 'Does not wave, clap, or mimic any hand movements.'
  },
  {
    id: 'm_1012_point_finger',
    minAge: 10,
    maxAge: 12,
    category: 'cognitive_social',
    titleVi: 'Chỉ ngón tay xin đồ',
    titleEn: 'Points to request',
    descVi: 'Bé biết dùng ngón tay trỏ chỉ thẳng vào món đồ chơi hoặc bình sữa nằm ngoài tầm với để đòi hỏi.',
    descEn: 'Baby uses index finger to point at desired objects or food outside reach.',
    redFlagVi: 'Đến 1 tuổi không biết chỉ ngón tay bộc lộ mong muốn giao tiếp xã hội.',
    redFlagEn: 'By 12 months, does not point with finger to show things or ask.'
  },

  // 13-18 Months
  {
    id: 'm_1318_walk_alone',
    minAge: 13,
    maxAge: 18,
    category: 'gross_motor',
    titleVi: 'Tự đi bộ vững vàng',
    titleEn: 'Walks independently',
    descVi: 'Bé tự đi độc lập nhiều bước liên tục không cần dắt tay, đi thăng bằng vững.',
    descEn: 'Baby walks several steps independently without holding hands or wobbling.',
    redFlagVi: 'Đến 18 tháng bé vẫn chưa thể tự bước đi một mình.',
    redFlagEn: 'By 18 months, baby is still unable to walk independently.'
  },
  {
    id: 'm_1318_stack_blocks',
    minAge: 14,
    maxAge: 18,
    category: 'fine_motor',
    titleVi: 'Xếp chồng 2-3 khối hộp',
    titleEn: 'Stacks 2-3 toy blocks',
    descVi: 'Bé biết nhặt và xếp chồng khéo léo 2 đến 3 khối hộp gỗ hoặc nhựa lên nhau không đổ.',
    descEn: 'Baby coordinates stacking 2 or 3 block toys on top of each other.',
    redFlagVi: 'Không thể phối hợp hai bàn tay để đặt xếp đồ chồng lên.',
    redFlagEn: 'Cannot coordinate hands to stack or construct basic items.'
  },
  {
    id: 'm_1318_follow_command',
    minAge: 13,
    maxAge: 18,
    category: 'language',
    titleVi: 'Hiểu mệnh lệnh 1 bước',
    titleEn: 'Follows 1-step directions',
    descVi: 'Bé hiểu và thực hiện đúng chỉ dẫn của mẹ như: "Đưa bóng cho mẹ", "Cất đồ chơi vào rổ".',
    descEn: 'Baby understands and executes simple 1-step requests like "Give me the ball".',
    redFlagVi: 'Không hiểu tiếng mẹ nói, không có phản xạ tương tác ngôn ngữ.',
    redFlagEn: 'Does not seem to understand spoken instructions.'
  },
  {
    id: 'm_1318_point_body',
    minAge: 13,
    maxAge: 18,
    category: 'cognitive_social',
    titleVi: 'Chỉ đúng bộ phận cơ thể',
    titleEn: 'Points to body parts',
    descVi: 'Bé biết chỉ vào mắt, mũi, tai hoặc miệng của mình khi được mẹ hỏi "Mắt bé đâu?".',
    descEn: 'Baby can point to correct body parts (eyes, nose, mouth) when asked.',
    redFlagVi: 'Thờ ơ với việc học hỏi các từ ngữ xung quanh.',
    redFlagEn: 'Shows poor interest in surrounding objects or labels.'
  },

  // 19-24 Months
  {
    id: 'm_1924_run_steady',
    minAge: 19,
    maxAge: 24,
    category: 'gross_motor',
    titleVi: 'Chạy chậm bước nhỏ',
    titleEn: 'Runs steadily',
    descVi: 'Bé có thể chạy chậm, kiểm soát được quán tính thăng bằng tốt mà ít bị ngã.',
    descEn: 'Baby runs with short steps, controlling balance without falling easily.',
    redFlagVi: 'Sau 2 tuổi dáng đi lảo đảo bất thường, thường xuyên tự vấp ngã liên tục.',
    redFlagEn: 'Unsteady, awkward gait, falling down constantly after 24 months.'
  },
  {
    id: 'm_1924_word_phrases',
    minAge: 19,
    maxAge: 24,
    category: 'language',
    titleVi: 'Nói cụm 2 từ ghép',
    titleEn: 'Says 2-word short phrases',
    descVi: 'Bé nói được cụm từ ngắn ghép nối nhu cầu như "bế con", "ăn cơm", "bố đi", "uống sữa".',
    descEn: 'Baby joins two words together to request things, like "go out", "eat rice", "more milk".',
    redFlagVi: 'Sau 2 tuổi không bộc lộ được cụm từ nào ngoài bắt chước vẹt âm thanh.',
    redFlagEn: 'Cannot combine two words together or only repeats parrot-like words after 24m.'
  },
  {
    id: 'm_1924_stack_six',
    minAge: 20,
    maxAge: 24,
    category: 'fine_motor',
    titleVi: 'Xếp chồng 4-6 khối hộp',
    titleEn: 'Stacks 4-6 blocks',
    descVi: 'Sự khéo léo tăng cao, bé có thể xếp chồng từ 4 đến 6 hộp đồ chơi thăng bằng thẳng hàng.',
    descEn: 'Fine motor coordination allows baby to stack 4 to 6 blocks smoothly.',
    redFlagVi: 'Vận động tinh vụng về nghiêm trọng, không thể chồng nổi 2 khối.',
    redFlagEn: 'Severe coordination delay, cannot stack even 2 items.'
  },
  {
    id: 'm_1924_imitate_chores',
    minAge: 19,
    maxAge: 24,
    category: 'cognitive_social',
    titleVi: 'Bắt chước việc nhà',
    titleEn: 'Mimics simple chores',
    descVi: 'Bé thích lấy chổi quét nhà, dùng khăn lau bàn bắt chước giống hệt hành động của người lớn.',
    descEn: 'Baby delights in copying adults sweeping, dusting, or wiping surfaces.',
    redFlagVi: 'Thiếu hoàn toàn sự quan sát bắt chước hành vi của người xung quanh.',
    redFlagEn: 'Does not observe or copy social actions of adults.'
  }
];
