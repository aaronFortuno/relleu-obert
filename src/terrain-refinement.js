const invalid=()=>Error('La configuració del refinament de relleu no és vàlida.');
const invalidHeight=()=>Object.assign(Error('El relleu conté una altitud invàlida.'),{code:'INVALID_ELEVATION'});

function axisLines(input,length,resolution){
  const lines=input==null?Array.from({length:resolution+1},(_,i)=>i*length/resolution):Array.from(input);
  if(lines.length<2||lines[0]!==0||lines.at(-1)!==length||
    lines.some((value,i)=>!Number.isFinite(value)||i&&value<=lines[i-1]))throw invalid();
  return lines;
}

function axisIndex(lines){
  return value=>{
    if(value<=lines[0])return 0;
    if(value>=lines.at(-1))return lines.length-1;
    let left=0,right=lines.length-1;
    while(right-left>1){const middle=(left+right)>>1;if(value<lines[middle])right=middle;else left=middle;}
    return left+(value-lines[left])/(lines[right]-lines[left]);
  };
}

// Lines span the whole rectangular field, so every material and road section
// can continue to share the same two bottom-left/top-right triangle planes.
export function refineTerrainGrid({width,height,resolution,grid,at,zScale,toleranceMM=.08,maxCells=65536,maxAxis=384,maxRounds=4}){
  if(![width,height,zScale,toleranceMM].every(Number.isFinite)||width<=0||height<=0||zScale<=0||toleranceMM<=0||
    !Number.isSafeInteger(resolution)||resolution<1||typeof at!=='function'||
    !Number.isSafeInteger(maxCells)||maxCells<1||!Number.isSafeInteger(maxAxis)||maxAxis<1||
    !Number.isSafeInteger(maxRounds)||maxRounds<0||maxRounds>16)throw invalid();
  let x=axisLines(grid?.x,width,resolution),y=axisLines(grid?.y,height,resolution);
  const baseColumns=x.length-1,baseRows=y.length-1,baseCells=baseColumns*baseRows;
  const metadata={strategy:'source-error-tensor-grid',baseColumns,baseRows,baseCells,
    columns:baseColumns,rows:baseRows,cells:baseCells,toleranceMM,maxCells,maxAxis,maxRounds,
    rounds:0,refined:false,budgetLimited:false,initialMaxErrorMM:null,residualMaxErrorMM:null,
    remainingErrorCells:0,sourceSamples:0};
  const result=()=>({grid:{x,y,indexX:axisIndex(x),indexY:axisIndex(y)},metadata});
  // Existing catalogue refinements are never removed to satisfy a smaller
  // automatic budget, and must not trigger an even larger allocation here.
  if(baseCells>maxCells||Math.max(baseColumns,baseRows)>maxAxis){
    metadata.budgetLimited=true;metadata.initialGridOverBudget=true;
    return result();
  }

  // Numeric coordinate keys avoid retaining a string per source sample. The
  // nested dyadic grids reuse at most their final vertices and half-step nodes.
  const samples=new Map();
  function read(x,y){
    let row=samples.get(y);if(!row){row=new Map();samples.set(y,row);}
    if(row.has(x))return row.get(x);
    const height=at(x,y);
    if(!Number.isFinite(height))throw invalidHeight();
    row.set(x,height);metadata.sourceSamples++;
    return height;
  }
  function assess(){
    const nx=x.length-1,ny=y.length-1,stride=nx+1;
    const heights=new Float64Array(stride*(ny+1)),scoreX=new Float64Array(nx),scoreY=new Float64Array(ny);
    for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++)heights[row*stride+col]=read(x[col],y[row]);
    let maxError=0,errorCells=0;
    for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
      const i=row*stride+col,a=heights[i],b=heights[i+1],d=heights[i+stride],c=heights[i+stride+1];
      const mx=(x[col]+x[col+1])/2,my=(y[row]+y[row+1])/2;
      const bottom=read(mx,y[row]),top=read(mx,y[row+1]),left=read(x[col],my),right=read(x[col+1],my),centre=read(mx,my);
      const eBottom=Math.abs(bottom-(a+b)/2),eTop=Math.abs(top-(d+c)/2);
      const eLeft=Math.abs(left-(a+d)/2),eRight=Math.abs(right-(b+c)/2);
      const error=Math.max(eBottom,eTop,eLeft,eRight,Math.abs(centre-(a+c)/2))*zScale;
      if(!Number.isFinite(error))throw invalidHeight();
      maxError=Math.max(maxError,error);
      if(error<=toleranceMM)continue;
      errorCells++;
      // Separate directional curvature from the fixed diagonal's saddle error.
      // A source depending only on X therefore never spends lines on Y.
      const twist=Math.abs(a+c-b-d)/4;
      const significant=toleranceMM*.01/zScale;
      const xError=Math.max(eBottom,eTop,Math.abs(centre-(left+right)/2),twist);
      const yError=Math.max(eLeft,eRight,Math.abs(centre-(bottom+top)/2),twist);
      const dx=xError>=significant?xError:0,dy=yError>=significant?yError:0;
      const weight=(x[col+1]-x[col])*(y[row+1]-y[row])*(error-toleranceMM)/(dx+dy);
      if(dx>0)scoreX[col]+=weight*dx;
      if(dy>0)scoreY[row]+=weight*dy;
    }
    return {maxError,errorCells,scoreX,scoreY};
  }
  function select({scoreX,scoreY}){
    const candidates=[];
    for(const [axis,lines,scores]of [[0,x,scoreX],[1,y,scoreY]])for(let i=0;i<scores.length;i++){
      const middle=(lines[i]+lines[i+1])/2;
      if(scores[i]>0&&middle>lines[i]&&middle<lines[i+1])candidates.push({axis,index:i,middle,span:lines[i+1]-lines[i],score:scores[i]});
    }
    const chosen=[[],[]],initialX=x.length-1,initialY=y.length-1;let nx=initialX,ny=initialY;
    while(candidates.length){
      let winner=-1,best=-Infinity;
      for(let i=0;i<candidates.length;i++){
        const c=candidates[i],cost=c.axis===0?ny:nx;
        if((c.axis===0?nx:ny)>=maxAxis||nx*ny+cost>maxCells)continue;
        // Scores were measured before this batch. Discount fractional growth
        // in one direction so a tied square field cannot consume the entire
        // budget with vertical lines simply because they were visited first.
        const growth=c.axis===0?initialX/nx:initialY/ny;
        const priority=c.score/cost*growth;
        const prior=candidates[winner];
        const tie=winner>=0&&Math.abs(priority-best)<=Math.max(priority,best)*1e-12;
        if(priority>best&&!tie||tie&&(c.span>prior.span||c.span===prior.span&&
          (c.axis===0?width/nx:height/ny)>(prior.axis===0?width/nx:height/ny))){winner=i;best=priority;}
      }
      if(winner<0)break;
      const [c]=candidates.splice(winner,1);
      chosen[c.axis].push(c.middle);
      if(c.axis===0)nx++;else ny++;
    }
    return chosen;
  }

  let assessment=assess();metadata.initialMaxErrorMM=assessment.maxError;
  while(assessment.errorCells&&metadata.rounds<maxRounds){
    const [moreX,moreY]=select(assessment);
    if(!moreX.length&&!moreY.length)break;
    x=x.concat(moreX).sort((a,b)=>a-b);y=y.concat(moreY).sort((a,b)=>a-b);
    metadata.rounds++;assessment=assess();
  }
  Object.assign(metadata,{columns:x.length-1,rows:y.length-1,cells:(x.length-1)*(y.length-1),
    refined:x.length-1>baseColumns||y.length-1>baseRows,budgetLimited:assessment.errorCells>0,
    residualMaxErrorMM:assessment.maxError,remainingErrorCells:assessment.errorCells});
  return result();
}
