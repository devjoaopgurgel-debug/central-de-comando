export type LoginFormState = {
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
  message?: string;
};

export const initialLoginFormState: LoginFormState = {};
