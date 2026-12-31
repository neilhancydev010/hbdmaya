// Compress a model but leave positions in real units (the fur shader works in them).  usage: node pack.mjs in.glb out.glb   (needs @gltf-transform/core, /functions, /extensions, meshoptimizer)
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const req = createRequire(process.env.GT ? process.env.GT + '/x.js' : import.meta.url), load = n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await load('@gltf-transform/core'), { reorder, quantize, prune } = await load('@gltf-transform/functions'), { ALL_EXTENSIONS, EXTMeshoptCompression } = await load('@gltf-transform/extensions'), { MeshoptEncoder, MeshoptDecoder } = await load('meshoptimizer');
await MeshoptEncoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), d = await io.read(process.argv[2]);
await d.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ pattern: /^(NORMAL|COLOR|TEXCOORD|JOINTS|WEIGHTS)/, quantizeNormal: 10 }), prune({ keepAttributes: true, keepLeaves: true }));
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER }); await io.write(process.argv[3], d);
