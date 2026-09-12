export const RUBENS_USERNAME = "Rubens";

export type AuthGateway = {
  signInWithPassword(input: {
    email: string;
    password: string;
  }): Promise<
    | { success: true }
    | { reason: "invalid_credentials" | "service_error"; success: false }
  >;
  signOut(): Promise<void>;
};

export type AuthenticationResult =
  | { status: "authenticated" }
  | { status: "invalid_credentials" }
  | { status: "service_error" };
