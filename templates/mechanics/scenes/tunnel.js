function scene([s,v],i,t){
  const b=[0,.5,.8][select.selectedIndex], y=131-110*b, x=210+110*s;
  const d=110*Math.sqrt(1-b*b);
  statusText("経過 "+format(t/60)+" 分　右向きが正");
  return ring(210,131,110,green,"#dcf0ea")+line(210-d,y,210+d,y,"white",12)+
    line(210,131,x,y,grey,1,"4 4")+dot(210,131,3,ink)+text(210,155,"O")+
    arrow(x,y,-74*s,0,rust)+dot(x,y,7,blue)+text(210,261,"赤茶色は軌道に沿う重力成分",rust);
}
