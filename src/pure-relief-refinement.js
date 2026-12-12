import {reliefGridSize} from './pure-relief-mesh.js';
import {tilePlan} from './selection.js';

const MAX_CELLS=786432,MAX_ROUNDS=2,GROWTH=1.5;
const invalid=()=>Error('La configuració del refinament de relleu no és vàlida.');
const invalidHeight=()=>Object.assign(Error('El relleu conté una altitud invàlida.'),{code:'INVALID_ELEVATION'});

// Measure source samples against the same best-centre diagonal used by Relleu
// pur. Row windows bound scratch space to O(columns), rather than retaining a
// map of every probe in a large panoramic crop. This is a sampled error only;
// it does not bound the continuous surface between the probes.
function assessGrid({width,height,columns,rows,read,zScale,toleranceMM}){
  let lower=new Float64Array(columns+1),upper=new Float64Array(columns+1);
  let lowerMids=new Float64Array(columns),upperMids=new Float64Array(columns);
  const verticalMids=new Float64Array(columns+1);
  const x=col=>col*width/columns,y=row=>row*height/rows;
  function readRow(row,nodes,mids){
    const py=y(row);
    for(let col=0;col<=columns;col++)nodes[col]=read(x(col),py);
    for(let col=0;col<columns;col++)mids[col]=read(x(col+.5),py);
  }
  readRow(0,lower,lowerMids);
  let maxErrorMM=0,errorCells=0;
  for(let row=0;row<rows;row++){
    readRow(row+1,upper,upperMids);
    const py=y(row+.5);
    for(let col=0;col<=columns;col++)verticalMids[col]=read(x(col),py);
    for(let col=0;col<columns;col++){
      const a=lower[col],b=lower[col+1],c=upper[col+1],d=upper[col];
      const centre=read(x(col+.5),py);
      const centreError=Math.min(Math.abs(centre-(a/2+c/2)),Math.abs(centre-(b/2+d/2)));
      const error=zScale*Math.max(centreError,
        Math.abs(lowerMids[col]-(a/2+b/2)),Math.abs(upperMids[col]-(c/2+d/2)),
        Math.abs(verticalMids[col]-(a/2+d/2)),Math.abs(verticalMids[col+1]-(b/2+c/2)));
      if(!Number.isFinite(error))throw invalidHeight();
      maxErrorMM=Math.max(maxErrorMM,error);
      if(error>toleranceMM)errorCells++;
    }
    [lower,upper]=[upper,lower];
    [lowerMids,upperMids]=[upperMids,lowerMids];
  }
  return {maxErrorMM,errorCells};
}

function finerGrid(columns,rows,xStep,yStep){
  const factor=Math.min(GROWTH,Math.sqrt(MAX_CELLS/(columns*rows)));
  const nextColumns=Math.max(columns,xStep*Math.floor(columns*factor/xStep));
  const nextRows=Math.max(rows,yStep*Math.floor(rows*factor/yStep));
  if(nextColumns*nextRows>MAX_CELLS||nextColumns===columns&&nextRows===rows)return null;
  return {columns:nextColumns,rows:nextRows};
}

// Keep the regular-grid contract of water, vegetation, markings and print
// seams. The caller must read the source again at the returned grid's nodes;
// subdividing the old triangular planes would not recover terrain detail.
export function refinePureReliefGrid({width,height,resolution,panoramic=false,at,zScale,enabled=false}){
  if(![width,height].every(Number.isFinite)||width<=0||height<=0||
    !Number.isSafeInteger(resolution)||resolution<2||resolution>540||
    typeof panoramic!=='boolean'||typeof enabled!=='boolean')throw invalid();
  let {columns,rows}=reliefGridSize(width,height,resolution,panoramic);
  if(!Number.isSafeInteger(columns)||!Number.isSafeInteger(rows))throw invalid();
  const baseColumns=columns,baseRows=rows,baseCells=columns*rows;
  const toleranceMM=resolution>=540?.08:resolution>=384?.14:.25;
  const sampling={strategy:enabled?'source-error-regular-grid':'regular-grid',requested:enabled,
    baseColumns,baseRows,baseCells,columns,rows,cells:baseCells,toleranceMM,
    maxCells:MAX_CELLS,maxRounds:MAX_ROUNDS,rounds:0,refined:false,budgetLimited:false,
    initialMaxErrorMM:null,residualMaxErrorMM:null,remainingErrorCells:0,sourceSamples:0};
  const result=()=>({columns,rows,sampling});
  if(!enabled)return result();
  if(typeof at!=='function'||!Number.isFinite(zScale)||zScale<=0)throw invalid();
  // Never shrink inherited grids, and do not read a source for an allocation
  // which the extra-detail budget cannot enlarge safely.
  if(baseCells>MAX_CELLS){
    sampling.budgetLimited=true;sampling.initialGridOverBudget=true;
    return result();
  }
  const {cols:piecesX,rows:piecesY}=tilePlan(width,height);
  const xStep=columns%piecesX===0?piecesX:1,yStep=rows%piecesY===0?piecesY:1;
  const read=(x,y)=>{
    const value=at(x,y);
    if(!Number.isFinite(value))throw invalidHeight();
    sampling.sourceSamples++;
    return value;
  };
  let assessment=assessGrid({width,height,columns,rows,read,zScale,toleranceMM});
  sampling.initialMaxErrorMM=assessment.maxErrorMM;
  while(assessment.errorCells&&sampling.rounds<MAX_ROUNDS){
    const next=finerGrid(columns,rows,xStep,yStep);
    if(!next)break;
    ({columns,rows}=next);sampling.rounds++;
    assessment=assessGrid({width,height,columns,rows,read,zScale,toleranceMM});
  }
  Object.assign(sampling,{columns,rows,cells:columns*rows,refined:columns>baseColumns||rows>baseRows,
    budgetLimited:assessment.errorCells>0,residualMaxErrorMM:assessment.maxErrorMM,
    remainingErrorCells:assessment.errorCells});
  return result();
}
