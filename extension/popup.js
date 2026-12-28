const STORAGE_KEY = 'ssalmeok_profile_v1';
const FIELDS = ['name', 'gender', 'phone', 'email', 'birthYear', 'handle', 'address'];

const statusEl = document.getElementById('statusMsg');

function setStatus(msg, isError = false) {
  statusEl.style.color = isError ? '#fb7185' : '#34d399';
  statusEl.textContent = msg;
}

function readForm() {
  const profile = {};
  for (const f of FIELDS) {
    profile[f] = (document.getElementById(f).value || '').trim();
  }
  profile.autoFillOnOpen = document.getElementById('autoFillOnOpen').checked;
  return profile;
}

async function saveProfile() {
  const profile = readForm();
  await chrome.storage.local.set({ [STORAGE_KEY]: profile });
  return profile;
}

async function loadProfile() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  const profile = data[STORAGE_KEY] || {};
  for (const f of FIELDS) {
    if (profile[f] !== undefined) {
      document.getElementById(f).value = profile[f];
    }
  }
  document.getElementById('autoFillOnOpen').checked = profile.autoFillOnOpen !== false;
}

document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await saveProfile();
  setStatus('✅ 프로필이 브라우저 로컬에 저장되었습니다!');
});

document.getElementById('fillNowBtn').addEventListener('click', async () => {
  await saveProfile();
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setStatus('열린 탭을 찾을 수 없습니다.', true);
      return;
    }
    if (!/^https?:\/\//i.test(tab.url || '')) {
      setStatus('일반 웹페이지(http/https)에서만 실행할 수 있습니다.', true);
      return;
    }
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['autofill.js'],
    });
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (typeof window.__ssalmeokRunAutofill === 'function') {
          window.__ssalmeokRunAutofill({ force: true });
        }
      },
    });
    setStatus('⚡ 자동입력 실행 완료! 동의/제출을 확인하세요.');
  } catch (err) {
    setStatus('실행 실패: ' + (err?.message || '권한 확인 필요'), true);
  }
});

loadProfile();
