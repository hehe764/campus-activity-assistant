export interface UserProfile {
  id: number;
  account: string;
  nickname: string;
  avatar: string;
  bio: string;
}

export interface AuthPayload {
  accessToken: string;
  userInfo: UserProfile;
}
