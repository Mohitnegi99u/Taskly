(function(){
  var KEY='taskly.tasks', tasks=[], filter='all', editingId=null;
  var $=function(id){return document.getElementById(id)};
  var list=$('list'), input=$('new'), count=$('count');

  function load(){
    try{var raw=localStorage.getItem(KEY); if(raw){tasks=JSON.parse(raw)||[]}}catch(e){tasks=[]}
    if(!Array.isArray(tasks)||!tasks.length&&!hasSaved()){tasks=[{id:1,text:'Try adding your own task',done:false},{id:2,text:'Tick this one off',done:true}]}
  }
  function hasSaved(){try{return localStorage.getItem(KEY)!==null}catch(e){return false}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch(e){}}

  function add(){
    var t=input.value.trim();
    if(!t){input.focus();return}
    tasks.unshift({id:Date.now(),text:t,done:false});
    input.value='';save();render();input.focus();
  }
  function toggle(id){tasks.forEach(function(t){if(t.id===id)t.done=!t.done});save();render()}
  function remove(id){tasks=tasks.filter(function(t){return t.id!==id});save();render()}
  function commit(id,val){
    val=val.trim();
    if(val){tasks.forEach(function(t){if(t.id===id)t.text=val})}
    editingId=null;save();render();
  }

  function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}

  function render(){
    list.innerHTML='';
    var shown=tasks.filter(function(t){return filter==='all'||(filter==='done'?t.done:!t.done)});
    if(!shown.length){
      var msg=filter==='done'?'Nothing completed yet.':filter==='active'?'No active tasks. Add one above.':'No tasks yet. Add your first one above.';
      var li=el('li','empty',msg);li.style.display='block';list.appendChild(li);
    }
    shown.forEach(function(t){
      var li=el('li',t.done?'done':'');
      var cb=el('input');cb.type='checkbox';cb.checked=t.done;cb.setAttribute('aria-label','Mark “'+t.text+'” as done');
      cb.addEventListener('change',function(){toggle(t.id)});
      li.appendChild(cb);
      if(editingId===t.id){
        var ed=el('input','edit');ed.type='text';ed.value=t.text;ed.maxLength=120;ed.setAttribute('aria-label','Edit task');
        ed.style.flex='1';
        ed.addEventListener('keydown',function(e){if(e.key==='Enter')commit(t.id,ed.value);if(e.key==='Escape'){editingId=null;render()}});
        li.appendChild(ed);
        var s=el('button','icon','Save');s.addEventListener('click',function(){commit(t.id,ed.value)});li.appendChild(s);
        setTimeout(function(){ed.focus();ed.select()},0);
      }else{
        li.appendChild(el('span','label',t.text));
        var e=el('button','icon','Edit');e.setAttribute('aria-label','Edit “'+t.text+'”');
        e.addEventListener('click',function(){editingId=t.id;render()});li.appendChild(e);
        var d=el('button','icon del','Delete');d.setAttribute('aria-label','Delete “'+t.text+'”');
        d.addEventListener('click',function(){remove(t.id)});li.appendChild(d);
      }
      list.appendChild(li);
    });
    var left=tasks.filter(function(t){return !t.done}).length;
    count.textContent=left+(left===1?' task left':' tasks left');
    $('clear').style.visibility=tasks.some(function(t){return t.done})?'visible':'hidden';
  }

  $('addBtn').addEventListener('click',add);
  input.addEventListener('keydown',function(e){if(e.key==='Enter')add()});
  $('tabs').addEventListener('click',function(e){
    var f=e.target.getAttribute&&e.target.getAttribute('data-f');if(!f)return;
    filter=f;
    Array.prototype.forEach.call($('tabs').children,function(b){b.setAttribute('aria-pressed',b.getAttribute('data-f')===f)});
    render();
  });
  $('clear').addEventListener('click',function(){tasks=tasks.filter(function(t){return !t.done});save();render()});

  load();render();
})();
