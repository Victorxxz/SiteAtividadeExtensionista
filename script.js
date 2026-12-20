(() => {
  const $ = (id) => document.getElementById(id);
  const LOCAL_KEY = "equilibrio_mental_local_v2";
  const quotes = [
    "Você não precisa resolver tudo hoje. Um pequeno passo já é um começo.",
    "Respeitar seus limites também é uma forma de cuidar de si.",
    "Pedir ajuda não diminui sua força. É uma atitude de cuidado.",
    "Seu ritmo é válido. Compare seu caminho apenas com o seu próprio.",
    "Permita-se fazer pausas. Descansar também faz parte do caminho."
  ];
  let state = load();
  let selectedMood = null, rating = 0, breathTimer = null, inhale = true, quoteIndex = 0;
  let supabaseClient = null;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      return { moods: Array.isArray(v.moods) ? v.moods : [], goals: Array.isArray(v.goals) ? v.goals : [
        {id:1,text:"Beber água ao longo do dia",done:false},
        {id:2,text:"Fazer uma pausa de alguns minutos",done:false},
        {id:3,text:"Conversar com alguém de confiança",done:false}
      ]};
    } catch { return {moods:[],goals:[]}; }
  }
  function persist() {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(state)); return true; }
    catch { toast("Não foi possível salvar neste navegador."); return false; }
  }
  function toast(msg) {
    const el=$("toast"); el.textContent=msg; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),3200);
  }
  function fmt(date) { return new Date(date).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}); }

  // Registros de humor e metas permanecem locais, no dispositivo do participante.
  document.querySelectorAll("#moodChoices button").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("#moodChoices button").forEach(x=>x.classList.remove("selected"));
    b.classList.add("selected"); selectedMood={mood:b.dataset.mood,emoji:b.dataset.emoji};
  }));
  $("saveMood").addEventListener("click",()=>{
    if(!selectedMood){toast("Selecione uma emoção antes de salvar.");return;}
    state.moods.unshift({...selectedMood,note:$("moodNote").value.trim(),date:new Date().toISOString()});
    state.moods=state.moods.slice(0,90);
    if(persist()){selectedMood=null;$("moodNote").value="";document.querySelectorAll("#moodChoices button").forEach(x=>x.classList.remove("selected"));renderMoods();toast("Registro salvo somente neste dispositivo.");}
  });
  $("clearMoods").addEventListener("click",()=>{
    if(!confirm("Apagar todos os registros de humor deste navegador?"))return;
    state.moods=[];persist();renderMoods();toast("Registros apagados.");
  });
  function renderMoods(){
    const box=$("moodHistory");box.replaceChildren();
    if(!state.moods.length){const p=document.createElement("p");p.className="muted";p.textContent="Nenhum registro por enquanto.";box.append(p);}
    state.moods.slice(0,5).forEach(m=>{
      const row=document.createElement("div");row.className="history-row";
      const emoji=document.createElement("span");emoji.textContent=m.emoji;
      const div=document.createElement("div");const strong=document.createElement("strong");strong.textContent=m.mood;
      const small=document.createElement("small");small.textContent=fmt(m.date);
      div.append(strong,small);if(m.note){const note=document.createElement("small");note.textContent=m.note;div.append(note);}row.append(emoji,div);box.append(row);
    });
    renderCalendar();
  }
  function renderCalendar(){
    const el=$("calendar");el.replaceChildren();
    ["D","S","T","Q","Q","S","S"].forEach(d=>{const s=document.createElement("span");s.textContent=d;el.append(s);});
    const now=new Date(), first=new Date(now.getFullYear(),now.getMonth(),1).getDay(), days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
    const dates=new Set(state.moods.filter(m=>{const d=new Date(m.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}).map(m=>new Date(m.date).getDate()));
    for(let i=0;i<first;i++){const s=document.createElement("span");el.append(s);}
    for(let d=1;d<=days;d++){const s=document.createElement("span");s.className="day"+(dates.has(d)?" has-entry":"");s.textContent=d;el.append(s);}
  }

  function renderGoals(){
    const box=$("goalList");box.replaceChildren();
    state.goals.forEach(g=>{
      const label=document.createElement("label");label.className="goal-item"+(g.done?" done":"");
      const check=document.createElement("input");check.type="checkbox";check.checked=!!g.done;check.addEventListener("change",()=>{g.done=check.checked;persist();renderGoals();});
      const text=document.createElement("span");text.textContent=g.text;label.append(check,text);box.append(label);
    });
  }
  $("addGoal").addEventListener("click",()=>{
    const text=$("newGoal").value.trim();if(!text){toast("Digite uma meta primeiro.");return;}
    state.goals.push({id:Date.now(),text,done:false});$("newGoal").value="";persist();renderGoals();
  });
  $("newGoal").addEventListener("keydown",e=>{if(e.key==="Enter")$("addGoal").click();});

  $("newQuote").addEventListener("click",()=>{
    let next=quoteIndex;while(quotes.length>1&&next===quoteIndex)next=Math.floor(Math.random()*quotes.length);
    quoteIndex=next;$("quoteText").textContent=quotes[quoteIndex];
  });
  $("breathToggle").addEventListener("click",()=>{
    if(breathTimer){clearInterval(breathTimer);breathTimer=null;$("breathCircle").classList.remove("expand");$("breathCircle").textContent="Pronto?";$("breathToggle").textContent="Iniciar exercício";return;}
    inhale=true;$("breathCircle").textContent="Inspire";$("breathCircle").classList.add("expand");$("breathToggle").textContent="Encerrar exercício";
    breathTimer=setInterval(()=>{inhale=!inhale;$("breathCircle").textContent=inhale?"Inspire":"Expire";$("breathCircle").classList.toggle("expand",inhale);},4000);
  });

  $("menuToggle").addEventListener("click",()=>{
    const nav=$("mainNav"),open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));
  });
  $("mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");}));

  // Feedback: requer configuração do Supabase. Não simula gravação online.
  function setupSupabase(){
    const url=window.SUPABASE_URL, key=window.SUPABASE_ANON_KEY;
    if(url&&key&&window.supabase?.createClient){
      supabaseClient=window.supabase.createClient(url,key);
      $("connectionStatus").textContent="Banco de dados configurado. Os feedbacks podem ser enviados online.";
      $("feedbackStatus").textContent="O formulário envia apenas a avaliação, sem os registros pessoais de humor.";
    } else {
      $("connectionStatus").textContent="Banco online ainda não configurado.";
      $("feedbackStatus").textContent="Para registrar feedbacks de forma permanente, configure URL e chave pública do Supabase em config.js e execute o SQL fornecido.";
    }
  }
  $("ratingChoices").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
    rating=Number(b.dataset.rating);
    $("ratingChoices").querySelectorAll("button").forEach(x=>x.classList.toggle("active",Number(x.dataset.rating)<=rating));
  }));
  $("feedbackForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!rating){toast("Escolha uma nota de 1 a 5 estrelas.");return;}
    if(!supabaseClient){toast("O banco online ainda não foi configurado. Consulte o README.");return;}
    const payload={
      display_name:$("displayName").value.trim()||"Anônimo",
      rating,
      ease_of_use:$("ease").value,
      tips_useful:$("useful").value,
      comment:$("comment").value.trim()
    };
    const button=$("sendFeedback");button.disabled=true;button.textContent="Enviando...";
    const {error}=await supabaseClient.from("feedbacks").insert(payload);
    button.disabled=false;button.textContent="Enviar avaliação";
    if(error){console.error(error);$("feedbackStatus").textContent="Não foi possível enviar. Tente novamente mais tarde.";toast("Erro ao enviar feedback.");return;}
    $("feedbackForm").reset();rating=0;$("ratingChoices").querySelectorAll("button").forEach(x=>x.classList.remove("active"));
    $("feedbackStatus").textContent="Obrigado! Sua avaliação foi registrada no banco de dados.";
    toast("Feedback enviado com sucesso. Obrigado!");
  });

  renderMoods();renderGoals();setupSupabase();
})();