document.addEventListener('DOMContentLoaded', () => {

    // 1. إخفاء شاشة التحميل بسرعة (0.9 ثانية) لدخول فوري للجلسة
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 400);
        }, 900);
    }

    // 2. عداد اللاعبين المتفاعلين الذكي (يتكيف مع أوقات الذروة ويتغير تدريجياً)
    const playersCountEl = document.getElementById('livePlayersCount');
    if (playersCountEl) {
        const getBaselineRange = () => {
            const now = new Date();
            const hour = now.getHours();
            const day = now.getDay(); // 4 = الخميس، 5 = الجمعة، 6 = السبت
            const isWeekend = (day === 4 || day === 5 || day === 6);

            // أوقات الذروة المسائية (من 8 مساءً إلى 2 فجراً)
            if (hour >= 20 || hour <= 2) {
                return isWeekend ? { min: 135, max: 225 } : { min: 85, max: 165 };
            }
            // فترة العصر وبداية المساء (من 4 عصراً إلى 8 مساءً)
            if (hour >= 16 && hour < 20) {
                return { min: 42, max: 84 };
            }
            // أوقات الصباح والظهيرة الهادئة
            return { min: 14, max: 38 };
        };

        let range = getBaselineRange();
        let currentPlayers = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
        playersCountEl.textContent = currentPlayers;

        setInterval(() => {
            range = getBaselineRange();
            const stepOptions = [-2, -1, 1, 1, 2, 3];
            const delta = stepOptions[Math.floor(Math.random() * stepOptions.length)];
            currentPlayers += delta;

            if (currentPlayers < range.min) currentPlayers = range.min + Math.floor(Math.random() * 4);
            if (currentPlayers > range.max) currentPlayers = range.max - Math.floor(Math.random() * 4);

            playersCountEl.textContent = currentPlayers;
        }, 4800);
    }

    // 3. مبدّل مسرح التحديات في منصة الإطلاق (Launchpad Switcher)
    const switchPills = document.querySelectorAll('.switch-pill');
    const stageItems = document.querySelectorAll('.stage-item');
    let currentStage = 0;
    let stageTimer;

    window.switchFeatured = function(index) {
        currentStage = index;

        switchPills.forEach(pill => {
            pill.classList.toggle('active', Number(pill.dataset.target) === index);
        });

        stageItems.forEach(item => {
            item.classList.toggle('active', Number(item.dataset.stage) === index);
        });

        resetStageTimer();
    };

    function nextFeatured() {
        if (stageItems.length === 0) return;
        const nextIndex = (currentStage + 1) % stageItems.length;
        window.switchFeatured(nextIndex);
    }

    function startStageTimer() {
        stageTimer = setInterval(nextFeatured, 6000);
    }

    function resetStageTimer() {
        clearInterval(stageTimer);
        startStageTimer();
    }

    if (stageItems.length > 1) {
        startStageTimer();
    }

    // 4. إضاءة تتبع حركة المؤشر على بطاقات الألعاب المتاحة
    const playableCards = document.querySelectorAll('.game-card.playable');
    playableCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 5. الروليت الذكي لاختيار لعبة عشوائية للجلسة
    let isRouletteRunning = false;

    window.pickRandomGame = function() {
        if (isRouletteRunning || playableCards.length === 0) return;
        isRouletteRunning = true;

        const btn = document.getElementById('rouletteBtn');
        const statusText = document.getElementById('rouletteStatus');
        if (btn) btn.disabled = true;
        if (statusText) statusText.textContent = 'جاري اختيار التحدي المناسب...';

        // إزالة أي تمييز سابق
        playableCards.forEach(c => c.classList.remove('roulette-highlight'));

        const totalSteps = 16;
        const winningIndex = Math.floor(Math.random() * playableCards.length);
        let step = 0;
        let currentIndex = 0;

        function runStep() {
            playableCards.forEach(c => c.classList.remove('roulette-highlight'));

            if (step === totalSteps) {
                const chosenCard = playableCards[winningIndex];
                chosenCard.classList.add('roulette-highlight');

                const gameName = chosenCard.getAttribute('data-game-name') || 'تحدي ريشه';
                if (statusText) {
                    statusText.textContent = `الاختيار لكم: ${gameName}!`;
                }

                chosenCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

                setTimeout(() => {
                    isRouletteRunning = false;
                    if (btn) btn.disabled = false;
                }, 800);
                return;
            }

            playableCards[currentIndex].classList.add('roulette-highlight');
            currentIndex = (currentIndex + 1) % playableCards.length;
            step++;

            // تباطؤ تدريجي في الخطوات الأخيرة لزيادة التشويق
            const delay = step > 11 ? 180 + (step - 11) * 45 : 95;
            setTimeout(runStep, delay);
        }

        runStep();
    };

    // 6. إرسال اقتراح لعبة جديدة مباشرة إلى contact@risha.sa
    window.sendGameIdea = function() {
        const titleInput = document.getElementById('ideaTitle');
        const detailsInput = document.getElementById('ideaDetails');

        const title = titleInput ? titleInput.value.trim() : '';
        const details = detailsInput ? detailsInput.value.trim() : '';

        if (!title && !details) {
            if (titleInput) titleInput.focus();
            return;
        }

        const subject = encodeURIComponent(`اقتراح لعبة جديدة: ${title || 'فكرة من لاعب'}`);
        const body = encodeURIComponent(
            `مرحباً فريق ريشه،\n\n` +
            `اسم اللعبة المقترحة: ${title || 'غير محدد'}\n` +
            `فكرة اللعبة وطريقة اللعب:\n${details || '—'}\n\n` +
            `مرسل عبر بوابة ألعاب ريشه (risha.games)`
        );

        window.location.href = `mailto:contact@risha.sa?subject=${subject}&body=${body}`;
        window.closeModal();
    };

    // 7. إدارة النوافذ المنبثقة (Modals)
    window.openModal = function(id) {
        const modal = document.getElementById('modal-' + id);
        if (modal) {
            modal.style.display = 'flex';
        }
    };

    window.closeModal = function() {
        document.querySelectorAll('.modal').forEach(m => {
            m.style.display = 'none';
        });
    };

    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            window.closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            window.closeModal();
        }
    });
});
