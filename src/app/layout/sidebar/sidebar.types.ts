/** Cabeçalho de grupo de navegação */
export interface NavGroup {
  type: 'group';
  label: string;
}

/** Item de navegação com rota */
export interface NavLink {
  type?: 'link';
  label: string;
  icon: string;
  route: string;
}

export type NavItem = NavGroup | NavLink;
