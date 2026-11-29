document.addEventListener('DOMContentLoaded', () => {

    // 1. إخفاء شاشة التحميل بسرعة (0.85 ثانية)
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 350);
        }, 850);
    }

    // 2. تحديث عداد الألعاب الجاهزة تلقائياً بناءً على البطاقات المفتوحة (.playable)
    const playableTiles = document.querySelectorAll('.tile-card.playable');
    const availableCountEl = document.getElementById('availableGamesCount');

    if (availableCountEl) {
        availableCountEl.textContent = playableTiles.length;
    }

    // 3. الفلترة الفورية للمجموعات (الكل / التجمعات / الآركيد)
    const filterTabs = document.querySelectorAll('.filter-tab');
    const matrixGroups = document.querySelectorAll('.matrix-group');

    window.filterGames = function(category) {
        filterTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === category);
        });

        matrixGroups.forEach(group => {
            if (category === 'all' || group.dataset.group === category) {
                group.classList.remove('hidden-by-filter');
            } else {
                group.classList.add('hidden-by-filter');
            }
        });
    };

    // 4. مبدّل مسرح المختارات في الجناح الأيمن (البكج + آي زي كفيز + المافيا)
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
        stageTimer = setInterval(nextFeatured, 5500);
    }

    function resetStageTimer() {
        clearInterval(stageTimer);
        startStageTimer();
    }

    if (stageItems.length > 1) {
        startStageTimer();
    }

    // 5. إضاءة تتبع حركة المؤشر على البطاقات المتاحة وبطاقة البكج
    const interactiveTiles = document.querySelectorAll('.tile-card.playable, .tile-card.bundle-tile');
    interactiveTiles.forEach(tile => {
        tile.addEventListener('mousemove', (e) => {
            const rect = tile.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            tile.style.setProperty('--mouse-x', `${x}px`);
            tile.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 6. الروليت الذكي لاختيار لعبة عشوائية من الألعاب المتاحة (6 ألعاب)
    let isRouletteRunning = false;

    window.pickRandomGame = function() {
        if (isRouletteRunning || playableTiles.length === 0) return;
        isRouletteRunning = true;

        // التأكد من إظهار قسم التجمعات عند تشغيل الروليت
        window.filterGames('all');

        const btn = document.getElementById('rouletteBtn');
        const statusText = document.getElementById('rouletteStatus');
        if (btn) btn.disabled = true;
        if (statusText) statusText.textContent = 'جاري اختيار التحدي المناسب...';

        playableTiles.forEach(t => t.classList.remove('roulette-highlight'));

        const totalSteps = 16;
        const winningIndex = Math.floor(Math.random() * playableTiles.length);
        let step = 0;
        let currentIndex = 0;

        function runStep() {
            playableTiles.forEach(t => t.classList.remove('roulette-highlight'));

            if (step === totalSteps) {
                const chosenTile = playableTiles[winningIndex];
                chosenTile.classList.add('roulette-highlight');

                const gameName = chosenTile.getAttribute('data-game-name') || 'تحدي ريشة';
                if (statusText) {
                    statusText.textContent = `الاختيار لكم: ${gameName}!`;
                }

                chosenTile.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

                setTimeout(() => {
                    isRouletteRunning = false;
                    if (btn) btn.disabled = false;
                }, 750);
                return;
            }

            playableTiles[currentIndex].classList.add('roulette-highlight');
            currentIndex = (currentIndex + 1) % playableTiles.length;
            step++;

            const delay = step > 11 ? 175 + (step - 11) * 40 : 90;
            setTimeout(runStep, delay);
        }

        runStep();
    };

    // 7. إرسال اقتراح لعبة جديدة مباشرة إلى contact@risha.sa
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
            `مرحباً فريق ريشة،\n\n` +
            `اسم اللعبة المقترحة: ${title || 'غير محدد'}\n` +
            `فكرة اللعبة وطريقة اللعب:\n${details || '—'}\n\n` +
            `مرسل عبر بوابة ألعاب ريشة (risha.games)`
        );

        window.location.href = `mailto:contact@risha.sa?subject=${subject}&body=${body}`;
        window.closeModal();
    };

    // 8. إدارة النوافذ المنبثقة (Modals)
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
