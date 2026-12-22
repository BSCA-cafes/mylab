// Prazo mínimo por prioridade, em dias úteis (sem sábados, domingos e feriados nacionais). O dia do pedido não conta.
window.PRAZOS=(()=>{
const MIN={Normal:5,Importante:3,Urgente:1},p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),de=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)};
const pascoa=a=>{const c=Math.floor,G=a%19,C=c(a/100),H=(C-c(C/4)-c((8*C+13)/25)+19*G+15)%30,I=H-c(H/28)*(1-c(29/(H+1))*c((21-G)/11)),J=(a+c(a/4)+I+2-C+c(C/4))%7,L=I-J,m=3+c((L+40)/44);return new Date(a,m-1,L+28-31*c(m/4),12)};
const feriado=d=>{const s=iso(d).slice(5);if(['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'].includes(s))return true;const f=pascoa(d.getFullYear());f.setDate(f.getDate()-2);return iso(f)==iso(d)};
const util=s=>{const d=de(s);return d.getDay()%6!=0&&!feriado(d)};
const soma=(s,n)=>{const d=de(s);while(n>0){d.setDate(d.getDate()+1);if(util(iso(d)))n--}return iso(d)};
const proximo=s=>{const d=de(s);while(!util(iso(d)))d.setDate(d.getDate()+1);return iso(d)};
const minimo=(prio,hoje)=>soma(hoje,MIN[prio]);
// Devolve a data que vale e o motivo do ajuste, se houve.
const ajusta=(prio,data,hoje)=>{const m=minimo(prio,hoje);if(!data)return{data:m};if(data<m)return{data:m,por:'minimo'};const u=proximo(data);return u!=data?{data:u,por:'util'}:{data}};
return{MIN,iso,util,soma,minimo,ajusta}})();
