function scene([a,b,...q]){
  const points=q.map((n,j)=>[18+24*j,133-84*n]);
  statusText("両端を固定　左端から点 1、2、…、15");
  const springs=points.slice(1).map(([x,y],j)=>{
    const [a,b]=points[j], length=Math.hypot(x-a,y-b);
    return poly(path(8,i=>{
      const d=i===0||i===8?0:i%2?2:-2;
      return [a+(x-a)*i/8-d*(y-b)/length,b+(y-b)*i/8+d*(x-a)/length];
    }),grey,1.3);
  }).join("");
  return line(18,29,18,237,grey,5)+line(402,29,402,237,grey,5)+
    line(18,133,402,133,grey,1,"4 5")+springs+
    points.map(([x,y],j)=>dot(x,y,j===4||j===10?7:4,j===4?blue:j===10?green:grey)).join("")+
    text(114,254,"点 4",blue)+text(258,254,"点 10",green);
}
