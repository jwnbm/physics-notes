function scene(row){
  statusText("青は sin θ を使用、緑は θ で近似");
  return row.map((a,j)=>{
    const u=106+208*j, q=a*Math.PI/180;
    const bob=t=>[u+89*Math.sin(t),83+89*Math.cos(t)];
    const [x,y]=bob(q);
    return text(u,28,data.labels[j],colors[j])+line(u,65,u,187,grey,1,"4 4")+
      poly(path(80,i=>bob(Math.PI*(i/80-.5))),"#bdcfd5")+
      line(u,83,x,y,colors[j],3)+dot(u,83,5,ink)+dot(x,y,10,colors[j])+
      text(u,221,format(a)+"°",colors[j]);
  }).join("");
}
