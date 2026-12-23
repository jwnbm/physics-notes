function scene([a,b,angle],i,t){
  statusText("破線は円盤に描いた半径　赤茶色は軌跡");
  return [0,1].map(j=>{
    const u=106+208*j,q=j?0:angle;
    const trail=path(i,n=>j?[u+44*current.rows[n][0],132-44*current.rows[n][1]]:[u+88*n/steps,132]);
    return text(u,24,j?"円盤とともに回転":"地上",colors[j])+ring(u,132,88,colors[j],"#f3f8fa")+
      line(u,132,u+88*Math.cos(q),132-88*Math.sin(q),grey,2,"5 4")+
      dot(u,132,3,grey)+poly(trail,rust,2.5)+dot(...trail[i],7,colors[j])+
      text(u,249,"中心から "+format(t)+" m");
  }).join("");
}
