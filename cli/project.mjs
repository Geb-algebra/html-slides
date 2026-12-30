import {dirname,isAbsolute} from 'node:path'
import ts from 'typescript'

export function projectPaths(path) {
  const file=ts.findConfigFile(dirname(path),ts.sys.fileExists)
  if(!file) return {resolve:()=>undefined}
  const options=ts.getParsedCommandLineOfConfigFile(file,{},{
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(diagnostic){
      throw configError(diagnostic)
    },
  })
  // An MDX deck can use aliases from a config with no TypeScript inputs of its own.
  const error=options.errors.find(diagnostic=>diagnostic.code!==18002 && diagnostic.code!==18003)
  if(error) throw configError(error)
  const {paths,baseUrl}=options.options
  return {
    file,
    resolve(id,importer){
      if(!importer || !isAbsolute(importer) || id.startsWith('.') || isAbsolute(id) || (!paths && !baseUrl))
        return
      const {resolvedModule}=ts.resolveModuleName(id,importer,{
        ...options.options,
        moduleResolution:ts.ModuleResolutionKind.Bundler,
        resolveJsonModule:true,
      },ts.sys)
      if(resolvedModule && !resolvedModule.isExternalLibraryImport && !/\.d\.[cm]?ts$/.test(resolvedModule.resolvedFileName))
        return resolvedModule.resolvedFileName
    }
  }
}

function configError(diagnostic) {
  const message=ts.flattenDiagnosticMessageText(diagnostic.messageText,'\n')
  return Error(diagnostic.file ? diagnostic.file.fileName+': '+message : message)
}
