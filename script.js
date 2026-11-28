/* ==========================================================================
   LÊ HOÀI NAM — PERSONAL BENTO PORTFOLIO (JAVASCRIPT THUẦN)
   Bao gồm 5 hiệu ứng cốt lõi & trình phát Playlist YouTube IFrame Player API:
   1. Spotlight Glow mượt mà trên nền & viền các thẻ Bento
   2. 3D Tilt nghiêng & nổi nhẹ khi di chuột vào thẻ
   3. Typing Effect (Chữ tự gõ) ở dòng giới thiệu
   4. Scroll Reveal (Fade-in / Slide-up) khi cuộn trang
   5. Chuyển đổi mượt mà giữa chế độ Tối (Dark) và Sáng (Light)
   + Trình phát nhạc YouTube thật (ẩn video), chọn bài nhanh, chỉnh âm lượng
     và sóng nhạc chỉ nhảy khi nhạc thực sự đang phát.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Khởi tạo bộ icon Lucide
  if (window.lucide) {
    window.lucide.createIcons();
  }

  /* ------------------------------------------------------------------------
     TIỆN ÍCH THÔNG BÁO TOAST NHỎ GỌN
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  const toastMsgEl = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     1. HIỆU ỨNG SPOTLIGHT GLOW MƯỢT MÀ (BACKGROUND + VIỀN CÁC THẺ BENTO)
     ------------------------------------------------------------------------ */
  const cursorSpotlight = document.getElementById('cursor-spotlight');
  const bentoCards = Array.from(document.querySelectorAll('.bento-card'));
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.35;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = null;

  function updateSpotlightFrame() {
    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;

    if (cursorSpotlight) {
      cursorSpotlight.style.setProperty('--cursor-x', `${currentX.toFixed(1)}px`);
      cursorSpotlight.style.setProperty('--cursor-y', `${currentY.toFixed(1)}px`);
    }

    bentoCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const localX = currentX - rect.left;
      const localY = currentY - rect.top;
      card.style.setProperty('--mouse-x', `${localX.toFixed(1)}px`);
      card.style.setProperty('--mouse-y', `${localY.toFixed(1)}px`);
      card.style.setProperty('--spotlight-active', '1');
    });

    if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
      rafId = requestAnimationFrame(updateSpotlightFrame);
    } else {
      rafId = null;
    }
  }

  if (hasFinePointer) {
    window.addEventListener('pointermove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(updateSpotlightFrame);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      bentoCards.forEach((card) => card.style.setProperty('--spotlight-active', '0'));
    });
  }

  /* ------------------------------------------------------------------------
     2. HIỆU ỨNG NGHIÊNG 3D (3D TILT) & NỔI NHẸ KHI DI CHUỘT VÀO TỪNG THẺ
     ------------------------------------------------------------------------ */
  if (hasFinePointer) {
    const tiltCards = document.querySelectorAll('.bento-card[data-tilt]');

    tiltCards.forEach((card) => {
      card.addEventListener('pointerenter', () => {
        card.classList.add('is-tilting');
      });

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;

        const maxAngle = rect.width > 560 ? 4.8 : 6.8;
        const rotateX = (-normY * maxAngle * 2).toFixed(2);
        const rotateY = (normX * maxAngle * 2).toFixed(2);

        card.style.transform = `perspective(1000px) translate3d(0, -6px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.012, 1.012, 1.012)`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = 'perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. HIỆU ỨNG CHỮ TỰ GÕ (TYPING EFFECT) Ở DÒNG GIỚI THIỆU BẢN THÂN
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById('typing-text');
  const introPhrases = [
    'Yêu công nghệ, mê thiết kế hiện đại & những điều tinh tế ✨',
    'Tay vợt cầu lông phong trào & nghệ nhân lắp mô hình đêm khuya 🏸',
    'Pha một ly cà phê thơm, bật nhạc hay và tận hưởng cuộc sống ☕',
    'Sẵn sàng bứt tốc chạy deadline với 200% năng lượng tích cực 🔥'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function runTypingLoop() {
    if (!typingEl) return;
    const currentPhrase = introPhrases[phraseIndex];

    if (!isDeleting) {
      charIndex++;
      typingEl.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        setTimeout(runTypingLoop, 2200);
        return;
      }
      setTimeout(runTypingLoop, 45 + Math.random() * 28);
    } else {
      charIndex--;
      typingEl.textContent = currentPhrase.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % introPhrases.length;
        setTimeout(runTypingLoop, 360);
        return;
      }
      setTimeout(runTypingLoop, 22);
    }
  }
  runTypingLoop();

  /* ------------------------------------------------------------------------
     4. HIỆU ỨNG XUẤT HIỆN MƯỢT MÀ (FADE-IN / SLIDE-UP) KHI CUỘN TRANG
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.bento-item');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. NÚT CHUYỂN ĐỔI MƯỢT MÀ GIỮA CHẾ ĐỘ TỐI (DARK) VÀ SÁNG (LIGHT)
     ------------------------------------------------------------------------ */
  const rootHtml = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme, notify = false) {
    rootHtml.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Chế độ Tối' : 'Chế độ Sáng';
    }
    try {
      localStorage.setItem('lhn-portfolio-theme', theme);
    } catch (_) {}
    if (notify) {
      showToast(theme === 'dark' ? '🌙 Đã chuyển sang giao diện Tối' : '☀️ Đã chuyển sang giao diện Sáng');
    }
  }

  let initialTheme = 'dark';
  try {
    const saved = localStorage.getItem('lhn-portfolio-theme');
    if (saved === 'light' || saved === 'dark') {
      initialTheme = saved;
    }
  } catch (_) {}
  applyTheme(initialTheme, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = rootHtml.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (document.startViewTransition) {
        document.startViewTransition(() => applyTheme(nextTheme, true));
      } else {
        applyTheme(nextTheme, true);
      }
    });
  }

  /* ------------------------------------------------------------------------
     TRẠNG THÁI HIỆN TẠI & SỞ THÍCH TƯƠNG TÁC
     ------------------------------------------------------------------------ */
  const statusBtn = document.getElementById('status-switcher');
  const statusText = document.getElementById('status-text');
  const statusDot = document.getElementById('status-dot');

  const statuses = [
    { label: 'Đang chill nghe nhạc 🎧', color: '#10b981' },
    { label: 'Đang chạy deadline 🔥', color: '#f59e0b' },
    { label: 'Đang đi đánh cầu lông 🏸', color: '#06b6d4' },
    { label: 'Đang lắp mô hình Gunpla 🤖', color: '#818cf8' },
    { label: 'Đang pha cà phê thủ công ☕', color: '#c084fc' }
  ];
  let statusIdx = 0;

  if (statusBtn && statusText && statusDot) {
    statusBtn.addEventListener('click', () => {
      statusIdx = (statusIdx + 1) % statuses.length;
      const current = statuses[statusIdx];
      statusText.textContent = current.label;
      statusDot.style.setProperty('--status-color', current.color);
      showToast(`Trạng thái: ${current.label}`);
    });
  }

  const hobbyTags = document.querySelectorAll('.hobby-tag');
  const hobbyNote = document.getElementById('hobby-note');

  hobbyTags.forEach((tag) => {
    const activateHobby = () => {
      hobbyTags.forEach((t) => t.classList.remove('active'));
      tag.classList.add('active');
      const note = tag.getAttribute('data-note');
      if (hobbyNote && note) {
        hobbyNote.textContent = note;
      }
    };
    tag.addEventListener('click', activateHobby);
    tag.addEventListener('pointerenter', activateHobby);
  });

  /* ------------------------------------------------------------------------
     TRÌNH PHÁT PLAYLIST YOUTUBE THẬT (YOUTUBE IFRAME PLAYER API)
     - Ẩn hoàn toàn khung video YouTube
     - Nút Play/Pause, Next, Previous, Tua bài & Thanh chỉnh âm lượng
     - Danh sách bài hát gọn gàng bấm chọn nhanh
     - Sóng nhạc CHỈ nhảy khi nhạc thực sự đang phát (YT.PlayerState.PLAYING)
     ------------------------------------------------------------------------ */
  const playlist = [
    {
      title: 'Kiss Me More',
      artist: 'Doja Cat',
      genre: 'Pop / R&B',
      url: 'https://youtu.be/Ab6E2BsuLJ0?list=RDAb6E2BsuLJ0'
    },
    {
      title: 'Say So',
      artist: 'Doja Cat',
      genre: 'Disco Pop',
      url: 'https://youtu.be/pok8H_KF1FA?list=RDAb6E2BsuLJ0'
    },
    {
      title: 'Anh Đã Chờ Rất Lâu',
      artist: 'Sixkie Dawgz x SS Remix',
      genre: 'V-Pop Remix',
      url: 'https://youtu.be/8Mpe-H0v390?list=RDMM8Mpe-H0v390'
    },
    {
      title: 'Em Đã Bỏ Thuốc Chưa',
      artist: 'HUY PT REMIX',
      genre: 'Chill Remix',
      url: 'https://youtu.be/RjwSOYABjRU?list=RDRjwSOYABjRU'
    },
    {
      title: '先说谎的人 不做你的朋友',
      artist: 'h3R3 × 高旭 (C-Pop Mix)', // Bạn có thể đổi lại thành '???' hoặc tên ca sĩ tùy thích
      genre: 'C-Pop Ballad',
      url: 'https://youtu.be/H63jDvsMurY?list=RDRjwSOYABjRU'
    }
  ];

  // Hàm tự động tách Video ID 11 ký tự từ mọi định dạng link YouTube
  function extractYouTubeId(input) {
    if (!input) return '';
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|v\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  playlist.forEach((item) => {
    item.videoId = extractYouTubeId(item.url);
  });

  // Tham chiếu DOM của thẻ Âm nhạc
  const musicCard = document.getElementById('music-card');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const playIconWrap = document.getElementById('play-icon-wrap');
  const pauseIconWrap = document.getElementById('pause-icon-wrap');
  const prevBtn = document.getElementById('prev-track-btn');
  const nextBtn = document.getElementById('next-track-btn');
  const progressBar = document.getElementById('progress-bar');
  const progressFill = document.getElementById('progress-fill');
  const currentTimeEl = document.getElementById('current-time');
  const totalTimeEl = document.getElementById('total-time');
  const trackTitleEl = document.getElementById('track-title');
  const trackArtistEl = document.getElementById('track-artist');
  const trackGenreEl = document.getElementById('track-genre');
  const musicStateLabel = document.getElementById('music-state-label');
  const openYtLink = document.getElementById('open-yt-link');
  const playlistListEl = document.getElementById('playlist-list');
  const playlistCounterEl = document.getElementById('playlist-counter');

  // Âm lượng
  const muteBtn = document.getElementById('mute-btn');
  const volHighWrap = document.getElementById('vol-high-wrap');
  const volLowWrap = document.getElementById('vol-low-wrap');
  const volMuteWrap = document.getElementById('vol-mute-wrap');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeValueEl = document.getElementById('volume-value');

  let ytPlayer = null;
  let isYtReady = false;
  let pendingAutoPlay = false;
  let currentTrackIndex = 0;
  let isActuallyPlaying = false;
  let progressTimer = null;
  let consecutiveErrors = 0;

  let currentVolume = 80;
  let lastNonZeroVolume = 80;
  let isMuted = false;

  try {
    const savedVol = parseInt(localStorage.getItem('lhn-music-volume'), 10);
    if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 100) {
      currentVolume = savedVol;
      if (savedVol > 0) lastNonZeroVolume = savedVol;
    }
  } catch (_) {}

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const total = Math.floor(sec);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // Khởi tạo giao diện danh sách bài hát gọn gàng
  function renderPlaylistUI() {
    if (!playlistListEl) return;
    playlistListEl.innerHTML = '';

    playlist.forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `playlist-item${idx === currentTrackIndex ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === currentTrackIndex ? 'true' : 'false');

      const numStr = String(idx + 1).padStart(2, '0');
      const badgeInner = idx === currentTrackIndex
        ? `<span class="mini-eq" aria-hidden="true"><span></span><span></span><span></span></span>`
        : numStr;

      btn.innerHTML = `
        <span class="playlist-index-badge">${badgeInner}</span>
        <span class="min-w-0 flex-1">
          <span class="block text-xs font-semibold truncate">${track.title}</span>
          <span class="block text-[10px] truncate" style="color: var(--text-muted);">${track.artist}</span>
        </span>
      `;

      btn.addEventListener('click', () => {
        if (idx === currentTrackIndex) {
          togglePlayPause();
        } else {
          consecutiveErrors = 0;
          selectTrack(idx, true);
        }
      });

      playlistListEl.appendChild(btn);
    });
  }

  // Cập nhật thông tin bài hát đang chọn trên thẻ chính
  function updateTrackMetadataUI() {
    const track = playlist[currentTrackIndex];
    if (trackTitleEl) {
      trackTitleEl.textContent = track.title;
      trackTitleEl.title = `${track.title} - ${track.artist}`;
    }
    if (trackArtistEl) trackArtistEl.textContent = track.artist;
    if (trackGenreEl) trackGenreEl.textContent = track.genre || 'YouTube Audio';
    if (openYtLink) openYtLink.href = track.url;
    if (playlistCounterEl) playlistCounterEl.textContent = `${currentTrackIndex + 1} / ${playlist.length}`;
    renderPlaylistUI();

    // Tự cuộn bài đang chọn vào vùng nhìn thấy của khung danh sách
    if (playlistListEl) {
      const activeEl = playlistListEl.querySelector('.playlist-item.active');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }

  // Đồng bộ trạng thái sóng nhạc nhảy — CHỈ nhảy khi nhạc thực sự đang phát!
  function syncPlaybackVisuals(playing, statusTextMsg) {
    isActuallyPlaying = playing;
    if (musicCard) {
      musicCard.classList.toggle('music-playing', playing);
    }
    if (playIconWrap && pauseIconWrap) {
      playIconWrap.classList.toggle('hidden', playing);
      pauseIconWrap.classList.toggle('hidden', !playing);
      pauseIconWrap.classList.toggle('inline-flex', playing);
    }
    if (musicStateLabel && statusTextMsg) {
      musicStateLabel.textContent = statusTextMsg;
    }
  }

  // Cập nhật thanh tiến trình thời gian thực từ YouTube Player
  function updateProgressFromPlayer() {
    if (!isYtReady || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
    const current = ytPlayer.getCurrentTime() || 0;
    const duration = ytPlayer.getDuration() || 0;

    if (currentTimeEl) currentTimeEl.textContent = formatTime(current);
    if (totalTimeEl) totalTimeEl.textContent = duration > 0 ? formatTime(duration) : '--:--';

    if (progressFill) {
      const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
      progressFill.style.width = `${pct.toFixed(2)}%`;
    }
  }

  function startProgressPolling() {
    stopProgressPolling();
    updateProgressFromPlayer();
    progressTimer = setInterval(updateProgressFromPlayer, 250);
  }

  function stopProgressPolling() {
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
  }

  // Chọn bài hát theo index (autoPlay = true sẽ phát ngay)
  function selectTrack(index, autoPlay = true) {
    currentTrackIndex = (index + playlist.length) % playlist.length;
    updateTrackMetadataUI();

    if (progressFill) progressFill.style.width = '0%';
    if (currentTimeEl) currentTimeEl.textContent = '00:00';
    if (totalTimeEl) totalTimeEl.textContent = '--:--';

    const track = playlist[currentTrackIndex];
    if (!isYtReady || !ytPlayer) {
      pendingAutoPlay = autoPlay;
      syncPlaybackVisuals(false, autoPlay ? 'Đang kết nối YouTube...' : 'Sẵn sàng phát • YouTube Playlist');
      return;
    }

    if (autoPlay) {
      syncPlaybackVisuals(false, 'Đang tải luồng nhạc...');
      ytPlayer.loadVideoById(track.videoId);
    } else {
      syncPlaybackVisuals(false, 'Sẵn sàng phát • YouTube Playlist');
      ytPlayer.cueVideoById(track.videoId);
    }
  }

  function togglePlayPause() {
    if (!isYtReady || !ytPlayer) {
      pendingAutoPlay = !pendingAutoPlay;
      syncPlaybackVisuals(false, pendingAutoPlay ? 'Đang kết nối YouTube...' : 'Đã hủy chờ phát');
      return;
    }

    const state = ytPlayer.getPlayerState();
    if (state === window.YT.PlayerState.PLAYING || state === window.YT.PlayerState.BUFFERING) {
      ytPlayer.pauseVideo();
    } else {
      consecutiveErrors = 0;
      ytPlayer.playVideo();
    }
  }

  // Đồng bộ giao diện & mức âm lượng thực tế trên YouTube Player
  function updateVolumeUI() {
    const effectiveVol = isMuted ? 0 : currentVolume;
    if (volumeSlider) {
      volumeSlider.value = String(effectiveVol);
      volumeSlider.style.setProperty('--vol-pct', `${effectiveVol}%`);
    }
    if (volumeValueEl) {
      volumeValueEl.textContent = `${effectiveVol}%`;
    }
    if (volHighWrap && volLowWrap && volMuteWrap) {
      volMuteWrap.classList.toggle('hidden', effectiveVol !== 0);
      volLowWrap.classList.toggle('hidden', !(effectiveVol > 0 && effectiveVol < 50));
      volHighWrap.classList.toggle('hidden', effectiveVol < 50);
    }
  }

  function applyVolumeToPlayer() {
    updateVolumeUI();
    if (!isYtReady || !ytPlayer) return;
    if (isMuted || currentVolume === 0) {
      ytPlayer.mute();
    } else {
      ytPlayer.unMute();
      ytPlayer.setVolume(currentVolume);
    }
  }

  // Ngăn kéo thanh trượt làm giật hiệu ứng nghiêng 3D
  if (volumeSlider) {
    ['pointerdown', 'pointermove'].forEach((evt) => {
      volumeSlider.addEventListener(evt, (e) => e.stopPropagation());
    });

    volumeSlider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      currentVolume = val;
      if (val > 0) {
        lastNonZeroVolume = val;
        isMuted = false;
      } else {
        isMuted = true;
      }
      try {
        localStorage.setItem('lhn-music-volume', String(currentVolume));
      } catch (_) {}
      applyVolumeToPlayer();
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      if (isMuted || currentVolume === 0) {
        isMuted = false;
        currentVolume = lastNonZeroVolume > 0 ? lastNonZeroVolume : 80;
      } else {
        isMuted = true;
      }
      applyVolumeToPlayer();
    });
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', togglePlayPause);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      consecutiveErrors = 0;
      selectTrack(currentTrackIndex - 1, true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      consecutiveErrors = 0;
      selectTrack(currentTrackIndex + 1, true);
    });
  }

  if (progressBar) {
    progressBar.addEventListener('click', (e) => {
      if (!isYtReady || !ytPlayer || typeof ytPlayer.getDuration !== 'function') return;
      const duration = ytPlayer.getDuration();
      if (!duration || duration <= 0) return;
      const rect = progressBar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const targetSec = ratio * duration;
      ytPlayer.seekTo(targetSec, true);
      updateProgressFromPlayer();
    });
  }

  // Khởi tạo trạng thái ban đầu của UI trước khi API tải xong
  updateTrackMetadataUI();
  updateVolumeUI();
  syncPlaybackVisuals(false, 'Sẵn sàng phát • YouTube Playlist');

  // Tích hợp chính thức YouTube IFrame Player API
  window.onYouTubeIframeAPIReady = function () {
    const playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      playsinline: 1,
      rel: 0
    };
    if (window.location.protocol.startsWith('http')) {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player('yt-player', {
      width: '200',
      height: '200',
      videoId: playlist[currentTrackIndex].videoId,
      playerVars,
      events: {
        onReady: () => {
          isYtReady = true;
          applyVolumeToPlayer();
          updateProgressFromPlayer();
          if (pendingAutoPlay) {
            pendingAutoPlay = false;
            ytPlayer.playVideo();
          } else {
            syncPlaybackVisuals(false, 'Sẵn sàng phát • YouTube Playlist');
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            consecutiveErrors = 0;
            syncPlaybackVisuals(true, 'Đang phát • Sóng nhạc nhảy');
            startProgressPolling();
          } else if (event.data === YTState.PAUSED) {
            syncPlaybackVisuals(false, 'Đang tạm dừng');
            stopProgressPolling();
          } else if (event.data === YTState.BUFFERING) {
            // Đang đệm mạng: chưa phát tiếng nên sóng nhạc vẫn đứng yên
            syncPlaybackVisuals(false, 'Đang tải luồng nhạc...');
          } else if (event.data === YTState.ENDED) {
            syncPlaybackVisuals(false, 'Chuyển bài tiếp theo...');
            stopProgressPolling();
            selectTrack(currentTrackIndex + 1, true);
          } else if (event.data === YTState.CUED) {
            syncPlaybackVisuals(false, 'Sẵn sàng phát • YouTube Playlist');
            stopProgressPolling();
            updateProgressFromPlayer();
          }
        },
        onError: (event) => {
          // Mã lỗi 101 / 150: Chủ sở hữu bản quyền chặn phát nhúng ngoài YouTube
          syncPlaybackVisuals(false, 'Video giới hạn nhúng • Đang chuyển bài...');
          stopProgressPolling();
          consecutiveErrors++;

          const currentTitle = playlist[currentTrackIndex].title;
          if (consecutiveErrors < playlist.length) {
            showToast(`⚠️ "${currentTitle}" bị giới hạn nhúng ngoài YouTube — tự chuyển bài kế tiếp!`);
            setTimeout(() => {
              selectTrack(currentTrackIndex + 1, true);
            }, 1100);
          } else {
            syncPlaybackVisuals(false, 'Bấm biểu tượng góc trên để mở trên YouTube');
            showToast('⚠️ Hãy mở qua localhost (http://) hoặc bấm icon mở trực tiếp YouTube.');
          }
        }
      }
    });
  };

  // Nạp thẻ script YouTube IFrame API bất đồng bộ
  const ytScript = document.createElement('script');
  ytScript.src = 'https://www.youtube.com/iframe_api';
  ytScript.async = true;
  ytScript.onerror = () => {
    syncPlaybackVisuals(false, 'Không kết nối được YouTube API');
  };
  document.head.appendChild(ytScript);

  /* ------------------------------------------------------------------------
     NÚT VẪY TAY CHÀO, SAO CHÉP LIÊN KẾT & ĐỒNG HỒ THỜI GIAN THỰC
     ------------------------------------------------------------------------ */
  const waveBtn = document.getElementById('wave-btn');
  const waveCountEl = document.getElementById('wave-count');
  let waveCount = 128;
  try {
    const savedWaves = parseInt(localStorage.getItem('lhn-wave-count'), 10);
    if (!Number.isNaN(savedWaves) && savedWaves >= 128) waveCount = savedWaves;
  } catch (_) {}
  if (waveCountEl) waveCountEl.textContent = String(waveCount);

  if (waveBtn) {
    waveBtn.addEventListener('click', () => {
      waveCount++;
      if (waveCountEl) waveCountEl.textContent = String(waveCount);
      try {
        localStorage.setItem('lhn-wave-count', String(waveCount));
      } catch (_) {}
      showToast('👋 Cảm ơn bạn đã ghé thăm và gửi lời chào tới Nam!');
    });
  }

  const copyBioBtn = document.getElementById('copy-bio-link');
  if (copyBioBtn) {
    copyBioBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      showToast('🔗 Đã sao chép đường dẫn trang Bio của Lê Hoài Nam!');
    });
  }

  document.querySelectorAll('.copy-quick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy') || '';
      navigator.clipboard?.writeText(value).catch(() => {});
      showToast(`📋 Đã sao chép: ${value}`);
    });
  });

  // Đồng hồ thời gian thực Việt Nam (GMT+7)
  const liveClockEl = document.getElementById('live-clock');
  const liveDateEl = document.getElementById('live-date');
  const dayGreetingEl = document.getElementById('day-greeting');
  const footerYearEl = document.getElementById('footer-year');

  function updateClock() {
    const now = new Date();
    if (liveClockEl) {
      liveClockEl.textContent = now.toLocaleTimeString('vi-VN', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }
    if (liveDateEl) {
      liveDateEl.textContent = now.toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
    if (dayGreetingEl) {
      const h = now.getHours();
      if (h >= 5 && h < 12) dayGreetingEl.textContent = 'Chào buổi sáng ☀️';
      else if (h >= 12 && h < 18) dayGreetingEl.textContent = 'Buổi chiều năng động ⚡';
      else if (h >= 18 && h < 23) dayGreetingEl.textContent = 'Buổi tối thư giãn 🌙';
      else dayGreetingEl.textContent = 'Cú đêm chạy deadline 🦉';
    }
    if (footerYearEl) {
      footerYearEl.textContent = String(now.getFullYear());
    }
  }
  updateClock();
  setInterval(updateClock, 1000);
});
