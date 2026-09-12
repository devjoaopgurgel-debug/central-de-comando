export type LoginFormState = {
  fieldErrors?: {
    password?: string[];
    username?: string[];
  };
  message?: string;
};

export const initialLoginFormState: LoginFormState = {};
