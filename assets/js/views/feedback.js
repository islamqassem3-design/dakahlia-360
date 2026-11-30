// «شاركنا رأيك»: a short message form that reaches the owner by email (Web3Forms, free).
import { icon, crumbs, esc } from '../ui.js?v=202611301658';
import { notify, canNotify } from '../lib/notify.js?v=202611301658';

const KINDS = ['رأي في النموذج', 'اقتراح فكرة', 'طلب تواصل أو اجتماع', 'ملاحظة على معلومة'];

export const feedback = () => ({
  title: 'شاركنا رأيك',
  html: `
  ${crumbs([['الدقهلية 360°', '#/'], ['شاركنا رأيك']])}
  <header class="phead"><p class="eyebrow">تواصل</p><h1 class="heading-3">شاركنا رأيك</h1>
    <p class="body-3 muted">رأيك في النموذج، أو فكرة تحب تضيفها، أو طلب تواصل. الرسالة توصل لفريق العمل مباشرة.</p></header>
  <form class="fbk" data-fbk novalidate>
    <div class="opts">${KINDS.map((k, n) => `<button type="button" class="opt ${n ? '' : 'on'}" data-kind="${esc(k)}">${k}</button>`).join('')}</div>
    <label class="wf"><span class="wf__l title-4">الاسم (اختياري)</span><input class="inp" name="name" autocomplete="name" maxlength="80"/></label>
    <label class="wf"><span class="wf__l title-4">رقم أو إيميل للرد (اختياري)</span><input class="inp" name="contact" dir="auto" maxlength="120"/></label>
    <label class="wf"><span class="wf__l title-4">رسالتك</span><textarea name="msg" rows="5" maxlength="2000" placeholder="اكتب رأيك أو فكرتك…"></textarea></label>
    <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"/>
    <p class="err" data-err hidden></p>
    <button class="btn btn--primary" type="submit">${icon('send')} إرسال</button>
    <p class="caption-5 muted">لا نطلب أي بيانات إلا ما تكتبه هنا، ويُستخدم فقط للرد عليك. <a class="link" href="#/privacy">الخصوصية</a></p>
  </form>
  <div class="fbk fbk--ok" data-ok hidden><span class="fbk__ic">${icon('check')}</span><h2 class="heading-5">وصلت رسالتك، شكرًا لك</h2><p class="body-3 muted">هنراجعها ونرد عليك لو سبت وسيلة تواصل.</p><a class="btn btn--ghost" href="#/">الرئيسية</a></div>`,
  mount(root) {
    const f = root.querySelector('[data-fbk]'); if (!f) return;
    let kind = KINDS[0];
    f.addEventListener('click', (e) => { const k = e.target.closest('[data-kind]'); if (!k) return; kind = k.dataset.kind; f.querySelectorAll('[data-kind]').forEach((o) => o.classList.toggle('on', o === k)); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const err = f.querySelector('[data-err]'); const d = Object.fromEntries(new FormData(f));
      if (d.botcheck) return;
      if ((d.msg || '').trim().length < 5) { err.hidden = false; err.textContent = 'اكتب رسالة قصيرة على الأقل.'; return; }
      if (!canNotify()) { err.hidden = false; err.textContent = 'الإرسال غير مفعّل في هذه النسخة بعد.'; return; }
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; err.hidden = true;
      const ok = await notify(`رسالة جديدة: ${kind}`, { النوع: kind, الاسم: d.name || '—', 'وسيلة الرد': d.contact || '—', الرسالة: d.msg.trim() });
      btn.disabled = false;
      if (ok) { f.hidden = true; root.querySelector('[data-ok]').hidden = false; }
      else { err.hidden = false; err.textContent = 'تعذّر الإرسال الآن. تأكد من الإنترنت وحاول مرة أخرى.'; }
    });
  },
});
