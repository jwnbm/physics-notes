function scene([a,v,z]){
  const y=123-z*10, n=50*(9.81+a);
  statusText("上向きが正　青は加速度 (m/s²)、緑は速度 (m/s)");
  return line(65,7,65,259)+line(181,7,181,259)+rect(76,y-47,94,103,"#dae9f1")+
    rect(86,y+40,74,10,green)+rect(99,y-7,48,47,blue)+text(123,y+22,"50 kg","white")+
    arrow(192,y+34,0,-10*v,green)+text(302,56,"体重計の読み")+
    text(302,83,format(n)+" N",green)+rect(231,102,142*n/600,14,green)+
    line(347,97,347,123)+text(301,154,"静止時 490.5 N",grey)+text(301,207,"高さの変化")+
    text(301,232,format(z)+" m",blue);
}
