export interface RealmUser {
  id: string;
  username: string;
  email: string;
  roles: string;
}

export interface Realm {
  id: string;
  name: string;
  description: string;
  users: RealmUser[];
}

export interface RealmsResponse {
  realms: Realm[];
}