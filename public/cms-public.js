(function(){var data=window.siteCMS;if(!data)return;var settings=data.settings;
// Apply contact changes after the shared header/footer have rendered.
var replacements={'0828983228':settings.phone,'0828 983 228':settings.phone,'Mydinhford5s@gmail.com':settings.email};var walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var nodes=[];while(walk.nextNode())if(!['SCRIPT','STYLE'].includes(walk.currentNode.parentElement.tagName))nodes.push(walk.currentNode);nodes.forEach(function(n){Object.keys(replacements).forEach(function(k){n.textContent=n.textContent.split(k).join(replacements[k])})});
document.querySelectorAll('a[href]').forEach(function(a){var h=a.getAttribute('href');if(h.startsWith('tel:'))a.href='tel:'+settings.phone;if(h.startsWith('mailto:'))a.href='mailto:'+settings.email;if(h.includes('facebook.com/'))a.href=settings.facebook;if(h.includes('zalo.me/'))a.href=settings.zalo;if(h.includes('tiktok.com/'))a.href=settings.tiktok});
(data.posts||[]).forEach(function(p){document.querySelectorAll('.news-card').forEach(function(card){if(!card.querySelector('a[href="'+p.slug+'.html"]'))return;if(!p.published){card.remove();return}var t=card.querySelector('h2 a'),im=card.querySelector('img');if(t)t.textContent=p.title;if(im)im.src=p.image})});
// Catalogue cards and vehicle hero reflect the saved starting price.
var money=function(n){return (n*1000000).toLocaleString('vi-VN')+' đ'};
Object.keys(data.variants).forEach(function(key){var rows=data.variants[key],publishedPrices=rows.map(function(v){return Number(v.price)}).filter(function(price){return Number.isFinite(price)&&price>0}),price=publishedPrices.length?Math.min.apply(null,publishedPrices):null;if(!price)return;document.querySelectorAll('article').forEach(function(card){if(!Array.from(card.querySelectorAll('a[href]')).some(function(a){return a.getAttribute('href').split('#')[0]===key}))return;var out=card.querySelector('.price strong,.hero-price strong,.product-price strong,.price-row strong');if(out)out.textContent=money(price)});if(location.pathname.replace(/\/$/,'').split('/').pop().replace('.html','')===key.replace('.html','')){document.querySelectorAll('.vehicle-price strong,.color-price strong,.showcase-price strong').forEach(function(e){e.textContent=money(price)})}});

// Rebuild the price list and calculators from the same variant records.
document.querySelectorAll('.price-group').forEach(function(group){var link=group.querySelector('header a'),key=link&&link.getAttribute('href').split('#')[0],rows=data.variants[key];if(!rows)return;group.querySelectorAll('.variant-price').forEach(function(n){n.remove()});rows.forEach(function(v){var row=document.createElement('div');row.className='variant-price';var name=document.createElement('strong'),spec=document.createElement('span'),price=document.createElement('b');name.textContent=v.name;spec.textContent=v.engine+' · '+v.gear+' · '+v.drive;price.textContent=Number(v.price)>0?money(Number(v.price)):'Liên hệ báo giá';row.append(name,spec,price);group.appendChild(row)})});
var roll=document.getElementById('rollCar');if(roll){roll.replaceChildren();Object.keys(data.variants).forEach(function(k){var group=document.createElement('optgroup');group.label=k.replace('.html','');data.variants[k].filter(function(v){return Number(v.price)>0}).forEach(function(v){var o=document.createElement('option');o.value=v.price*1000000;o.textContent=v.name+' — '+v.price+' triệu';group.appendChild(o)});if(group.children.length)roll.appendChild(group)});roll.dispatchEvent(new Event('change',{bubbles:true}))}
function trackQuoteRequest(isQuoteRequest) {
  if (!isQuoteRequest || typeof window.gtag !== 'function') return;
  window.gtag('event', 'conversion', {
    send_to: 'AW-18500236642/iRPoCKj8_8kdEOLqzPVE',
    value: 1.0,
    currency: 'VND'
  });
}

document.querySelectorAll('form').forEach(function (form) {
  const fields = Array.from(form.querySelectorAll('input,select,textarea'));
  const isPhone = field => field.type === 'tel' || field.inputMode === 'tel' || /phone/i.test(field.name + field.id);
  const phone = fields.find(isPhone);
  if (!phone) return;

  const honey = document.createElement('input');
  honey.name = 'website';
  honey.tabIndex = -1;
  honey.autocomplete = 'off';
  honey.setAttribute('aria-hidden', 'true');
  honey.style.cssText = 'position:absolute;left:-10000px';
  form.appendChild(honey);

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!form.reportValidity()) return;

    const isQuoteRequest = form.dataset.requestType === 'quote'
      || (form.id === 'mainForm' && form.elements.namedItem('need')?.value === 'Nhận báo giá');
    const button = form.querySelector('[type=submit]');
    const original = button.textContent;
    let status = form.querySelector('.success,.form-success');
    if (!status) {
      status = document.createElement('p');
      form.appendChild(status);
    }
    status.setAttribute('role', 'status');
    status.style.display = 'block';
    status.textContent = 'Đang gửi yêu cầu…';
    button.disabled = true;

    const values = fields.filter(field => !['hidden', 'checkbox'].includes(field.type));
    const details = values.map(field => {
      const label = field.closest('.field')?.querySelector('label');
      return (label ? label.textContent : field.name) + ': ' + field.value;
    }).join('\n');
    const interest = form.hasAttribute('data-service-booking')
      ? form.dataset.requestTitle || 'Đặt lịch bảo dưỡng'
      : form.closest('#testdrive') ? 'Lái thử' : form.querySelector('select')?.value || 'Báo giá';

    let saved = false;
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values[0].value,
          phone: phone.value,
          interest,
          details,
          source: location.pathname,
          website: honey.value
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      saved = response.status === 201 && result.ok === true;
      status.textContent = 'Đã gửi yêu cầu. Tư vấn viên sẽ liên hệ để xác nhận.';
      button.textContent = 'Đã gửi yêu cầu';
    } catch (error) {
      status.textContent = error.message || 'Chưa gửi được. Vui lòng thử lại.';
      button.disabled = false;
      button.textContent = original;
    }
    if (saved) trackQuoteRequest(isQuoteRequest);
  }, true);
});
})();
