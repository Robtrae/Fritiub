import { Innertube, UniversalCache, Platform } from 'youtubei.js';

// Provide a custom JavaScript evaluator for deciphering URLs
Platform.shim.eval = async (data: any, env: any) => {
  const properties = [];
  
  if (env.n) {
    properties.push(`n: exportedVars.nFunction("${env.n}")`);
  }
  
  if (env.sig) {
    properties.push(`sig: exportedVars.sigFunction("${env.sig}")`);
  }
  
  const code = `${data.output}\nreturn { ${properties.join(', ')} };`;
  
  return new Function(code)();
};

let innertube: Innertube | null = null;

export const getInnertube = async () => {
  if (!innertube) {
    innertube = await Innertube.create({
      cache: new UniversalCache(false),
      generate_session_locally: true,
    });
  }
  return innertube;
};
