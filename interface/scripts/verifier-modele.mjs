// Vérifie que le calcul JS (src/lib/modele.js) reproduit les probabilités de scikit-learn.
// Usage : npm run verifier
import { createServer } from 'vite'

const serveur = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
const { collaborateurs, signales, SEUIL } = await serveur.ssrLoadModule('/src/lib/modele.js')
await serveur.close()

const ecartMax = Math.max(...collaborateurs.map((c) => Math.abs(c.proba - c.probaReference)))
const desaccords = collaborateurs.filter((c) => (c.proba >= SEUIL) !== (c.probaReference >= SEUIL)).length
console.log(`Écart max JS / scikit-learn : ${ecartMax.toExponential(2)} | désaccords de signalement : ${desaccords} | signalés : ${signales.length}`)
if (ecartMax > 1e-5 || desaccords > 0) { console.error('ÉCHEC'); process.exit(1) }
console.log('OK')
