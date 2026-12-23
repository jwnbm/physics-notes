function scene([a,b]){
  const x=201+86*a, y=114-86*b;
  statusText("青は横の射影、緑は縦の射影");
  return ring(201,114,86)+line(93,114,309,114)+line(201,9,201,219)+
    line(201,114,x,y,rust,3)+line(x,y,x,234,blue,1.5,"4 4")+line(x,y,336,y,green,1.5,"4 4")+
    line(115,234,287,234,blue)+line(336,28,336,200,green)+dot(x,y,7,rust)+
    dot(x,234,7,blue)+dot(336,y,7,green)+text(307,240,"x",blue)+text(358,35,"y",green);
}
