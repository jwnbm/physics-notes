function scene([lx,ly,phi,psi,lz]){
  const c=Math.cos(phi), s=Math.sin(phi), k=Math.SQRT1_2;
  const axis=[k*c,k*s,k], u=[k*c,k*s,-k], v=[-s,c,0];
  const point=(angle,z,r)=>sum(mult(axis,z),sum(mult(u,r*Math.cos(angle)),mult(v,r*Math.sin(angle))));
  const faces=[];
  for(let j=0;j<24;j++){
    const a=psi+j*Math.PI/12,b=a+Math.PI/12;
    const rim=[point(a,60,43),point(b,60,43)];
    faces.push({points:[[0,0,0],...rim],color:j===0?rust:blue},
               {points:[mult(axis,82),...rim],color:j===0?rust:green});
  }
  statusText("紫は対称軸、赤茶色は角運動量 L");
  return line(210,240,210,14,grey,1,"4 4")+
    poly(path(72,i=>screen([95*k*Math.cos(i*Math.PI/36),95*k*Math.sin(i*Math.PI/36),95*k])), "#adbdc4")+
    solid(faces)+vector(mult(axis,95),purple)+vector(mult(unit([lx,ly,lz]),125),rust)+dot(210,138,4,ink)+
    text(210,249,"鉛直成分 Lz = "+format(lz)+" kg·m²/s",rust);
}
