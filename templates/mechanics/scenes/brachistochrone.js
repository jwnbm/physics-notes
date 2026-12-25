function scene([a,b,x,u],i,t){
  const rows=current.rows, end=rows[steps], scale=Math.min(340/end[2],174/2);
  const pt=(x,y)=>[37+x*scale,53+y*scale];
  statusText("速さ　曲線 "+format(Math.sqrt(19.62*a))+"　直線 "+format(Math.sqrt(19.62*b))+" m/s");
  return text(37,31,"出発",ink,"start")+poly(rows.map(r=>pt(r[2],r[0])),blue,3)+
    line(...pt(0,0),...pt(end[2],end[0]),green,3)+
    dot(...pt(x,a),9,blue)+dot(...pt(u,b),5,green)+
    text(209,254,"到着後はその瞬間の値を保持",grey);
}
