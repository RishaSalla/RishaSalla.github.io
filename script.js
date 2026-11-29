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

    // 2. تحديث عداد الألعاب الجاهزة تلقائياً (ألعاب المسرح العلوي + البطاقات المفتوحة)
    const stageItems = document.querySelectorAll('.stage-item');
    const playableTiles = document.querySelectorAll('.tile-card.playable');
    const availableCountEl = document.getElementById('availableGamesCount');

    if (availableCountEl) {
        availableCountEl.textContent = stageItems.length + playableTiles.length;
    }

    // 3. الفلترة الفورية لبطاقات المصفوفة داخل الشاشة الواحدة
    const filterTabs = document.querySelectorAll('.filter-tab');
    const allTiles = document.querySelectorAll('.tile-card');

    window.filterGames = function(category) {
        filterTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === category);
        });

        allTiles.forEach(tile => {
            if (category === 'all' || tile.dataset.category === category) {
                tile.classList.remove('hidden-by-filter');
            } else {
                tile.classList.add('hidden-by-filter');
            }
        });
    };

    // 4. مبدّل مسرح الإطلاق في الجناح الأيمن (آي زي كفيز / المافيا)
    const switchPills = document.querySelectorAll('.switch-pill');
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

    // 5. إضاءة تتبع حركة المؤشر على بطاقات المصفوفة المتاحة
    playableTiles.forEach(tile => {
        tile.addEventListener('mousemove', (e) => {
            const rect = tile.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            tile.style.setProperty('--mouse-x', `${x}px`);
            tile.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 6. الروليت الذكي الشامل (يشمل ألعاب المسرح العلوي + ألعاب المصفوفة المفتوحة)
    let isRouletteRunning = false;

    window.pickRandomGame = function() {
        const featuredStageBox = document.querySelector('.featured-stage');
        const pool = [
            ...Array.from(stageItems).map((item, idx) => ({
                type: 'stage',
                index: idx,
                name: item.getAttribute('data-game-name') || 'تحدي مميز',
                el: featuredStageBox
            })),
            ...Array.from(playableTiles).map(tile => ({
                type: 'tile',
                name: tile.getAttribute('data-game-name') || 'تحدي ريشه',
                el: tile
            }))
        ];

        if (isRouletteRunning || pool.length === 0) return;
        isRouletteRunning = true;

        // إعادة الفلتر إلى "الكل" لضمان ظهور البطاقة المختارة
        window.filterGames('all');

        const btn = document.getElementById('rouletteBtn');
        const statusText = document.getElementById('rouletteStatus');
        if (btn) btn.disabled = true;
        if (statusText) statusText.textContent = 'جاري اختيار التحدي المناسب...';

        const clearHighlights = () => {
            if (featuredStageBox) featuredStageBox.classList.remove('roulette-highlight');
            playableTiles.forEach(t => t.classList.remove('roulette-highlight'));
        };

        clearHighlights();

        const totalSteps = 16;
        const winningIndex = Math.floor(Math.random() * pool.length);
        let step = 0;
        let currentIndex = 0;

        function runStep() {
            clearHighlights();

            if (step === totalSteps) {
                const winner = pool[winningIndex];
                if (winner.type === 'stage') {
                    window.switchFeatured(winner.index);
                }
                if (winner.el) {
                    winner.el.classList.add('roulette-highlight');
                    winner.el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
                if (statusText) {
                    statusText.textContent = `الاختيار لكم: ${winner.name}!`;
                }

                setTimeout(() => {
                    isRouletteRunning = false;
                    if (btn) btn.disabled = false;
                }, 750);
                return;
            }

            const current = pool[currentIndex];
            if (current.type === 'stage') {
                window.switchFeatured(current.index);
            }
            if (current.el) {
                current.el.classList.add('roulette-highlight');
            }

            currentIndex = (currentIndex + 1) % pool.length;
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
            `مرحباً فريق ريشه،\n\n` +
            `اسم اللعبة المقترحة: ${title || 'غير محدد'}\n` +
            `فكرة اللعبة وطريقة اللعب:\n${details || '—'}\n\n` +
            `مرسل عبر بوابة ألعاب ريشه (risha.games)`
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
