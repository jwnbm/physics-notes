function specialScenes({panel,cached,samples,sea,rust,fmt}) {
  const {PI,sqrt,exp,sin,cos,abs}=Math;
  function integral(f,end){
    const h=end/160;
    let sum=f(0)+f(end);
    for(let i=1;i<160;i++)sum+=(i%2?4:2)*f(i*h);
    return h*sum/3;
  }
  function factorial(n){
    let result=1;
    for(let j=2;j<=n;j++)result*=j;
    return result;
  }
  function associated(l,m,x){
    let previous=0,value=1;
    for(let j=1;j<=m;j++)value*=-(2*j-1)*sqrt(Math.max(0,1-x*x));
    for(let j=m+1;j<=l;j++){
      const next=((2*j-1)*x*value-(j+m-1)*previous)/(j-m);
      previous=value;
      value=next;
    }
    return value;
  }
  function bessel(n,x,sign){
    let term=(x/2)**n/factorial(n), sum=term;
    for(let j=1;j<=48;j++){
      term*=sign*x*x/(4*j*(n+j));
      sum+=term;
    }
    return sum;
  }
  function oscillator(n,x){
    let previous=0,value=exp(-x*x/2)/PI**.25;
    for(let j=0;j<n;j++){
      const next=(sqrt(2)*x*value-sqrt(j)*previous)/sqrt(j+1);
      previous=value;
      value=next;
    }
    return value;
  }
  function laguerre(n,x){
    let previous=0,value=1;
    for(let j=0;j<n;j++){
      const next=((2*j+1-x)*value-j*previous)/(j+1);
      previous=value;
      value=next;
    }
    return value*exp(-x/2);
  }
  function hypergeometric(n,x){
    let term=1,sum=1;
    for(let j=0;j<n;j++){
      term*=(j-n)*(j+n+1)*x/(j+1)**2;
      sum+=term;
    }
    return sum;
  }
  function compare(control,xmax,ymin,ymax,label,f,xmin=0,axis='x'){
    const reference=control[1];
    return {
      control,titles:['選んだ値の曲線',control[0]+' = '+reference+' の曲線'],
      sweep:axis,position:t=>fmt(xmin+t*(xmax-xmin)),start:.4,
      render(left,right,n,t){
        const x=xmin+t*(xmax-xmin);
        const data=cached(n,()=>[n,reference].map(k=>samples(s=>{
          const u=xmin+s*(xmax-xmin);
          return [u,f(k,u)];
        },400)));
        const values=[axis+' = '+fmt(x)];
        for(const [j,canvas,k,color] of [[0,left,n,sea],[1,right,reference,rust]]){
          const p=panel(canvas,xmin,xmax,ymin,ymax,axis,label);
          const y=f(k,x);
          p.line(data[j],color,2);
          p.cursor(x);
          p.dot(x,y,color,4);
          values.push((j?'基準 ':'選択 ')+y.toFixed(4));
        }
        return values;
      }
    };
  }
  return {
    gammaLaw:compare(['形状 n',1,7,1,4],14,0,1.1,'規格化した密度',
      (n,x)=>x**(n-1)*exp(-x)/factorial(n-1)),
    betaLaw:compare(['形状 n',1,8,1,3],1,0,4,'規格化した密度',
      (n,x)=>n*(n+1)*x**(n-1)*(1-x)),
    errorCurve:compare(['時間 t',.25,4,.25,1],5,0,1.1,'温度比',
      (t,x)=>1-2/sqrt(PI)*integral(u=>exp(-u*u),x/(2*sqrt(t)))),
    legendre:compare(['次数 ℓ',0,10,1,4],1,-1.1,1.1,'Pℓ',(l,x)=>associated(l,0,x),-1),
    associated:compare(['位数 m',0,5,1,2],1,-1.1,1.1,'規格化した陪関数',
      (m,x)=>sqrt(factorial(5-m)/factorial(5+m))*associated(5,m,x),-1),
    spherical:compare(['位数 m',0,4,1,2],1,0,.8,'絶対値の二乗',
      (m,x)=>9/(4*PI)*factorial(4-m)/factorial(4+m)*associated(4,m,cos(PI*x))**2,0,'θ / π'),
    bessel:compare(['次数 n',0,6,1,1],16,-.5,1.1,'Jₙ',(n,x)=>bessel(n,x,-1)),
    modifiedBessel:compare(['次数 n',0,6,1,2],8,0,1.1,'指数因子を除いた Iₙ',
      (n,x)=>exp(-x)*bessel(n,x,1)),
    hermite:compare(['量子数 n',0,8,1,3],6,-.9,.9,'規格化した波動関数',oscillator,-6),
    laguerre:compare(['次数 n',0,6,1,3],24,-.6,1.1,'重み付き Lₙ',laguerre),
    hypergeometric:compare(['次数 n',0,8,1,3],1,-1.1,1.1,'超幾何多項式',hypergeometric),
    elliptic:compare(['母数の平方根 k',0,.99,.01,.8],.5,0,3.5,'不完全楕円積分',
      (k,x)=>integral(u=>1/sqrt(1-(k*sin(u))**2),PI*x),0,'φ / π')
  };
}
