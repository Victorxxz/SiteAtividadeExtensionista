(() => {
  const $ = (id) => document.getElementById(id);
  const LOCAL_KEY = "equilibrio_mental_local_v2";
  const quotes = [
    "Você não precisa resolver tudo hoje. Um pequeno passo já é um começo.",
    "Respeitar seus limites também é uma forma de cuidar de si.",
    "Pedir ajuda não diminui sua força. É uma atitude de cuidado.",
    "Seu ritmo é válido. Compare seu caminho apenas com o seu próprio.",
    "Permita-se fazer pausas. Descansar também faz parte do caminho.",
    "Pequenas atitudes possíveis também merecem reconhecimento."
  ];
  let state = load();
  let selectedMood = null, rating = 0, breathTimer = null, breathEnd = 0, breathPhaseEnd = 0, inhale = true, quoteIndex = 0;
  let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let selectedCalendarDate = new Date();
  let supabaseClient = null;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      return { moods: Array.isArray(v.moods) ? v.moods : [], gratitude: Array.isArray(v.gratitude) ? v.gratitude : [], goals: Array.isArray(v.goals) ? v.goals : [
        {id:1,text:"Beber água ao longo do dia",done:false},
        {id:2,text:"Fazer uma pausa de alguns minutos",done:false},
        {id:3,text:"Conversar com alguém de confiança",done:false}
      ]};
    } catch { return {moods:[],goals:[],gratitude:[]}; }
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
  function dayKey(date) { const d=new Date(date); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }

  // Os registros de humor e as metas permanecem no dispositivo; nada disso é enviado ao Supabase.
  document.querySelectorAll("#moodChoices button").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll("#moodChoices button").forEach(x=>x.classList.remove("selected"));
    b.classList.add("selected"); selectedMood={mood:b.dataset.mood,emoji:b.dataset.emoji};
  }));
  $("saveMood").addEventListener("click",()=>{
    if(!selectedMood){toast("Selecione uma emoção antes de salvar.");return;}
    state.moods.unshift({...selectedMood,note:$("moodNote").value.trim(),date:new Date().toISOString()});
    state.moods=state.moods.slice(0,180);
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
    renderCalendar();renderMoodChart();
  }
  function renderCalendar(){
    const el=$("calendar");el.replaceChildren();
    const monthLabel=$("calendarMonth");
    monthLabel.textContent=calendarMonth.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
    ["D","S","T","Q","Q","S","S"].forEach(d=>{const s=document.createElement("span");s.className="calendar-weekday";s.textContent=d;el.append(s);});
    const first=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1).getDay();
    const days=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,0).getDate();
    for(let i=0;i<first;i++){const blank=document.createElement("span");blank.className="calendar-blank";el.append(blank);}
    for(let d=1;d<=days;d++){
      const date=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),d);
      const entries=state.moods.filter(m=>{const md=new Date(m.date);return md.getFullYear()===date.getFullYear()&&md.getMonth()===date.getMonth()&&md.getDate()===d;});
      const b=document.createElement("button");b.type="button";b.className="day"+(entries.length?" has-entry":"")+(sameDay(date,selectedCalendarDate)?" selected-day":"");
      b.textContent=d;b.setAttribute("aria-label",`${d} de ${calendarMonth.toLocaleDateString("pt-BR",{month:"long"})}${entries.length?`, ${entries.length} registro(s)`:`, sem registros`}`);
      if(entries.length)b.title=`${entries.length} registro(s) neste dia`;
      b.addEventListener("click",()=>{selectedCalendarDate=date;renderCalendar();renderSelectedDay();});el.append(b);
    }
    renderSelectedDay();
  }
  function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
  function renderSelectedDay(){
    const box=$("selectedDayEntries");box.replaceChildren();
    const title=document.createElement("strong");title.className="selected-day-title";title.textContent=selectedCalendarDate.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});box.append(title);
    const entries=state.moods.filter(m=>sameDay(new Date(m.date),selectedCalendarDate)).sort((a,b)=>new Date(a.date)-new Date(b.date));
    if(!entries.length){const p=document.createElement("p");p.className="muted";p.textContent="Nenhum registro de humor neste dia.";box.append(p);return;}
    entries.forEach(m=>{
      const row=document.createElement("div");row.className="selected-mood-row";
      const emoji=document.createElement("span");emoji.className="selected-mood-emoji";emoji.textContent=m.emoji||"🙂";
      const info=document.createElement("div");const mood=document.createElement("strong");mood.textContent=m.mood;
      const time=document.createElement("small");time.textContent=new Date(m.date).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});info.append(mood,time);
      if(m.note){const note=document.createElement("p");note.textContent=m.note;info.append(note);}row.append(emoji,info);box.append(row);
    });
  }
  $("prevMonth").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);selectedCalendarDate=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1);renderCalendar();});
  $("nextMonth").addEventListener("click",()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);selectedCalendarDate=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1);renderCalendar();});
  function renderMoodChart(){
    const daysValue=$("chartRange").value;
    const now=new Date();
    let days=daysValue==="all"?Math.min(30,Math.max(7,state.moods.length?Math.ceil((now-new Date(state.moods[state.moods.length-1].date))/86400000)+1:7)):Number(daysValue);
    const buckets=[];
    for(let i=days-1;i>=0;i--){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);buckets.push({date:d,key:dayKey(d),count:0});}
    state.moods.forEach(m=>{const key=dayKey(m.date),b=buckets.find(x=>x.key===key);if(b)b.count++;});
    const total=state.moods.length;
    $("moodStats").innerHTML=`<div class="stat"><strong>${total}</strong><span>registros salvos</span></div><div class="stat"><strong>${state.moods.filter(m=>dayKey(m.date)===dayKey(now)).length}</strong><span>registros hoje</span></div><div class="stat"><strong>${state.moods.length?new Set(state.moods.map(m=>dayKey(m.date))).size:0}</strong><span>dias acompanhados</span></div>`;
    const chart=$("moodChart");chart.replaceChildren();
    const max=Math.max(1,...buckets.map(x=>x.count));
    buckets.forEach((b,i)=>{
      const col=document.createElement("div");col.className="chart-column";
      const value=document.createElement("strong");value.className="chart-value";value.textContent=b.count||"";
      const track=document.createElement("div");track.className="chart-track";
      const bar=document.createElement("span");bar.style.height=(b.count?Math.max(8,(b.count/max)*100):3)+"%";if(!b.count)bar.classList.add("empty");track.append(bar);
      const label=document.createElement("small");label.textContent=days>10?`${b.date.getDate()}/${b.date.getMonth()+1}`:b.date.toLocaleDateString("pt-BR",{weekday:"short"}).replace(".","");
      col.title=`${b.date.toLocaleDateString("pt-BR")}: ${b.count} registro(s)`;col.append(value,track,label);chart.append(col);
    });
    chart.setAttribute("aria-label",`Registros de humor nos últimos ${days} dias. Total de ${total} registros armazenados neste dispositivo.`);
  }
  $("chartRange").addEventListener("change",renderMoodChart);

  function renderGoals(){
    const box=$("goalList");box.replaceChildren();
    state.goals.forEach(g=>{
      const row=document.createElement("div");row.className="goal-row";
      const label=document.createElement("label");label.className="goal-item"+(g.done?" done":"");
      const check=document.createElement("input");check.type="checkbox";check.checked=!!g.done;check.addEventListener("change",()=>{g.done=check.checked;persist();renderGoals();});
      const text=document.createElement("span");text.textContent=g.text;label.append(check,text);
      const actions=document.createElement("div");actions.className="goal-actions";
      const edit=document.createElement("button");edit.type="button";edit.className="goal-action";edit.textContent="Editar";edit.setAttribute("aria-label",`Editar meta: ${g.text}`);
      edit.addEventListener("click",()=>{const updated=prompt("Edite sua meta:",g.text);if(updated===null)return;const clean=updated.trim();if(!clean){toast("A meta não pode ficar vazia.");return;}if(state.goals.some(other=>other.id!==g.id&&other.text.toLocaleLowerCase()===clean.toLocaleLowerCase())){toast("Essa meta já existe na lista.");return;}g.text=clean;persist();renderGoals();toast("Meta atualizada.");});
      const remove=document.createElement("button");remove.type="button";remove.className="goal-action delete";remove.textContent="Excluir";remove.setAttribute("aria-label",`Excluir meta: ${g.text}`);
      remove.addEventListener("click",()=>{if(!confirm(`Excluir a meta “${g.text}”?`))return;state.goals=state.goals.filter(other=>other.id!==g.id);persist();renderGoals();toast("Meta excluída.");});
      actions.append(edit,remove);row.append(label,actions);box.append(row);
    });
    const done=state.goals.filter(g=>g.done).length,total=state.goals.length,pct=total?Math.round(done/total*100):0;
    $("goalProgressText").textContent=`${done} de ${total} concluídas`;
    $("goalProgressBar").style.width=pct+"%";$("goalProgress").setAttribute("aria-valuenow",String(pct));
    const panelCount=$("dailyGoalProgressText"),panelBar=$("dailyGoalProgressBar");
    if(panelCount)panelCount.textContent=`${done} de ${total}`;
    if(panelBar)panelBar.style.width=pct+"%";
  }
  function addGoal(text){
    const clean=text.trim();if(!clean){toast("Digite uma meta primeiro.");return;}
    if(state.goals.some(g=>g.text.toLocaleLowerCase()===clean.toLocaleLowerCase())){toast("Essa meta já está na sua lista.");return;}
    state.goals.push({id:Date.now()+Math.random(),text:clean,done:false});persist();renderGoals();toast("Meta adicionada.");
  }
  $("addGoal").addEventListener("click",()=>{const text=$("newGoal").value;addGoal(text);$("newGoal").value="";});
  $("newGoal").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("addGoal").click();}});

  // Diário de gratidão: os textos são mantidos apenas no armazenamento local do navegador.
  function renderGratitude(){
    const list=$("gratitudeList");if(!list)return;list.replaceChildren();
    const entries=Array.isArray(state.gratitude)?state.gratitude:[];
    $("gratitudeCount").textContent=`${entries.length} ${entries.length===1?"registro":"registros"}`;
    if(!entries.length){const empty=document.createElement("p");empty.className="muted";empty.textContent="Suas anotações aparecerão aqui.";list.append(empty);return;}
    entries.slice(0,8).forEach(entry=>{
      const item=document.createElement("article");item.className="gratitude-entry";
      const head=document.createElement("div");head.className="gratitude-entry-head";
      const date=document.createElement("small");date.textContent=fmt(entry.date);
      const remove=document.createElement("button");remove.type="button";remove.className="goal-action delete";remove.textContent="Excluir";remove.setAttribute("aria-label","Excluir anotação do diário");
      remove.addEventListener("click",()=>{if(!confirm("Excluir esta anotação do diário?"))return;state.gratitude=state.gratitude.filter(x=>x.id!==entry.id);persist();renderGratitude();toast("Anotação excluída.");});
      head.append(date,remove);const text=document.createElement("p");text.textContent=entry.text;item.append(head,text);list.append(item);
    });
    if(entries.length>8){const more=document.createElement("p");more.className="tiny";more.textContent=`Mostrando os 8 registros mais recentes de ${entries.length}.`;list.append(more);}
  }
  $("saveGratitude").addEventListener("click",()=>{
    const text=$("gratitudeNote").value.trim();if(!text){toast("Escreva um pequeno momento antes de salvar.");return;}
    if(!Array.isArray(state.gratitude))state.gratitude=[];
    state.gratitude.unshift({id:Date.now()+Math.random(),text,date:new Date().toISOString()});state.gratitude=state.gratitude.slice(0,100);
    if(persist()){$("gratitudeNote").value="";renderGratitude();toast("Seu momento foi guardado neste dispositivo.");}
  });

  // Exercício opcional de atenção ao ambiente, apresentado passo a passo.
  const groundingSteps=[
    ["Observe 5 coisas que você consegue ver.","Olhe ao redor e note cores, formas ou objetos. Não precisa nomear em voz alta."],
    ["Perceba 4 coisas que você consegue tocar.","Note texturas ou pontos de contato, como os pés no chão ou as mãos apoiadas."],
    ["Identifique 3 sons que consegue ouvir.","Pode ser um som próximo ou distante. Apenas perceba, sem precisar avaliar."],
    ["Perceba 2 cheiros ao seu redor.","Se não notar nenhum cheiro, tudo bem. Você pode simplesmente observar o ar entrando e saindo naturalmente."],
    ["Note 1 sensação agradável ou neutra.","Pode ser o apoio da cadeira, a temperatura do ambiente ou uma sensação de conforto."],
    ["Atividade concluída.","Obrigado por reservar este momento. Continue no seu ritmo e pare sempre que quiser."]
  ];
  let groundingIndex=-1;
  $("groundingNext").addEventListener("click",()=>{
    groundingIndex=Math.min(groundingIndex+1,groundingSteps.length-1);
    const [title,description]=groundingSteps[groundingIndex];const box=$("groundingStep");box.replaceChildren();
    const strong=document.createElement("strong");strong.textContent=title;const p=document.createElement("p");p.textContent=description;box.append(strong,p);
    $("groundingNext").textContent=groundingIndex===groundingSteps.length-1?"Concluído":"Próximo passo";
    $("groundingNext").disabled=groundingIndex===groundingSteps.length-1;$("groundingReset").hidden=false;
  });
  $("groundingReset").addEventListener("click",()=>{groundingIndex=-1;const box=$("groundingStep");box.replaceChildren();const strong=document.createElement("strong");strong.textContent="Vamos começar?";const p=document.createElement("p");p.textContent="Encontre uma posição confortável e observe o espaço à sua volta.";box.append(strong,p);$("groundingNext").textContent="Começar atividade";$("groundingNext").disabled=false;$("groundingReset").hidden=true;});

  $("newQuote").addEventListener("click",()=>{
    let next=quoteIndex;while(quotes.length>1&&next===quoteIndex)next=Math.floor(Math.random()*quotes.length);
    quoteIndex=next;$("quoteText").textContent=quotes[quoteIndex];
  });

  // Esfera de respiração com ciclos suaves: 4 segundos inspirando e 6 expirando.
  function setBreathPhase(inhaling){
    inhale=inhaling;
    const circle=$("breathCircle"),orb=$("breathOrbWrap");
    circle.textContent=inhaling?"Inspire":"Expire";
    circle.classList.toggle("expand",inhaling);
    orb.classList.toggle("inhaling",inhaling);orb.classList.toggle("exhaling",!inhaling);
    breathPhaseEnd=Date.now()+(inhaling?4000:6000);
  }
  function stopBreathing(completed=false){
    if(breathTimer)clearInterval(breathTimer);breathTimer=null;
    const circle=$("breathCircle"),orb=$("breathOrbWrap");
    circle.classList.remove("expand");orb.classList.remove("inhaling","exhaling");circle.textContent=completed?"Muito bem!":"Pronto?";
    $("breathToggle").textContent="Iniciar exercício";$("breathDuration").disabled=false;
    $("breathStatus").textContent=completed?"Prática concluída. Observe como você está e siga no seu ritmo.":"Prática pausada. Você pode recomeçar quando quiser.";
  }
  $("breathToggle").addEventListener("click",()=>{
    if(breathTimer){stopBreathing(false);return;}
    const duration=Number($("breathDuration").value)||2;breathEnd=Date.now()+duration*60000;
    $("breathDuration").disabled=true;$("breathToggle").textContent="Encerrar exercício";
    setBreathPhase(true);
    $("breathStatus").textContent=`Prática de ${duration} minuto(s). Inspire por 4 segundos e expire por 6, sem forçar.`;
    breathTimer=setInterval(()=>{
      const now=Date.now(),remaining=breathEnd-now;
      if(remaining<=0){stopBreathing(true);return;}
      if(now>=breathPhaseEnd)setBreathPhase(!inhale);
      const phaseSeconds=Math.max(1,Math.ceil((breathPhaseEnd-now)/1000));
      const seconds=Math.ceil(remaining/1000);
      $("breathStatus").textContent=`${inhale?"Inspire suavemente":"Expire devagar"} · ${phaseSeconds}s · ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")} restantes`;
    },100);
  });

  $("menuToggle").addEventListener("click",()=>{
    const nav=$("mainNav"),open=nav.classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open));
  });
  $("mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("mainNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false");}));

  // O contrato do Supabase permanece inalterado: apenas os campos já existentes são enviados.
  function setupSupabase(){
    const url=window.SUPABASE_URL, key=window.SUPABASE_ANON_KEY;
    if(typeof url==="string"&&url.trim()&&typeof key==="string"&&key.trim()){
      if(window.supabase&&typeof window.supabase.createClient==="function"){
        try{
          supabaseClient=window.supabase.createClient(url.trim().replace(/\/$/,""),key.trim());
          $("connectionStatus").textContent="Banco de dados conectado e pronto para receber avaliações.";
          $("feedbackStatus").textContent="Conexão configurada. Somente as respostas deste formulário são enviadas ao banco; registros de humor e metas ficam neste dispositivo.";
        }catch(error){
          console.error(error);
          $("connectionStatus").textContent="Não foi possível iniciar a conexão com o Supabase. Confira a configuração.";
        }
      }else{
        $("connectionStatus").textContent="A configuração foi encontrada, mas a biblioteca de conexão não carregou. Atualize a página e tente novamente.";
      }
    } else {
      $("connectionStatus").textContent="Configuração do banco não encontrada. Verifique config.js.";
      $("feedbackStatus").textContent="O formulário ficará indisponível até que a URL e a chave pública do Supabase estejam configuradas.";
    }
  }
  $("ratingChoices").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
    rating=Number(b.dataset.rating);
    $("ratingChoices").querySelectorAll("button").forEach(x=>{const active=Number(x.dataset.rating)<=rating;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(Number(x.dataset.rating)===rating));});
  }));
  $("feedbackForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!rating){toast("Escolha uma nota de 1 a 5 estrelas.");return;}
    if(!supabaseClient){toast("Não foi possível conectar ao banco de dados.");return;}
    const payload={
      display_name:$("displayName").value.trim()||"Anônimo",
      rating,
      ease_of_use:$("ease").value,
      tips_useful:$("useful").value,
      comment:$("comment").value.trim()
    };
    const button=$("sendFeedback");button.disabled=true;button.textContent="Enviando...";
    try{
      const {error}=await supabaseClient.from("feedbacks").insert(payload);
      if(error)throw error;
      $("feedbackForm").reset();rating=0;$("ratingChoices").querySelectorAll("button").forEach(x=>{x.classList.remove("active");x.setAttribute("aria-pressed","false");});
      $("feedbackStatus").textContent="Obrigado! Sua avaliação foi registrada no banco de dados.";toast("Feedback enviado com sucesso. Obrigado!");
    }catch(error){console.error(error);$("feedbackStatus").textContent="Não foi possível enviar agora. Confira sua conexão e tente novamente.";toast("Erro ao enviar feedback.");}
    finally{button.disabled=false;button.textContent="Enviar avaliação";}
  });

  renderMoods();renderGoals();renderGratitude();setupSupabase();
})();
