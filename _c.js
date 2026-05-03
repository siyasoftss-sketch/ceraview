
/* ═══════════════════════════════════════════════════════
   NOTEPAD PRO — ENGINE v5
   Features: Multi-doc, Rich Editor, AI, Voice, Themes,
             Stats, Find&Replace, Templates, Export, Zen
═══════════════════════════════════════════════════════ */
var NP = (function() {
  'use strict';

  var STORE = 'notepadpro_v5';
  var ed = null, earea = null;
  var autoTmr = null;
  var findOpen = false, zenOn = false;
  var curDocId = null;
  var sbFilter = '';
  var lastAiResponse = '';
  var recognition = null, isRecording = false;
  var openPanel = null;

  /* ─── TEMPLATES ─── */
  var TEMPLATES = [
    {
      icon:'📝', name:'Meeting Notes',
      desc:'Structured template for team meetings',
      content:`<h1>Meeting Notes</h1><p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p><p><strong>Attendees:</strong> </p><p><strong>Agenda:</strong></p><ul><li></li><li></li></ul><h2>Discussion</h2><p></p><h2>Action Items</h2><ul><li><strong>[ ]</strong> </li></ul><h2>Next Steps</h2><p></p>`
    },
    {
      icon:'📋', name:'Project Brief',
      desc:'Outline a project with goals and timeline',
      content:`<h1>Project Brief</h1><h2>Overview</h2><p></p><h2>Goals</h2><ul><li></li><li></li></ul><h2>Scope</h2><p></p><h2>Timeline</h2><p><strong>Start:</strong> &nbsp;&nbsp;<strong>End:</strong> </p><h2>Team</h2><p></p><h2>Budget</h2><p></p>`
    },
    {
      icon:'✉️', name:'Professional Email',
      desc:'Clean email structure for formal writing',
      content:`<p>Subject: </p><hr><p>Dear [Name],</p><p></p><p>I hope this message finds you well. I am writing to </p><p></p><p>Please let me know if you have any questions.</p><p></p><p>Best regards,<br>[Your Name]<br>[Your Title]</p>`
    },
    {
      icon:'📖', name:'Blog Post',
      desc:'Structure for a compelling blog article',
      content:`<h1>Your Blog Title Here</h1><p><em>Published on ${new Date().toLocaleDateString()} · 5 min read</em></p><hr><p></p><h2>Introduction</h2><p></p><h2>Main Point 1</h2><p></p><h2>Main Point 2</h2><p></p><h2>Main Point 3</h2><p></p><h2>Conclusion</h2><p></p>`
    },
    {
      icon:'🎯', name:'Goal Tracker',
      desc:'Weekly goals and habits tracker',
      content:`<h1>Goals — ${new Date().toLocaleDateString('en',{month:'long',year:'numeric'})}</h1><h2>Monthly Goals</h2><ul><li></li><li></li><li></li></ul><h2>Weekly Focus</h2><ul><li><strong>Mon:</strong> </li><li><strong>Tue:</strong> </li><li><strong>Wed:</strong> </li><li><strong>Thu:</strong> </li><li><strong>Fri:</strong> </li></ul><h2>Reflections</h2><p></p>`
    },
    {
      icon:'🔬', name:'Research Notes',
      desc:'Organize research with sources and findings',
      content:`<h1>Research: [Topic]</h1><p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p><h2>Research Question</h2><p></p><h2>Key Findings</h2><ul><li></li><li></li></ul><h2>Sources</h2><ul><li></li><li></li></ul><h2>Analysis</h2><p></p><h2>Conclusions</h2><p></p>`
    },
    {
      icon:'💭', name:'Daily Journal',
      desc:'Reflect on your day with prompts',
      content:`<h1>Journal — ${new Date().toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric'})}</h1><h2>How I feel today</h2><p></p><h2>What happened today</h2><p></p><h2>What I'm grateful for</h2><ul><li></li><li></li><li></li></ul><h2>Tomorrow's intention</h2><p></p>`
    },
    {
      icon:'📣', name:'Press Release',
      desc:'Standard press release format',
      content:`<h1>FOR IMMEDIATE RELEASE</h1><p><strong>[Company Name] [Achieves/Launches/Announces] [What]</strong></p><p><em>[City, Date]</em> — </p><p></p><h2>About [Company]</h2><p></p><p><strong>Contact:</strong><br>[Name]<br>[Email]<br>[Phone]</p><p>###</p>`
    }
  ];

  /* ─── STORAGE ─── */
  function gs() { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch(e) { return null; } }
  function ps(obj) { try { localStorage.setItem(STORE, JSON.stringify(obj)); } catch(e) {} }

  /* ─── INIT ─── */
  function init() {
    ed = document.getElementById('editor');
    earea = document.getElementById('earea');

    var store = gs();
    if (!store || !store.docs || !store.docs.length) {
      store = { docs:[], activeId:null, theme:'light' };
      var doc = makeDoc('Welcome to Notepad Pro',
        '<h1>Welcome to Notepad Pro 🎉</h1>' +
        '<p>A premium writing studio built for everyone — students, professionals, writers, and thinkers.</p>' +
        '<h2>Features</h2><ul>' +
        '<li><strong>Multi-document management</strong> — create, organize, and switch between documents</li>' +
        '<li><strong>Rich text formatting</strong> — fonts, colors, headings, lists, and more</li>' +
        '<li><strong>AI Writing Assistant</strong> — improve, summarize, translate, or continue your writing</li>' +
        '<li><strong>Voice input</strong> — dictate your notes hands-free</li>' +
        '<li><strong>Zen Mode</strong> — distraction-free writing environment</li>' +
        '<li><strong>Export</strong> — download as TXT, HTML, or Markdown</li>' +
        '</ul><h2>Getting Started</h2>' +
        '<p>Click <strong>New</strong> in the sidebar to create a new document, or start typing here!</p>' +
        '<p>Press <strong>Ctrl+F</strong> to find and replace text, and <strong>Ctrl+Shift+A</strong> to open the AI Assistant.</p>'
      );
      store.docs.push(doc);
      store.activeId = doc.id;
    }

    document.documentElement.setAttribute('data-theme', store.theme || 'light');
    updateThemePills(store.theme || 'light');

    curDocId = store.activeId;
    renderSidebar(store);
    loadDoc(store, curDocId);
    ps(store);
    buildTemplates();
    initResizer();
    initVoice();
    initKeys();
    ed.focus();
  }

  function makeDoc(name, html) {
    return {
      id: Date.now() + '_' + Math.random().toString(36).slice(2,6),
      name: name || 'Untitled Document',
      html: html || '',
      created: new Date().toISOString(),
      modified: new Date().toISOString()
    };
  }

  /* ─── LOAD / SAVE ─── */
  function loadDoc(store, id) {
    var doc = findDoc(store, id);
    if (!doc) return;
    curDocId = id; store.activeId = id;
    ed.innerHTML = doc.html || '';
    var title = document.getElementById('docTitle');
    title.value = doc.name;
    document.getElementById('sbDocName').textContent = doc.name;
    updateStats(); scrollToTop();
  }
  function findDoc(store, id) {
    for (var i=0; i<store.docs.length; i++) if (store.docs[i].id===id) return store.docs[i];
    return null;
  }
  function saveCurrentToStore(store) {
    if (!curDocId) return;
    var doc = findDoc(store, curDocId);
    if (!doc) return;
    doc.html = ed.innerHTML;
    doc.name = document.getElementById('docTitle').value || 'Untitled Document';
    doc.modified = new Date().toISOString();
  }

  /* ─── SIDEBAR ─── */
  function renderSidebar(store, filter) {
    var list = document.getElementById('docList');
    list.innerHTML = '';
    var docs = store.docs.slice().reverse();
    docs.forEach(function(doc) {
      if (filter && !doc.name.toLowerCase().includes(filter.toLowerCase())) return;
      var div = document.createElement('div');
      div.className = 'doc-item' + (doc.id === store.activeId ? ' active' : '');
      var preview = (doc.html||'').replace(/<[^>]*>/g,'').substring(0,50) || 'Empty document';
      var date = new Date(doc.modified).toLocaleDateString('en',{month:'short',day:'numeric'});
      var words = ((doc.html||'').replace(/<[^>]*>/g,'').trim()||'').split(/\s+/).filter(Boolean).length;
      div.innerHTML =
        '<div class="doc-item-icon"><i class="fas fa-file-alt"></i></div>' +
        '<div class="doc-item-info">' +
          '<div class="doc-item-name">' + escHtml(doc.name) + '</div>' +
          '<div class="doc-item-meta"><span>' + date + '</span><span>' + words + ' words</span></div>' +
        '</div>' +
        '<button class="doc-item-del" title="Delete">&#10005;</button>';
      div.querySelector('.doc-item-del').onclick = function(e) { e.stopPropagation(); deleteDoc(doc.id); };
      div.onclick = function() { switchDoc(doc.id); };
      list.appendChild(div);
    });
    if (!list.children.length) {
      list.innerHTML = '<div style="padding:18px 14px;font-size:13px;color:var(--text-tertiary);text-align:center">No documents found</div>';
    }
  }
  function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function sbSearch(v) { sbFilter=v; var store=gs(); if(store) renderSidebar(store, v); }

  function scrollToTop() { var ea=document.getElementById('earea'); if(ea) ea.scrollTop=0; }

  /* ─── SWITCHING ─── */
  function switchDoc(id) {
    var store=gs(); if(!store) return;
    saveCurrentToStore(store); store.activeId=id; ps(store);
    curDocId=id; loadDoc(store, id); renderSidebar(store, sbFilter);
  }

  /* ─── NEW DOC ─── */
  function newDoc() {
    var store=gs(); saveCurrentToStore(store);
    var doc=makeDoc('Untitled Document','');
    store.docs.push(doc); store.activeId=doc.id; curDocId=doc.id;
    ps(store); loadDoc(store, doc.id); renderSidebar(store, sbFilter);
    setTimeout(function(){ document.getElementById('docTitle').select(); }, 80);
    toast('✨ New document created');
  }

  /* ─── DELETE DOC ─── */
  function deleteDoc(id) {
    var store=gs();
    if (store.docs.length===1) { toast('Cannot delete the only document'); return; }
    if (!confirm('Delete this document? This cannot be undone.')) return;
    store.docs=store.docs.filter(function(d){ return d.id!==id; });
    if (store.activeId===id) { store.activeId=store.docs[store.docs.length-1].id; }
    ps(store); curDocId=store.activeId; loadDoc(store, store.activeId); renderSidebar(store, sbFilter);
    toast('Document deleted');
  }

  /* ─── AUTO-SAVE ─── */
  function autoSave() {
    clearTimeout(autoTmr);
    var dot=document.getElementById('saveDot'), txt=document.getElementById('saveTxt');
    dot.classList.add('saving'); txt.textContent='Saving…';
    autoTmr=setTimeout(function(){
      var store=gs();
      if(store){ saveCurrentToStore(store); ps(store); renderSidebar(store, sbFilter); }
      dot.classList.remove('saving'); txt.textContent='Saved';
    }, 600);
  }

  /* ─── NAME CHANGE ─── */
  function nameChange() {
    var n=document.getElementById('docTitle').value||'Untitled';
    document.getElementById('sbDocName').textContent=n;
    autoSave();
  }

  /* ─── INPUT ─── */
  function onInput() { updateStats(); autoSave(); }

  /* ─── STATS ─── */
  function updateStats() {
    var raw = ed ? (ed.innerText || '') : '';
    var ch = raw.length;
    var chNS = raw.replace(/\s/g,'').length;
    var wd = raw.trim()==='' ? 0 : raw.trim().split(/\s+/).length;
    var sen = (raw.match(/[.!?]+/g)||[]).length;
    var par = raw.trim()==='' ? 0 : raw.split(/\n\s*\n/).filter(function(p){ return p.trim(); }).length || 1;
    var lines = raw.trim()==='' ? 0 : raw.split('\n').length;
    var rt = wd<200 ? '<1 min' : Math.round(wd/200)+' min';

    setEl('sbWords', wd+' words');
    setEl('sbChars', ch+' chars');
    setEl('sbLines', lines+' line'+(lines!==1?'s':''));
    setEl('sbRead', rt+' read');
    setEl('floatWc', wd+' words');
    setEl('ps1',wd); setEl('ps2',ch); setEl('ps3',chNS);
    setEl('ps4',sen); setEl('ps5',par); setEl('ps6',rt); setEl('ps7',lines);
  }
  function setEl(id,v) { var e=document.getElementById(id); if(e) e.textContent=v; }

  /* ─── SCROLL / PROGRESS ─── */
  function onScroll() {
    var ea=document.getElementById('earea');
    var prog=document.getElementById('progressBar');
    if(!ea||!prog) return;
    var pct=(ea.scrollTop/(ea.scrollHeight-ea.clientHeight))*100;
    prog.style.width=Math.min(100,Math.max(0,pct))+'%';
  }

  /* ─── KEYDOWN ─── */
  function onKey(e) {
    if(e.ctrlKey&&e.key==='f'){e.preventDefault();findToggle();}
    if(e.ctrlKey&&e.key==='s'){e.preventDefault();dl('txt');}
    if(e.ctrlKey&&e.key==='\\'){e.preventDefault();toggleSidebar();}
    if(e.ctrlKey&&e.shiftKey&&e.key==='A'){e.preventDefault();panelOpen('ai');}
    if(e.ctrlKey&&e.shiftKey&&e.key==='Z'){e.preventDefault();zen();}
    if(e.ctrlKey&&e.altKey&&e.key==='n'){e.preventDefault();newDoc();}
    if(e.key==='Escape'){if(zenOn)zen();if(findOpen)findToggle();closeAllPanels();}
    updateCursor();
  }
  function onSel(){updateStats();updateCursor();}
  function updateCursor(){
    try{
      var sel=window.getSelection();if(!sel||!sel.rangeCount)return;
      var range=sel.getRangeAt(0);
      var pre=range.cloneRange();pre.selectNodeContents(ed);pre.setEnd(range.startContainer,range.startOffset);
      var text=pre.toString();
      var lines=text.split('\n');
      setEl('sbCursor','Ln '+(lines.length)+', Col '+(lines[lines.length-1].length+1));
    }catch(e){}
  }

  /* ─── EXEC ─── */
  function exec(cmd,val){
    ed.focus();
    document.execCommand(cmd,false,val||null);
    updateStats();
  }
  function setFontSize(sz){ ed.style.fontSize=sz+'px'; }
  function textCol(c){ document.getElementById('txPrev').style.background=c; exec('foreColor',c); }
  function hilite(c){ document.getElementById('hlPrev').style.background=c; exec('hiliteColor',c); }
  function insertBlockquote(){
    var sel=window.getSelection();
    var text=sel?sel.toString():'';
    if(!text) text='Quoted text here...';
    exec('insertHTML','<blockquote>'+text+'</blockquote><p></p>');
  }
  function insertHR(){ exec('insertHTML','<hr>'); }
  function insertLink(){
    var url=prompt('Enter URL:','https://');
    if(!url) return;
    var txt=window.getSelection().toString()||url;
    exec('insertHTML','<a href="'+escHtml(url)+'" target="_blank">'+escHtml(txt)+'</a>');
  }

  /* ─── SIDEBAR TOGGLE ─── */
  function toggleSidebar(){
    var sb=document.getElementById('sidebar');
    sb.classList.toggle('collapsed');
    updateFindbarOffset();
  }

  function updateFindbarOffset(){
    var sb=document.getElementById('sidebar');
    var fb=document.getElementById('findbar');
    var sideW=sb.classList.contains('collapsed')?0:sb.offsetWidth;
    fb.style.left=(sideW+5)+'px';
  }

  /* ─── THEME ─── */
  function theme(t){
    document.documentElement.setAttribute('data-theme',t);
    var store=gs(); if(store){ store.theme=t; ps(store); }
    updateThemePills(t);
    toast('Theme: '+t.charAt(0).toUpperCase()+t.slice(1));
  }
  function updateThemePills(t){
    var pills=['light','dark'];
    pills.forEach(function(p){
      var el=document.getElementById('thPill'+p.charAt(0).toUpperCase()+p.slice(1));
      if(el) el.classList.toggle('on', p===t);
    });
  }

  /* ─── ZEN ─── */
  function zen(){
    zenOn=!zenOn;
    document.body.classList.toggle('zen',zenOn);
    toast(zenOn?'Zen Mode — press Esc to exit':'Zen Mode: Off');
  }

  /* ─── CLEAR ─── */
  function clear(){
    if(!confirm('Clear document content?')) return;
    ed.innerHTML=''; autoSave(); updateStats(); toast('Document cleared');
  }

  /* ─── FIND ─── */
  function findToggle(){
    findOpen=!findOpen;
    document.getElementById('findbar').classList.toggle('open',findOpen);
    if(findOpen){
      setTimeout(function(){ document.getElementById('fTerm').focus(); },80);
      updateFindbarOffset();
    } else { setEl('fInfo',''); }
  }
  function doFind(){
    var term=document.getElementById('fTerm').value.trim();
    if(!term){setEl('fInfo','');return;}
    var txt=ed.innerText||'';
    var re=new RegExp(reEsc(term),'gi');
    var m=txt.match(re);
    setEl('fInfo',m?m.length+' match(es)':'No matches found');
  }
  function fNext(){
    var t=document.getElementById('fTerm').value; if(!t) return;
    var txt=ed.innerText||'';
    var idx=txt.toLowerCase().indexOf(t.toLowerCase(),getCaretPos()+1);
    if(idx===-1) idx=txt.toLowerCase().indexOf(t.toLowerCase(),0);
    if(idx!==-1) setCaretToText(idx,idx+t.length);
  }
  function fPrev(){
    var t=document.getElementById('fTerm').value; if(!t) return;
    var txt=ed.innerText||'';
    var from=getCaretPos()-1; if(from<0) from=txt.length;
    var idx=txt.toLowerCase().lastIndexOf(t.toLowerCase(),from-1);
    if(idx!==-1) setCaretToText(idx,idx+t.length);
  }
  function getCaretPos(){
    var sel=window.getSelection();
    if(!sel||!sel.rangeCount) return 0;
    var range=sel.getRangeAt(0);
    var pre=range.cloneRange();
    pre.selectNodeContents(ed); pre.setEnd(range.startContainer,range.startOffset);
    return pre.toString().length;
  }
  function setCaretToText(start,end){
    var walker=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT,null,false);
    var node,pos=0,startNode,startOff,endNode,endOff;
    while((node=walker.nextNode())){
      var len=node.nodeValue.length;
      if(!startNode&&pos+len>=start){startNode=node;startOff=start-pos;}
      if(!endNode&&pos+len>=end){endNode=node;endOff=end-pos;break;}
      pos+=len;
    }
    if(startNode&&endNode){
      var range=document.createRange();
      range.setStart(startNode,startOff); range.setEnd(endNode,endOff);
      var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      startNode.parentElement.scrollIntoView({block:'center'});
    }
  }
  function doReplace(){
    var term=document.getElementById('fTerm').value;
    var rep=document.getElementById('fRepl').value;
    if(!term) return;
    var re=new RegExp(reEsc(term),'gi');
    var n=(ed.innerHTML.match(re)||[]).length;
    ed.innerHTML=ed.innerHTML.replace(re,rep);
    autoSave(); updateStats(); toast('Replaced '+n+' occurrence(s)');
    setEl('fInfo','Replaced '+n);
  }
  function reEsc(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }

  /* ─── DOWNLOAD ─── */
  function dl(type){
    var name=(document.getElementById('docTitle').value||'document').replace(/[^a-zA-Z0-9 _-]/g,'').trim();
    var content,mime,ext;
    if(type==='html'){
      content='<!DOCTYPE html><html><head><meta charset="UTF-8"><title>'+escHtml(name)+'</title><style>body{font-family:Georgia,serif;max-width:800px;margin:60px auto;padding:0 20px;line-height:1.8;color:#1a1a1a}</style></head><body>'+ed.innerHTML+'</body></html>';
      mime='text/html'; ext='.html';
    } else if(type==='md'){
      content=htmlToMarkdown(ed.innerHTML);
      mime='text/markdown'; ext='.md';
    } else {
      content=ed.innerText||'';
      mime='text/plain'; ext='.txt';
    }
    var blob=new Blob([content],{type:mime});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=name+ext; a.click();
    URL.revokeObjectURL(a.href);
    toast('Downloaded as '+ext.toUpperCase());
  }

  function htmlToMarkdown(html){
    var div=document.createElement('div'); div.innerHTML=html;
    var md=div.innerText||div.textContent||'';
    return md;
  }

  /* ─── OPEN FILE ─── */
  function openFile(e){
    var file=e.target.files[0]; if(!file) return;
    var reader=new FileReader();
    reader.onload=function(ev){
      var content=ev.target.result;
      var store=gs()||{docs:[],activeId:null,theme:'light'};
      saveCurrentToStore(store);
      var newD=makeDoc(file.name,'');
      var escaped=content.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      var html=escaped.split('\n').map(function(l){ return '<div>'+(l===''?'<br>':l)+'</div>'; }).join('');
      newD.html=html; newD.name=file.name;
      store.docs.push(newD); store.activeId=newD.id; curDocId=newD.id;
      ps(store); ed.innerHTML=html;
      document.getElementById('docTitle').value=file.name;
      document.getElementById('sbDocName').textContent=file.name;
      renderSidebar(store,sbFilter); updateStats();
      toast('Opened: '+file.name);
    };
    reader.readAsText(file); e.target.value='';
  }

  /* ─── PANELS ─── */
  var panelMap={ai:'aiPanel',stats:'statsPanel',shortcuts:'shortcutsPanel',templates:'templatesPanel'};
  function panelOpen(key){
    closeAllPanels();
    var id=panelMap[key];
    if(!id) return;
    document.getElementById(id).classList.add('open');
    document.getElementById('overlay').classList.add('open');
    openPanel=key;
    if(key==='stats') updateStats();
  }
  function panelClose(key){
    var id=panelMap[key];
    if(id) document.getElementById(id).classList.remove('open');
    document.getElementById('overlay').classList.remove('open');
    openPanel=null;
  }
  function closeAllPanels(){
    Object.values(panelMap).forEach(function(id){ document.getElementById(id).classList.remove('open'); });
    document.getElementById('overlay').classList.remove('open');
    openPanel=null;
  }

  /* ─── DROPDOWN ─── */
  function toggleDropdown(id){
    var menu=document.getElementById(id);
    var was=menu.classList.contains('open');
    document.querySelectorAll('.dropdown-menu').forEach(function(m){ m.classList.remove('open'); });
    if(!was) menu.classList.add('open');
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest('.dropdown')) {
      document.querySelectorAll('.dropdown-menu').forEach(function(m){ m.classList.remove('open'); });
    }
  });

  /* ─── TEMPLATES ─── */
  function buildTemplates(){
    var grid=document.getElementById('tplGrid');
    if(!grid) return;
    grid.innerHTML='';
    TEMPLATES.forEach(function(t){
      var div=document.createElement('div');
      div.className='tpl-item';
      div.innerHTML='<div class="tpl-icon">'+t.icon+'</div><div class="tpl-info"><div class="tpl-name">'+escHtml(t.name)+'</div><div class="tpl-desc">'+escHtml(t.desc)+'</div></div>';
      div.onclick=function(){
        if(!confirm('Apply template "'+t.name+'"? Current content will be replaced.')) return;
        ed.innerHTML=t.content;
        autoSave(); updateStats();
        panelClose('templates');
        toast('Template applied: '+t.name);
      };
      grid.appendChild(div);
    });
  }

  /* ─── AI ASSISTANT ─── */
  function aiChip(prompt){ document.getElementById('aiInput').value=prompt; }
  function aiAsk(){
    var input=document.getElementById('aiInput').value.trim();
    if(!input){ toast('Please enter a prompt'); return; }
    var docContent=ed.innerText||'';
    var prompt=input+'\n\n--- Document Content ---\n'+docContent.substring(0,3000);

    var resp=document.getElementById('aiResp');
    var goBtn=document.getElementById('aiGoBtn');
    var copyBtn=document.getElementById('aiCopyBtn');
    var insertBtn=document.getElementById('aiInsertBtn');
    resp.textContent='Thinking…'; resp.classList.add('loading');
    goBtn.disabled=true; copyBtn.style.display='none'; insertBtn.style.display='none';

    fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        model:'claude-sonnet-4-20250514',
        max_tokens:1000,
        system:'You are an expert writing assistant integrated into a premium notepad app. Help the user with their writing tasks. Be concise, clear, and helpful. When improving text, provide the improved version directly.',
        messages:[{role:'user',content:prompt}]
      })
    })
    .then(function(r){ return r.json(); })
    .then(function(data){
      var text='';
      if(data.content&&data.content.length){
        data.content.forEach(function(block){ if(block.type==='text') text+=block.text; });
      } else if(data.error){ text='Error: '+data.error.message; }
      resp.textContent=text||'No response received.';
      resp.classList.remove('loading');
      lastAiResponse=text;
      goBtn.disabled=false;
      copyBtn.style.display='inline-block';
      insertBtn.style.display='inline-block';
    })
    .catch(function(err){
      resp.textContent='Error: Could not reach AI. Check your connection.';
      resp.classList.remove('loading');
      goBtn.disabled=false;
      lastAiResponse='';
    });
  }
  function aiCopy(){
    if(!lastAiResponse) return;
    navigator.clipboard.writeText(lastAiResponse).then(function(){ toast('Copied to clipboard!'); });
  }
  function aiInsert(){
    if(!lastAiResponse) return;
    ed.focus();
    exec('insertHTML','<p>'+escHtml(lastAiResponse).replace(/\n/g,'</p><p>')+'</p>');
    toast('Inserted into document');
  }

  /* ─── VOICE INPUT ─── */
  function initVoice(){
    if(!('webkitSpeechRecognition' in window||'SpeechRecognition' in window)){
      document.getElementById('voiceBtn').style.opacity='0.3';
      document.getElementById('voiceBtn').title='Voice not supported in this browser';
      return;
    }
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    recognition=new SR();
    recognition.continuous=true; recognition.interimResults=true;
    recognition.onresult=function(e){
      var transcript='';
      for(var i=e.resultIndex;i<e.results.length;i++){
        if(e.results[i].isFinal){
          transcript+=e.results[i][0].transcript;
        }
      }
      if(transcript){
        ed.focus();
        exec('insertText',transcript+' ');
      }
    };
    recognition.onerror=function(){ stopVoice(); toast('Voice error. Try again.'); };
    recognition.onend=function(){ if(isRecording) stopVoice(); };
  }
  function toggleVoice(){
    if(!recognition){ toast('Voice not supported in this browser'); return; }
    if(isRecording){ stopVoice(); } else { startVoice(); }
  }
  function startVoice(){
    try{
      recognition.start(); isRecording=true;
      document.getElementById('voiceBtn').classList.add('recording');
      toast('🎙️ Listening… speak now');
    }catch(e){ toast('Could not start voice input'); }
  }
  function stopVoice(){
    try{ recognition.stop(); }catch(e){}
    isRecording=false;
    document.getElementById('voiceBtn').classList.remove('recording');
    toast('Voice input stopped');
  }

  /* ─── RESIZER ─── */
  function initResizer(){
    var dragging=false;
    var rsz=document.getElementById('rsz');
    rsz.addEventListener('mousedown',function(e){ dragging=true; rsz.classList.add('drag'); e.preventDefault(); });
    document.addEventListener('mousemove',function(e){
      if(!dragging) return;
      var w=e.clientX;
      if(w>140&&w<500){ document.getElementById('sidebar').style.width=w+'px'; updateFindbarOffset(); }
    });
    document.addEventListener('mouseup',function(){ dragging=false; rsz.classList.remove('drag'); });
  }

  /* ─── KEYS ─── */
  function initKeys(){
    document.addEventListener('keydown',function(e){
      if(e.ctrlKey&&e.key==='f'){e.preventDefault();findToggle();}
    });
  }

  /* ─── TOAST ─── */
  function toast(msg){
    var stack=document.getElementById('toastStack');
    var t=document.createElement('div');
    t.className='toast'; t.textContent=msg;
    stack.appendChild(t);
    setTimeout(function(){
      t.style.animation='toastOut 0.3s forwards';
      setTimeout(function(){ if(t.parentNode) t.remove(); },320);
    },2300);
  }

  /* ─── BOOT ─── */
  window.addEventListener('DOMContentLoaded',function(){ init(); });

  /* ─── EXPOSE ─── */
  return {
    onInput:onInput, onKey:onKey, onSel:onSel, onScroll:onScroll,
    nameChange:nameChange,
    exec:exec, setFontSize:setFontSize, textCol:textCol, hilite:hilite,
    insertBlockquote:insertBlockquote, insertHR:insertHR, insertLink:insertLink,
    clear:clear, theme:theme, zen:zen,
    findToggle:findToggle, doFind:doFind, fNext:fNext, fPrev:fPrev, doReplace:doReplace,
    dl:dl, openFile:openFile,
    newDoc:newDoc, toggleSidebar:toggleSidebar, sbSearch:sbSearch,
    panelOpen:panelOpen, panelClose:panelClose, closeAllPanels:closeAllPanels,
    toggleDropdown:toggleDropdown,
    aiChip:aiChip, aiAsk:aiAsk, aiCopy:aiCopy, aiInsert:aiInsert,
    toggleVoice:toggleVoice,
    toast:toast
  };
}());
