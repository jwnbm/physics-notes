function scene([x,y,z,w,a,b,c]){
  const axes=[
    [1-2*(b*b+c*c),2*(a*b+w*c),2*(a*c-w*b)],
    [2*(a*b-w*c),1-2*(a*a+c*c),2*(b*c+w*a)],
    [2*(a*c+w*b),2*(b*c-w*a),1-2*(a*a+b*b)]
  ];
  const transform=v=>axes.reduce((s,u,i)=>sum(s,mult(u,v[i])),[0,0,0]);
  const dims=[Math.sqrt(5),Math.sqrt(3),1];
  const corners=path(7,n=>transform(dims.map((d,j)=>d*28*((n>>j)&1?1:-1))));
  const faces=[];
  for(let j=0;j<3;j++) for(let side=0;side<2;side++){
    const start=side<<j, u=1<<((j+1)%3), v=1<<((j+2)%3);
    faces.push({points:[start,start+u,start+u+v,start+v].map(i=>corners[i]),
      color:side?colors[j]:["#8eb9d5","#76bfb4","#dfa98e"][j]});
  }
  statusText("破線は主軸、紫は角速度、黒は角運動量");
  return solid(faces)+axes.map((axis,j)=>{
    const [u,v]=screen(mult(axis,106));
    return line(210,138,u,v,colors[j],2,"4 3")+dot(u,v,5,colors[j])+text(u,v-9,j+1,ink);
  }).join("")+vector(mult(unit(transform([2*x,3*y,4*z])),124),ink)+
    vector(mult(unit(transform([x,y,z])),91),purple)+dot(210,138,3,ink);
}
