// The error shape of the API contract: { error: "<code>", mensaje } with entrada 400, limite 429,
// proveedor 502 (contract v7: no session routes, so no 401). Messages never carry a key or an upstream body.
export class ErrorApi extends Error {
  constructor(codigo, mensaje, status) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.codigo = codigo;
    this.status = status;
  }
}

export const entrada = (mensaje = 'Invalid input.') => new ErrorApi('entrada', mensaje, 400);
export const limite = (mensaje = 'Too many requests.') => new ErrorApi('limite', mensaje, 429);
export const proveedor = (mensaje = 'The provider did not answer.') => new ErrorApi('proveedor', mensaje, 502);
