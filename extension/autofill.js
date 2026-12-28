// 쌀먹 레이더 — 로컬 원클릭 응모 자동입력 엔진 v1.1
// 안전 원칙: 개인정보 동의·제출은 절대 무인 자동 실행하지 않습니다.
// 단, 사용자가 확인 바의 [예, 동의 확인·제출] 버튼을 직접 클릭한 경우에만 공개 설문폼 제출을 보조합니다.

(function () {
  if (window.__ssalmeokAutofillLoaded) return;
  window.__ssalmeokAutofillLoaded = true;

  const STORAGE_KEY = 'ssalmeok_profile_v1';

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  function isVisible(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function getFieldContext(el) {
    const parts = [
      el.name || '',
      el.id || '',
      el.placeholder || '',
      el.getAttribute('aria-label') || '',
      el.getAttribute('autocomplete') || '',
    ];

    if (el.id) {
      const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (label) parts.push(label.textContent || '');
    }
    const parentLabel = el.closest('label');
    if (parentLabel) parts.push(parentLabel.textContent || '');

    const itemBox = el.closest('[role="listitem"], .question_box, .form_item, .field, .form-group, tr, li, .q-item');
    if (itemBox) {
      const heading = itemBox.querySelector('[role="heading"], .M7eMe, .question_title, .tit, th, legend, label, h3, h4');
      if (heading) parts.push(heading.textContent || '');
      else parts.push((itemBox.textContent || '').slice(0, 120));
    }

    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function formatPhone(rawPhone, el, context) {
    const digits = (rawPhone || '').replace(/\D/g, '');
    if (!digits) return '';
    const ph = (el.placeholder || '') + ' ' + context;
    const wantsNoHyphen = /하이픈\s*없이|숫자만|-\s*없이|없이\s*입력|010\d{8}/i.test(ph) || el.maxLength === 11;
    if (wantsNoHyphen) return digits;
    if (digits.length === 11) return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
    if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    return rawPhone;
  }

  function computeAgeGroup(birthYear) {
    const yr = Number(birthYear);
    if (!yr || yr < 1920 || yr > 2025) return '';
    const age = new Date().getFullYear() - yr + 1;
    if (age < 20) return '10대';
    if (age < 30) return '20대';
    if (age < 40) return '30대';
    if (age < 50) return '40대';
    if (age < 60) return '50대';
    return '60대';
  }

  function detectFieldType(el, ctx) {
    const type = (el.type || 'text').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'file', 'password', 'checkbox', 'radio'].includes(type)) {
      return null;
    }
    if (type === 'email' || /이메일|e-?mail|메일\s*주소/i.test(ctx)) return 'email';
    if (type === 'tel' || /휴대폰|핸드폰|전화번호|연락처|휴대전화|기프티콘.*번호|수신.*번호|phone|mobile|tel/i.test(ctx)) {
      return 'phone';
    }
    if (/인스타|instagram|sns|닉네임|아이디|계정\s*명|유튜브\s*닉네임|블로그/i.test(ctx)) return 'handle';
    if (/주소|배송지|거주지|address/i.test(ctx) && !/이메일|메일|블로그|url|링크/i.test(ctx)) return 'address';
    if (/출생\s*연도|생년(?!월일)|태어난\s*해|birth\s*year/i.test(ctx)) return 'birthYear';
    if (/성함|성명|이름|응모자|참여자|수령인|your\s*name|\bname\b/i.test(ctx) && !/회사|기관|학교|소속|상품|닉네임|이벤트/i.test(ctx)) {
      return 'name';
    }
    return null;
  }

  function fillSplitPhoneInputs(profile) {
    const digits = (profile.phone || '').replace(/\D/g, '');
    if (digits.length < 10) return 0;
    const p1 = digits.slice(0, 3);
    const p2 = digits.length === 11 ? digits.slice(3, 7) : digits.slice(3, 6);
    const p3 = digits.slice(-4);

    let filled = 0;
    const containers = document.querySelectorAll('td, .form-group, .field, .phone, .tel, div');
    for (const box of containers) {
      const inputs = [...box.querySelectorAll(':scope > input[type="text"], :scope > input[type="tel"], :scope > input[type="number"]')]
        .filter((el) => isVisible(el) && !el.disabled && !el.readOnly);
      if (inputs.length === 3 && inputs.every((i) => i.maxLength <= 4 || i.getBoundingClientRect().width < 120)) {
        const ctx = (box.closest('tr, .form-group, .field, li')?.textContent || '').slice(0, 120);
        if (/휴대폰|핸드폰|전화|연락처|phone|tel/i.test(ctx)) {
          if (!inputs[0].value) { setNativeValue(inputs[0], p1); filled++; }
          if (!inputs[1].value) { setNativeValue(inputs[1], p2); filled++; }
          if (!inputs[2].value) { setNativeValue(inputs[2], p3); filled++; }
        }
      }
    }
    return filled;
  }

  function fillChoiceOptions(profile) {
    let filled = 0;
    const ageGroup = computeAgeGroup(profile.birthYear);
    const desiredValues = [];
    if (profile.gender) {
      desiredValues.push({
        re: profile.gender === '남성' ? /^(?:남|남자|남성|male|m)$/i : /^(?:여|여자|여성|female|f)$/i,
      });
    }
    if (ageGroup) {
      desiredValues.push({
        re: new RegExp(`^${ageGroup}|${ageGroup}\\s*(?:이상|미만)?$`, 'i'),
      });
    }
    if (!desiredValues.length) return 0;

    for (const radio of document.querySelectorAll('[role="radio"]')) {
      if (!isVisible(radio) || radio.getAttribute('aria-checked') === 'true') continue;
      const labelText = (radio.getAttribute('data-value') || radio.getAttribute('aria-label') || radio.textContent || '').trim();
      for (const want of desiredValues) {
        if (want.re.test(labelText)) {
          radio.click();
          filled++;
          break;
        }
      }
    }

    for (const radio of document.querySelectorAll('input[type="radio"]')) {
      if (radio.checked || radio.disabled) continue;
      const label = radio.id ? document.querySelector(`label[for="${CSS.escape(radio.id)}"]`) : radio.closest('label');
      const text = (label?.textContent || radio.value || '').trim();
      for (const want of desiredValues) {
        if (want.re.test(text)) {
          radio.click();
          filled++;
          break;
        }
      }
    }

    return filled;
  }

  function hasCaptchaOrAuthGate() {
    const html = document.body?.innerHTML || '';
    return /g-recaptcha|h-captcha|cf-turnstile|captcha|본인인증|휴대폰\s*인증/i.test(html);
  }

  function findSubmitButton() {
    const candidates = [...document.querySelectorAll('button, input[type="submit"], [role="button"]')];
    for (const el of candidates) {
      if (!isVisible(el) || el.id?.startsWith('ssalmeok-')) continue;
      const txt = (el.textContent || el.value || el.getAttribute('aria-label') || '').trim();
      if (/^(?:제출|응모하기|참여하기|신청하기|완료|submit)$/i.test(txt)) {
        return el;
      }
    }
    return null;
  }

  function detectConsentSummary() {
    const text = document.body?.innerText || '';
    const hasThirdParty = /제\s*3\s*자\s*제공|마케팅\s*(?:수신|활용)\s*동의|광고성\s*정보/i.test(text);
    const hasPrivacy = /개인정보\s*(?:수집|이용)\s*동의/i.test(text);
    return { hasPrivacy, hasThirdParty };
  }

  function highlightConsentAndSubmit() {
    const submitBtn = findSubmitButton();
    if (submitBtn) {
      submitBtn.style.outline = '3px solid #10b981';
      submitBtn.style.outlineOffset = '3px';
    }
    const candidates = [...document.querySelectorAll('[role="checkbox"], label')];
    for (const el of candidates) {
      if (!isVisible(el)) continue;
      const txt = (el.textContent || el.getAttribute('aria-label') || '').trim();
      if (/개인정보.*동의|수집.*이용.*동의/i.test(txt) && txt.length < 80) {
        el.style.outline = '2px dashed #f59e0b';
        el.style.outlineOffset = '2px';
      }
    }
    return submitBtn;
  }

  function renderFloatingBar(filledCount, submitBtn) {
    let bar = document.getElementById('ssalmeok-helper-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ssalmeok-helper-bar';
      Object.assign(bar.style, {
        position: 'fixed',
        right: '16px',
        bottom: '16px',
        zIndex: '2147483647',
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid rgba(56, 189, 248, 0.45)',
        borderRadius: '14px',
        padding: '12px 14px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Pretendard", "Malgun Gothic", sans-serif',
        fontSize: '12.5px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
        maxWidth: '360px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      });
      document.body.appendChild(bar);
    }

    const consent = detectConsentSummary();
    const hasGate = hasCaptchaOrAuthGate();

    bar.innerHTML = '';

    const topRow = document.createElement('div');
    Object.assign(topRow.style, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' });

    const title = document.createElement('div');
    title.style.fontWeight = '800';
    title.textContent = filledCount > 0 ? `🌾 ${filledCount}개 항목 자동입력 완료` : '🌾 쌀먹 응모 도우미 준비됨';

    const closeBtn = document.createElement('button');
    closeBtn.id = 'ssalmeok-close-btn';
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '14px' });
    closeBtn.onclick = () => bar.remove();
    topRow.append(title, closeBtn);

    const note = document.createElement('div');
    note.style.fontSize = '11.5px';
    note.style.lineHeight = '1.4';
    note.style.color = consent.hasThirdParty ? '#fbbf24' : '#94a3b8';
    if (hasGate) {
      note.textContent = '⚠️ 보안확인(CAPTCHA) 또는 본인인증이 감지되어 직접 진행이 필요합니다.';
    } else if (consent.hasThirdParty) {
      note.textContent = '⚠️ 제3자 제공 또는 마케팅 수신 동의 문구가 있습니다. 내용을 꼭 확인하세요!';
    } else if (consent.hasPrivacy) {
      note.textContent = 'ℹ️ 개인정보 수집·이용 동의 체크 여부를 확인한 뒤 제출하세요.';
    } else {
      note.textContent = '입력된 내 정보를 확인한 뒤 제출을 눌러주세요.';
    }

    const btnRow = document.createElement('div');
    Object.assign(btnRow.style, { display: 'flex', gap: '6px', flexWrap: 'wrap' });

    const refillBtn = document.createElement('button');
    refillBtn.id = 'ssalmeok-refill-btn';
    refillBtn.textContent = '다시 채우기';
    Object.assign(refillBtn.style, {
      border: '1px solid rgba(148,163,184,0.35)',
      background: '#1e293b',
      color: '#e2e8f0',
      borderRadius: '8px',
      padding: '6px 10px',
      fontSize: '11.5px',
      fontWeight: '700',
      cursor: 'pointer',
    });
    refillBtn.onclick = () => runAutofill({ force: true });
    btnRow.appendChild(refillBtn);

    // 사용자가 명시적으로 [예, 제출하기]를 직접 클릭한 경우에만 제출 버튼 클릭 보조 (CAPTCHA/인증 없을 때)
    if (submitBtn && !hasGate) {
      const confirmSubmitBtn = document.createElement('button');
      confirmSubmitBtn.id = 'ssalmeok-confirm-submit-btn';
      confirmSubmitBtn.textContent = '✅ 예, 확인했고 제출';
      Object.assign(confirmSubmitBtn.style, {
        border: 'none',
        background: 'linear-gradient(135deg, #10b981, #0ea5e9)',
        color: '#fff',
        borderRadius: '8px',
        padding: '6px 11px',
        fontSize: '11.5px',
        fontWeight: '800',
        cursor: 'pointer',
      });
      confirmSubmitBtn.onclick = () => {
        submitBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => submitBtn.click(), 180);
      };
      btnRow.appendChild(confirmSubmitBtn);

      const noBtn = document.createElement('button');
      noBtn.id = 'ssalmeok-cancel-btn';
      noBtn.textContent = '아니오';
      Object.assign(noBtn.style, {
        border: '1px solid rgba(251,113,133,0.4)',
        background: 'rgba(251,113,133,0.12)',
        color: '#fda4af',
        borderRadius: '8px',
        padding: '6px 10px',
        fontSize: '11.5px',
        fontWeight: '700',
        cursor: 'pointer',
      });
      noBtn.onclick = () => bar.remove();
      btnRow.appendChild(noBtn);
    }

    bar.append(topRow, note, btnRow);
  }

  async function runAutofill({ force = false } = {}) {
    const data = await chrome.storage.local.get(STORAGE_KEY);
    const profile = data[STORAGE_KEY];
    if (!profile) {
      if (force) renderFloatingBar(0, findSubmitButton());
      return;
    }
    if (!force && profile.autoFillOnOpen === false) return;

    let filled = 0;
    filled += fillSplitPhoneInputs(profile);

    const inputs = [...document.querySelectorAll('input, textarea')].filter(
      (el) => isVisible(el) && !el.disabled && !el.readOnly
    );

    for (const el of inputs) {
      if (!force && el.value && el.value.trim().length > 0) continue;
      const ctx = getFieldContext(el);
      const kind = detectFieldType(el, ctx);
      if (!kind) continue;

      let value = '';
      if (kind === 'name' && profile.name) value = profile.name;
      else if (kind === 'phone' && profile.phone) value = formatPhone(profile.phone, el, ctx);
      else if (kind === 'email' && profile.email) value = profile.email;
      else if (kind === 'birthYear' && profile.birthYear) value = String(profile.birthYear);
      else if (kind === 'handle' && profile.handle) value = profile.handle;
      else if (kind === 'address' && profile.address) value = profile.address;

      if (value) {
        setNativeValue(el, value);
        el.style.boxShadow = '0 0 0 2px rgba(16, 185, 129, 0.55)';
        filled++;
      }
    }

    filled += fillChoiceOptions(profile);
    const submitBtn = highlightConsentAndSubmit();
    renderFloatingBar(filled, submitBtn);
  }

  window.__ssalmeokRunAutofill = runAutofill;
  setTimeout(() => runAutofill({ force: false }), 900);
})();
