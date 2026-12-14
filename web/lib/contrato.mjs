// The ONE place that names the API contract version (docs/CONTRATO_API.md, newest «vN» section).
// /api/salud reports it so anyone can see which contract the deployed server speaks (the app hides v5/v6 blocks
// when an older server answers). Bump it together with a new «vN» section of the contract.
export const CONTRATO_VERSION = 'v10';
