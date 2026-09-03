export type SignUpCredentials = {
  name: string;
  email: string;
  password: string;
};

export type SignUpResponse = {
  user: {
    id: string;
    email?: string;
  } | null;
  error?: string;
};
