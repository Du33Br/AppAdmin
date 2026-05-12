// =============================================================
// Contratos de API — GerenciadorDeServico API v1
// Gerado com base em: https://gerenciadorservicesapi.azurewebsites.net/swagger/v1/swagger.json
// =============================================================

// ------------------------------------------------------------------
// Autenticação
// ------------------------------------------------------------------

/** Credenciais enviadas no body de POST /Moderado/login e POST /Usuario/login */
export interface UserCredentials {
  email?: string | null;
  password?: string | null;
  tokenGoogle?: string | null;
}

/** Resposta de login retornada pela API (JWT) */
export interface LoginResponse {
  token: string;
  expiration?: string | null; // ISO 8601 date-time
  usuario?: Usuario;
}

/** Body para POST /Usuario/refresh-token */
export interface RefreshTokenRequest {
  token?: string | null;
}

// ------------------------------------------------------------------
// Usuário
// ------------------------------------------------------------------

export interface Usuario {
  id?: number;
  /** @minLength 1 */
  user: string;
  password?: string | null;
  dataCadastro?: string | null;    // date-time
  dataAtualizacao?: string | null; // date-time
  google?: boolean;
  tokenGoogle?: string | null;
  prestador?: boolean;
  tomador?: boolean;
}

export interface UsuarioEndereco {
  id?: number;
  usuarioId?: number;
  usuario?: Usuario;
  /** @maxLength 250 @minLength 1 */
  endereco: string;
  /** @maxLength 10 @minLength 1 */
  numero: string;
  /** @maxLength 30 */
  complemento?: string | null;
  /** @maxLength 30 @minLength 1 */
  bairro: string;
  /** @maxLength 30 @minLength 1 */
  cidade: string;
  /** @maxLength 2 @minLength 1 */
  uf: string;
  /** @maxLength 10 @minLength 1 */
  cep: string;
}

export interface UsuarioEnderecoRequest {
  id?: number;
  usuarioId?: number;
  /** @maxLength 250 @minLength 1 */
  endereco: string;
  /** @maxLength 10 @minLength 1 */
  numero: string;
  /** @maxLength 30 */
  complemento?: string | null;
  /** @maxLength 30 @minLength 1 */
  bairro: string;
  /** @maxLength 30 @minLength 1 */
  cidade: string;
  /** @maxLength 2 @minLength 1 */
  uf: string;
  /** @maxLength 10 @minLength 1 */
  cep: string;
}

export interface UsuarioUpload {
  id?: number;
  usuarioId?: number;
  usuario?: Usuario;
  dataCriacao?: string; // date-time
  arquivo?: string;     // uuid
  tipo?: string | null;
  excluido?: boolean;
}

export interface UsuarioTipoRequest {
  id?: number;
  tipo?: string | null;
}

export interface PresignedPostRequest {
  base64?: string | null;
  bucketName?: string | null;
  nomePasta?: string | null;
}

// ------------------------------------------------------------------
// Empresa
// ------------------------------------------------------------------

export interface Empresa {
  id?: number;
  /** @maxLength 150 */
  razao?: string | null;
  /** @maxLength 15 */
  documento?: string | null;
}

export interface EmpresaRequest {
  id?: number;
  /** @maxLength 150 */
  razao?: string | null;
  /** @maxLength 15 */
  documento?: string | null;
}

// ------------------------------------------------------------------
// Area
// ------------------------------------------------------------------

export interface Area {
  id?: number;
  nome?: string | null;
}

export interface AreaRequest {
  id?: number;
  nome?: string | null;
}

// ------------------------------------------------------------------
// Profissao
// ------------------------------------------------------------------

export interface Profissao {
  id?: number;
  codigo?: string | null;
  descricao?: string | null;
}

export interface ProfissaoRequest {
  id?: number;
  codigo?: string | null;
  descricao?: string | null;
}

// ------------------------------------------------------------------
// Moderado (Moderador)
// ------------------------------------------------------------------

export interface ModeradoRequest {
  id?: number;
  nome?: string | null;
  email?: string | null;
  senha?: string | null;
  empresaId?: number;
  dataCadastro?: string;        // date-time
  dataAtualizacao?: string | null; // date-time
  excluido?: boolean;
}

/** Resposta real do POST /Moderado/login */
export interface ModeradoLoginResponse {
  acesso: boolean;
  token: string;
  moderador: {
    id?: number;
    nome?: string | null;
    email?: string | null;
    senha?: string | null;
    empresaId?: number;
    dataCadastro?: string | null;
    dataAtualizacao?: string | null;
    excluido?: boolean;
  };
}

// ------------------------------------------------------------------
// Prestador (Fornecedor de Serviço)
// ------------------------------------------------------------------

export interface Prestador {
  id?: number;
  usuarioId?: number;
  usuario?: Usuario;
  /** @maxLength 150 @minLength 1 */
  nome: string;
  /** @maxLength 150 */
  nomeSocial?: string | null;
  idade: number;
  /** @minLength 1 */
  cpf: string;
  dataCadastro?: string;           // date-time
  dataAtualizacao?: string | null; // date-time
  /** @maxLength 50 @minLength 1 */
  sexo: string;
  profissaoId?: number;
  /** @minLength 1 */
  celular: string;
  ativo?: boolean;
  excluido?: boolean;
  /** @maxLength 30 */
  status?: string | null;
}

export interface PrestadorRequest {
  usuarioId?: number;
  nome?: string | null;
  /** @maxLength 150 */
  nomeSocial?: string | null;
  idade: number;
  /** @minLength 1 */
  cpf: string;
  /** @maxLength 50 @minLength 1 */
  sexo: string;
  profissaoId?: number;
  /** @minLength 1 */
  celular: string;
}

export interface PrestadorProfissaoRequest {
  id?: number;
  prestadorId?: number;
  profissaoId?: number;
}

// ------------------------------------------------------------------
// Tomador (Cliente)
// ------------------------------------------------------------------

export interface TomadorPF {
  id?: number;
  usuarioId?: number;
  usuario?: Usuario;
  /** @maxLength 150 @minLength 1 */
  nome: string;
  /** @maxLength 150 */
  nomeSocial?: string | null;
  idade?: number;
  /** @minLength 1 */
  cpf: string;
  dataCadastro?: string;    // date-time
  dataAtualizacao?: string; // date-time
  /** @maxLength 50 @minLength 1 */
  sexo: string;
  profissaoId?: number;
  /** @minLength 1 */
  celular: string;
  ativo?: boolean;
  excluido?: boolean;
  /** @maxLength 30 */
  status?: string | null;
}

export interface TomadorPJ {
  id?: number;
  usuarioId?: number;
  usuario?: Usuario;
  /** @maxLength 150 */
  fantasia?: string | null;
  /** @maxLength 150 */
  razao?: string | null;
  /** @maxLength 15 @minLength 1 */
  cnpj: string;
  dataCadastro?: string;           // date-time
  dataAtualizacao?: string | null; // date-time
  stringJson?: string | null;
  /** @minLength 1 */
  celular: string;
  ativo?: boolean;
  excluido?: boolean;
  /** @maxLength 30 */
  status?: string | null;
}

export interface TomadorResponse {
  tomadorPF?: TomadorPF;
  tomadorPJ?: TomadorPJ;
}

export interface TomadorRequest {
  usuarioId?: number;
  nome?: string | null;
  nomeSocial?: string | null;
  idade?: number;
  cpfcnpj?: string | null;
  sexo?: string | null;
  profissaoId?: number;
  celular?: string | null;
  fantasia?: string | null;
  razao?: string | null;
}

// ------------------------------------------------------------------
// Aprovação
// ------------------------------------------------------------------

export interface AprovacaoRequest {
  moderadoId: number;
  tomadorPJId?: number | null;
  tomadorPFId?: number | null;
  prestadorId?: number | null;
  /** @maxLength 30 @minLength 1 */
  tipoCadastro: string;
  /** @maxLength 30 @minLength 1 */
  status: string;
  /** @maxLength 500 */
  observacao?: string | null;
}

// ------------------------------------------------------------------
// Oportunidade
// ------------------------------------------------------------------

export type OportunidadeTipo = 1 | 2;

export interface OportunidadeRequest {
  id?: number;
  tomadorPJId?: number | null;
  tomadorPFId?: number | null;
  valor?: number;           // double
  quantidade?: number;
  /** @maxLength 20 */
  status?: string | null;
  tipo?: OportunidadeTipo;
  areaId?: number;
}

export interface ListaOportunidadeProfissoesRequest {
  id?: number;
  oportunidadeId?: number;
  profissaoId?: number;
}

// ------------------------------------------------------------------
// Proposta
// ------------------------------------------------------------------

export interface PropostaRequest {
  id?: number;
  descricao?: string | null;
  profissaoId?: number;
  valorHora?: number | null;  // double
  valorDia?: number | null;   // double
  qtdDiasDeTrabalho?: number;
  qtdHorasPorDia?: number;
}

// ------------------------------------------------------------------
// Seleção
// ------------------------------------------------------------------

export interface SelecaoRequest {
  id?: number;
  prestadorId?: number;
  oportunidadeId?: number;
  dataSelecao?: string; // date-time
  status?: string | null;
  aceiteTomador?: boolean;
  aceiteModerador?: boolean;
}

// ------------------------------------------------------------------
// Oferta Direta
// ------------------------------------------------------------------

export interface OfertaDiretaRequest {
  oportunidadeId: number;
  prestadorId: number;
  dataExpiracao: string; // date-time
}

// ------------------------------------------------------------------
// Financeiro
// ------------------------------------------------------------------

export interface FaturasRequest {
  id?: number;
  oportunidadeId?: number;
  valorTotal?: number;      // double
  dataVencimento?: string;  // date-time
  dataPagamento?: string;   // date-time
  status?: string | null;
  pago?: boolean;
  cancelado?: boolean;
  empresaId?: number;
}

export interface PagamentosRequest {
  id?: number;
  prestadorId?: number;
  valorTotal?: number;      // double
  dataVencimento?: string;  // date-time
  dataPagamento?: string;   // date-time
  status?: string | null;
  pago?: boolean;
  cancelado?: boolean;
  empresaId?: number;
}

// ------------------------------------------------------------------
// Auxiliares
// ------------------------------------------------------------------

export interface AreaRequest {
  id?: number;
  nome?: string | null;
}

export interface EmpresaRequest {
  id?: number;
  /** @maxLength 150 */
  razao?: string | null;
  /** @maxLength 15 */
  documento?: string | null;
}

export interface ProfissaoRequest {
  id?: number;
  codigo?: string | null;
  descricao?: string | null;
}

export interface TipoUploadRequest {
  id?: number;
  tipo?: string | null;
}

// ------------------------------------------------------------------
// Resposta genérica da API
// ------------------------------------------------------------------

/** Wrapper genérico para respostas paginadas ou com metadados */
export interface ApiResponse<T> {
  data?: T;
  success: boolean;
  message?: string | null;
}

/** Erro estruturado retornado pela API */
export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
}
