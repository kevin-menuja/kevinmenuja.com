import {profile} from "../profile";
import {projects,github} from "../projects";

import {siteOrigin} from "../site-origin";
export function StructuredData({page}:{page:"home"|"work"}){
 const site=siteOrigin();
 const data=page==="home"?{
  "@context":"https://schema.org","@type":"ProfilePage","url":site+"/",
  "mainEntity":{"@type":"Person","name":profile.name,"jobTitle":profile.title,"url":site+"/","image":site+"/images/kevin.webp","sameAs":[github,"https://www.linkedin.com/in/kevin-menuja-st20345403"]}
 }:{
  "@context":"https://schema.org","@type":"CollectionPage","name":"Projects & Work — Kevin Menuja","url":site+"/work",
  "mainEntity":{"@type":"ItemList","itemListElement":projects.map((p,i)=>({"@type":"ListItem","position":i+1,"name":p.name,"url":site+"/projects/"+p.slug}))}
 };
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
