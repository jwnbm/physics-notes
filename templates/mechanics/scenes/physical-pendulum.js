function scene([angle]){
  const d=[.5,.1,1/Math.sqrt(12),.4][select.selectedIndex], q=angle*Math.PI/180;
  const point=s=>[201+182*s*Math.sin(q),131-182*d+182*s*Math.cos(q)];
  statusText("赤茶色が支点、緑が重心　棒の長さ 1 m");
  return line(201,12,201,250,grey,1,"5 4")+line(...point(d-.5),...point(d+.5),blue,14)+
    dot(...point(0),6,rust)+dot(...point(d),6,green)+text(110,136,"重心",green)+
    text(303,point(0)[1]+5,"支点",rust)+text(210,259,"振れ角 "+format(angle)+"°",blue);
}
