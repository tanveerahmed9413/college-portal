import{u as i}from"./useFetch-DzSONJ7d.js";function r(n,e=a=>a.name,s){const{data:a,loading:u}=i(n,s),o=a||[];return{options:o.map(t=>({value:t._id,label:e(t)})),raw:o,loading:u}}export{r as u};
