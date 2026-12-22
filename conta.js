// Conta e dados no site próprio (GitHub Pages + Supabase).
window.CONTA=(()=>{
const C=window.CONFIG||{},ligado=/^https:\/\//.test(C.banco||'')&&!C.banco.includes('SEU-PROJETO')&&C.chave&&!C.chave.startsWith('SUA-');
let sb,email='',canal;const ouve=new Set,volta=()=>location.origin+location.pathname;
const lembra=()=>localStorage.getItem('bscatime.lembrar')=='1',guarda={getItem:k=>sessionStorage.getItem(k)??localStorage.getItem(k),setItem(k,v){(lembra()?localStorage:sessionStorage).setItem(k,v)},removeItem(k){sessionStorage.removeItem(k);localStorage.removeItem(k)}};
const fala=e=>{const m=(e?.message||'')+' '+(e?.code||'');if(/invalid.*credentials/i.test(m))return'E-mail ou senha incorretos.';if(/not.?confirmed/i.test(m))return'Confirme seu e-mail pelo link que enviamos e tente de novo.';if(/rate|too many|security purposes/i.test(m))return'Muitas tentativas. Espere alguns minutos e tente de novo.';if(/weak|password should/i.test(m))return'Escolha uma senha mais forte, com letras e números.';if(/same_password|different from the old/i.test(m))return'A nova senha precisa ser diferente da atual.';if(/already/i.test(m))return'Este e-mail já tem cadastro. Entre ou use “Esqueci a senha”.';if(/database error|bsca/i.test(m))return'Só e-mails @bsca.com.br podem se cadastrar.';if(/sending/i.test(m))return'O cadastro foi recebido, mas o e-mail de confirmação não saiu. Avise quem administra a intranet.';return e};
const ok=({data,error})=>{if(error)throw fala(error);return data},T=()=>sb.from('docs');
// Mesma forma de acesso usada pelas telas: doc('colecao/chave') e collection('colecao').
const foto=(id,d)=>({id,exists:!!d,data:()=>d}),avisa=c=>ouve.forEach(o=>(!c||o.c==c)&&o.le());
const db={doc(p){const[c,k]=p.split('/'),le=async()=>foto(k,ok(await T().select('dados').eq('colecao',c).eq('chave',k).maybeSingle())?.dados);return{get:le,
  async set(d){ok(await T().upsert({colecao:c,chave:k,dados:d,atualizado:new Date().toISOString()}));avisa(c)},async delete(){ok(await T().delete().eq('colecao',c).eq('chave',k));avisa(c)},
  onSnapshot(f,e=()=>{}){const o={c,le:()=>le().then(f,e)};ouve.add(o);o.le();return()=>ouve.delete(o)}}},
 collection(c){return{onSnapshot(f,e=()=>{}){const o={c,le:()=>T().select('chave,dados').eq('colecao',c).limit(2000).then(r=>f({docs:ok(r).map(x=>foto(x.chave,x.dados))})).catch(e)};ouve.add(o);o.le();return()=>ouve.delete(o)}}}};
function ligaCanal(){if(canal)return;canal=sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},x=>avisa(x.new?.colecao||x.old?.colecao)).subscribe();document.addEventListener('visibilitychange',()=>document.hidden||avisa())}
async function prepara(u){S.db=db;S.uid=u.id;email=u.email.toLowerCase();S.adm=!!ok(await sb.rpc('sou_admin'));const a=await db.doc('acessos/'+u.id).get();S.ac={[u.id]:a.data()||{}};
 const c=await db.doc('cadastro/'+u.id).get();S.cad=c.data();if(!S.cad&&!S.ac[u.id].bloqueado){const m=u.user_metadata||{};S.cad={nome:m.nome||email,funcao:m.funcao||'',area:m.area||'',fone:m.fone||'',niver:m.niver||'',email,criado:new Date().toISOString()};await db.doc('cadastro/'+u.id).set(S.cad)}S.cad??={email,nome:email};
 db.doc('acessos/'+u.id).onSnapshot(s=>{S.ac[u.id]=s.data()||{};PORTA.confere()});ligaCanal();return'dentro'}
return{porEmail:true,agendaViva:true,scripts:['app.js','quiz.js','intranet.js','academy.js','marca.js'],semAcesso:'Não consegui falar com o banco de dados. Verifique a internet e tente de novo. Se continuar, avise quem administra a intranet.',
liberado:()=>!!S.uid&&!S.ac[S.uid]?.bloqueado,
async iniciar(){if(!ligado)return{estado:'config'};const rec=/type=recovery/.test(location.hash),link=/access_token=|error_code=/.test(location.hash);sb=supabase.createClient(C.banco,C.chave,{auth:{storage:guarda,flowType:'implicit',detectSessionInUrl:true}});const{data}=await sb.auth.getSession();if(link)history.replaceState(null,'',volta());const u=data.session?.user;if(!u)return{estado:'entrar'};if(rec){return{estado:'definir',email:u.email}}return{estado:await prepara(u),email:u.email}},
async criar(c,s,l){localStorage.setItem('bscatime.lembrar',l?'1':'0');const{email:e,criado,...m}=c,d=ok(await sb.auth.signUp({email:e,password:s,options:{data:m,emailRedirectTo:volta()}}));if(d.user&&!d.user.identities?.length)throw'Este e-mail já tem cadastro. Entre ou use “Esqueci a senha”.';return d.session?prepara(d.user):'confirmar'},
async entrar(e,s,l){localStorage.setItem('bscatime.lembrar',l?'1':'0');return prepara(ok(await sb.auth.signInWithPassword({email:e,password:s})).user)},
async nova(e){ok(await sb.auth.resetPasswordForEmail(e,{redirectTo:volta()}));return'enviado'},
async definir(s){return prepara(ok(await sb.auth.updateUser({password:s})).user)},
async troca(a,n){ok(await sb.auth.signInWithPassword({email,password:a}).then(r=>r.error?{error:{message:'atual'}}:r).catch(()=>({error:{message:'atual'}})).then(r=>{if(r.error)throw'A senha atual não confere.';return r}));ok(await sb.auth.updateUser({password:n}))},
async sair(){ouve.clear();if(canal){sb.removeChannel(canal);canal=null}await sb.auth.signOut({scope:'local'});location.replace(volta())},
async conteudo(){const l=ok(await T().select('chave,dados').eq('colecao','conteudo').in('chave',['dados','textos','interno'])),m=Object.fromEntries(l.map(x=>[x.chave,x.dados]));if(!m.dados||!m.textos||!m.interno){CONTA.semAcesso='O conteúdo da intranet ainda não foi carregado no banco. Rode o arquivo 2-conteudo.sql do guia de instalação.';throw Error('sem conteudo')}window.DADOS=m.dados;window.CONTEUDO=m.textos;window.INTERNO=m.interno},
async imagens(){const d=(await db.doc('conteudo/imagens').get()).data();if(!d?.fotos)throw Error('sem catálogo');return d},
async confirmados(){return Object.fromEntries(Object.entries(S.cads).map(([k,v])=>[k,v.email]))},
async chama(b){const{data,error}=await sb.functions.invoke('solicitacoes',{body:b});if(error||data?.erro)throw Error(data?.erro||error.message);return data}}})();
window.MONDAY={url:'https://bsca-bunch.monday.com/boards/18445208227',
envia:id=>CONTA.chama({acao:'enviar',id}).then(r=>r.item),le:ids=>CONTA.chama({acao:'ler',ids}).then(r=>r.itens),responde:(uid,id,item,status,texto)=>CONTA.chama({acao:'responder',uid,id,status,texto})};
