const countries={ma:'Morocco',pt:'Portugal',ad:'Andorra'};
export const prefix=process.argv[2]??'ma';
if(!Object.hasOwn(countries,prefix))throw Error('Indica ma, pt o ad.');
export const country=countries[prefix];
export const suffix=prefix==='ma'?'':'-'+prefix;
export const folder='output/footprints'+suffix;
