const sum=(a,b)=>a.map((n,j)=>n+b[j]);
const mult=(v,k)=>v.map(x=>x*k);
const unit=v=>mult(v,1/Math.hypot(...v));
let viewAngle=0;
const view=document.createElement("button");
view.textContent="視点を90°回す";
view.onclick=()=>{
  viewAngle+=Math.PI/2;
  draw(slider.valueAsNumber);
};
get("scene").previousElementSibling.append(view);
function camera([x,y,z]){
  const c=Math.cos(viewAngle), s=Math.sin(viewAngle);
  const u=c*x-s*y, v=s*x+c*y;
  return [.8*u-.6*v,.3*u+.4*v-.8660254*z,.8660254*(.6*u+.8*v)+.5*z];
}
function screen(point){
  const [x,y]=camera(point);
  return [210+x,138+y];
}
const depth=point=>camera(point)[2];
function vector(v,color){
  const [x,y]=screen(v);
  return line(210,138,x,y,"white",5)+arrow(210,138,x-210,y-138,color);
}
function solid(faces){
  const score=face=>face.points.reduce((s,p)=>s+depth(p),0)/face.points.length;
  return faces.sort((a,b)=>score(a)-score(b)).map(({points,color})=>
    poly([...points,points[0]].map(screen),"#f5f9fa",.8,color)).join("");
}
