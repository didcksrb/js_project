'use strict';

/* -------------------------
  1. 전역 상태
------------------------- */
let currentUser = null;  
let userPlaylists = {};  
let selectedEmotion = "happy";

/* -------------------------
  2. DOM 요소
------------------------- */
const app = document.getElementById('app');
const loginBtn = document.getElementById('loginBtn');

/* -------------------------
  3. 기본 감정 재생목록
------------------------- */
const defaultPlaylists = {
  happy: [
    { id: 'h1', title: '행복한 하루', artist: 'BTS' },
    { id: 'h2', title: 'Smile Again', artist: '아이유' }
  ],
  sad: [
    { id: 's1', title: '눈물이 난다', artist: '폴킴' },
    { id: 's2', title: '그때의 우리', artist: '정승환' }
  ]
};

/* -------------------------
  4. 초기 실행
------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  restoreLogin();
  renderPlaylistPage(selectedEmotion);
});

/* -------------------------
  5. 로그인 이벤트
------------------------- */
loginBtn.addEventListener('click', () => {
  currentUser ? logoutUser() : loginUser();
});

/* -------------------------
  6. 로그인 / 로그아웃
------------------------- */
function loginUser() {
  const name = prompt("닉네임을 입력하세요:");
  if (!name) return;

  currentUser = name.trim();
  localStorage.setItem("currentUser", currentUser);

  loadUserData();
  loginBtn.textContent = `${currentUser} 로그아웃`;

  renderPlaylistPage(selectedEmotion);
}

function logoutUser() {
  saveUserData();
  currentUser = null;
  loginBtn.textContent = "로그인";

  renderPlaylistPage(selectedEmotion);
}

/* -------------------------
  7. localStorage 저장/로드
------------------------- */
function restoreLogin() {
  const saved = localStorage.getItem("currentUser");
  if (!saved) return;

  currentUser = saved;
  loginBtn.textContent = `${currentUser} 로그아웃`;
  loadUserData();
}

function loadUserData() {
  userPlaylists =
    JSON.parse(localStorage.getItem(`${currentUser}_playlist`) || '{}');
}

function saveUserData() {
  if (!currentUser) return;
  localStorage.setItem(`${currentUser}_playlist`, JSON.stringify(userPlaylists));
}

/* -------------------------
  8. 기본 재생목록 (유튜브 스타일)
------------------------- */
function renderPlaylistPage(emotion) {
  const list = defaultPlaylists[emotion];

  app.innerHTML = `
    <h2>${getEmotionName(emotion)} 기본 재생목록</h2>

    <div class="playlist-container">
      ${list.map(song => `
        <div class="playlist-item">
          <div class="thumbnail"></div>

          <div class="song-info">
            <div class="song-title">${song.title}</div>
            <div class="song-artist">${song.artist}</div>
          </div>

          ${currentUser ? `<button class="add-btn" data-id="${song.id}">+ 추가</button>` : ""}
        </div>
      `).join('')}
    </div>

    ${currentUser ? `<button id="myListBtn" class="view-mylist">내 재생목록 보기</button>` : ""}
  `;

  if (currentUser) {
    document.querySelectorAll('.add-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const song = list.find(s => s.id === btn.dataset.id);
        addToMyPlaylist(song);
      });
    });

    document.getElementById('myListBtn')?.addEventListener('click', renderMyPlaylist);
  }
}

/* -------------------------
  9. 감정 텍스트 변환
------------------------- */
function getEmotionName(e) {
  return {
    happy: '행복 😊',
    sad: '슬픔 😢'
  }[e];
}

/* -------------------------
  10. 내 재생목록 (유튜브 카드 스타일)
------------------------- */
function addToMyPlaylist(song) {
  if (!userPlaylists[selectedEmotion]) {
    userPlaylists[selectedEmotion] = [];
  }

  const exists = userPlaylists[selectedEmotion].some(s => s.id === song.id);
  if (exists) return alert("이미 내 재생목록에 있습니다.");

  userPlaylists[selectedEmotion].push(song);
  saveUserData();
  alert(`"${song.title}" 추가됨`);
}

function renderMyPlaylist() {
  const list = userPlaylists[selectedEmotion] || [];

  app.innerHTML = `
    <h2>${currentUser}님의 재생목록</h2>

    <div class="playlist-container">
      ${
        list.length > 0
          ? list.map(song => `
            <div class="playlist-item">
              <div class="thumbnail"></div>

              <div class="song-info">
                <div class="song-title">${song.title}</div>
                <div class="song-artist">${song.artist}</div>
              </div>

              <button class="del-btn" data-id="${song.id}">삭제</button>
            </div>
          `).join('')
          : `<p>내 재생목록이 비어 있습니다.</p>`
      }
    </div>

    <button id="backBtn" class="back-btn">← 기본 목록으로 돌아가기</button>
  `;

  // 삭제 버튼
  document.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      userPlaylists[selectedEmotion] = list.filter(s => s.id !== btn.dataset.id);
      saveUserData();
      renderMyPlaylist();
    });
  });

  document.getElementById('backBtn').addEventListener('click', () =>
    renderPlaylistPage(selectedEmotion)
  );
}

