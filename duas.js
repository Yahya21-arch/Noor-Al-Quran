/* Noor Al-Quran — offline Dua library. Texts are sourced from Quran and well-known authentic hadith collections. */
document.addEventListener('DOMContentLoaded', () => {
  const list = document.getElementById('duas-list');
  const search = document.getElementById('duas-search');
  if (!list || !search) return;
  const duas = [
    {c:'quran',t:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',s:'سورة البقرة، الآية 201'},
    {c:'quran',t:'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',s:'سورة آل عمران، الآية 8'},
    {c:'quran',t:'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',s:'سورة طه، الآيتان 25–26'},
    {c:'quran',t:'رَبِّ زِدْنِي عِلْمًا',s:'سورة طه، الآية 114'},
    {c:'quran',t:'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',s:'سورة الأعراف، الآية 23'},
    {c:'quran',t:'رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',s:'سورة القصص، الآية 24'},
    {c:'quran',t:'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ',s:'سورة الأعراف، الآية 126'},
    {c:'quran',t:'رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ',s:'سورة الصافات، الآية 100'},
    {c:'quran',t:'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ',s:'سورة الحشر، الآية 10'},
    {c:'quran',t:'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ',s:'سورة النمل، الآية 19'},
    {c:'prophetic',t:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',s:'صحيح مسلم، 2721'},
    {c:'prophetic',t:'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',s:'سنن أبي داود، 1522؛ والنسائي، 1303'},
    {c:'prophetic',t:'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',s:'جامع الترمذي، 2140'},
    {c:'prophetic',t:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',s:'صحيح البخاري، 6369'},
    {c:'prophetic',t:'اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَعَافِنِي وَارْزُقْنِي',s:'صحيح مسلم، 2697'},
    {c:'prophetic',t:'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',s:'جامع الترمذي، 3513'},
    {c:'prophetic',t:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',s:'سنن أبي داود، 5074'},
    {c:'morning',t:'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',s:'صحيح مسلم، 2723 (من أذكار الصباح والمساء)'},
    {c:'morning',t:'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',s:'سنن أبي داود، 5068'},
    {c:'morning',t:'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',s:'سنن أبي داود، 5072؛ جامع الترمذي، 3389'},
    {c:'life',t:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',s:'صحيح البخاري، 6324 (عند النوم)'},
    {c:'life',t:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',s:'صحيح البخاري، 6312 (عند الاستيقاظ)'},
    {c:'life',t:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',s:'سنن ابن ماجه، 925 (بعد صلاة الفجر)'},
    {c:'life',t:'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',s:'سورة الأنبياء، الآية 87؛ دعاء ذي النون'},
    {c:'life',t:'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',s:'صحيح البخاري، 5743؛ صحيح مسلم، 2191'},
    {c:'life',t:'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',s:'سورة آل عمران، الآية 173'},
    {c:'life',t:'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',s:'سورة إبراهيم، الآية 41'}
  ];
  let filter='all';
  let favorites=[];
  try { favorites=JSON.parse(localStorage.getItem('noorDuaFavorites')||'[]'); } catch(_) { favorites=[]; }
  const labels={quran:'من القرآن الكريم',prophetic:'من السنة النبوية',morning:'أذكار الصباح والمساء',life:'أدعية متنوعة'};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(){
    const q=search.value.trim().toLowerCase();
    const filtered=duas.map((d,i)=>({...d,i})).filter(d=>(filter==='all'||d.c===filter)&&(!q||(d.t+' '+d.s).toLowerCase().includes(q)));
    list.innerHTML=filtered.length?filtered.map(d=>`<article class="dua-card"><div class="dua-card-top"><span>${labels[d.c]}</span><button class="dua-fav ${favorites.includes(d.i)?'is-fav':''}" data-fav="${d.i}" type="button" aria-label="إضافة للمفضلة">${favorites.includes(d.i)?'♥':'♡'}</button></div><p class="dua-text">${esc(d.t)}</p><div class="dua-card-bottom"><small>${esc(d.s)}</small><button class="dua-copy" data-copy="${d.i}" type="button">نسخ الدعاء</button></div></article>`).join(''):'<p class="duas-empty">لا توجد أدعية مطابقة لبحثك.</p>';
  }
  document.querySelectorAll('[data-dua-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.duaFilter;document.querySelectorAll('[data-dua-filter]').forEach(x=>x.classList.toggle('active',x===b));render();}));
  search.addEventListener('input',render);
  list.addEventListener('click',async e=>{
    const fav=e.target.closest('[data-fav]'); if(fav){const id=Number(fav.dataset.fav);favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];localStorage.setItem('noorDuaFavorites',JSON.stringify(favorites));render();return;}
    const copy=e.target.closest('[data-copy]'); if(copy){const d=duas[Number(copy.dataset.copy)];try{await navigator.clipboard.writeText(d.t+'\n'+d.s);copy.textContent='تم النسخ ✓';setTimeout(()=>copy.textContent='نسخ الدعاء',1300);}catch(_){copy.textContent='تعذر النسخ';}}
  });
  render();
});
